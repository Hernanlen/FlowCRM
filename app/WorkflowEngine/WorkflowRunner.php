<?php

namespace App\WorkflowEngine;

use App\Enums\WorkflowExecutionStatus;
use App\Models\WorkflowExecution;
use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeRegistry;
use App\WorkflowEngine\Support\NodeResult;
use SplQueue;
use Throwable;

class WorkflowRunner
{
    private const MAX_STEPS = 100;

    public function __construct(private readonly NodeRegistry $registry) {}

    public function run(WorkflowExecution $execution): void
    {
        $workflow = $execution->workflow;

        if ($workflow === null) {
            $this->markFailed($execution, [], [], 'Workflow associated with this execution no longer exists.', microtime(true));

            return;
        }

        $executionStartedAt = microtime(true);

        $execution->forceFill([
            'status' => WorkflowExecutionStatus::Running,
            'started_at' => now(),
            'error_message' => null,
        ])->save();

        $definition = is_array($workflow->definition) ? $workflow->definition : [];
        $nodes = is_array($definition['nodes'] ?? null) ? $definition['nodes'] : [];
        $edges = is_array($definition['edges'] ?? null) ? $definition['edges'] : [];

        if ($nodes === []) {
            $this->markCompleted($execution, [], [], $executionStartedAt);

            return;
        }

        [$nodesById, $outgoingEdges, $inDegree] = $this->buildGraph($nodes, $edges);
        $entryNodeIds = $this->resolveEntryNodeIds($nodesById, $inDegree);

        if ($entryNodeIds === []) {
            $this->markFailed(
                $execution,
                [],
                [],
                'Workflow definition contains no valid entry node.',
                $executionStartedAt
            );

            return;
        }

        $context = new ExecutionContext(
            workflow: $workflow,
            execution: $execution,
            triggerPayload: is_array($execution->trigger_payload) ? $execution->trigger_payload : [],
        );

        /** @var SplQueue<string> $queue */
        $queue = new SplQueue();
        $enqueuedOrVisited = [];

        foreach ($entryNodeIds as $entryNodeId) {
            $queue->enqueue($entryNodeId);
            $enqueuedOrVisited[$entryNodeId] = true;
        }

        $stepLogs = [];
        $executedCount = 0;

        while (! $queue->isEmpty()) {
            $nodeId = $queue->dequeue();
            $node = $nodesById[$nodeId] ?? null;

            if ($node === null) {
                continue;
            }

            if ($executedCount >= self::MAX_STEPS) {
                $this->markFailed(
                    $execution,
                    $stepLogs,
                    $context->getAllStepOutputs(),
                    sprintf('Execution aborted after exceeding maximum step limit (%d).', self::MAX_STEPS),
                    $executionStartedAt
                );

                return;
            }

            $executedCount++;
            $nodeType = (string) ($node['type'] ?? '');
            $nodeLabel = (string) ($node['data']['label'] ?? $nodeType);
            $nodeConfig = $this->extractNodeConfig($node);

            $stepStartMicro = microtime(true);
            $stepStartedIso = now()->toIso8601String();

            $result = $this->executeSingleNode($nodeType, $nodeConfig, $context);

            $stepDurationMs = (int) round((microtime(true) - $stepStartMicro) * 1000);
            $stepFinishedIso = now()->toIso8601String();

            $stepLogs[] = [
                'node_id' => $nodeId,
                'node_type' => $nodeType,
                'label' => $nodeLabel,
                'status' => $result->status,
                'started_at' => $stepStartedIso,
                'finished_at' => $stepFinishedIso,
                'duration_ms' => $stepDurationMs,
                'output' => $result->output,
                'error' => $result->error,
            ];

            if (! $result->isSuccess()) {
                $this->markFailed(
                    $execution,
                    $stepLogs,
                    $context->getAllStepOutputs(),
                    $result->error ?? sprintf('Node [%s] failed.', $nodeId),
                    $executionStartedAt
                );

                return;
            }

            $context->setStepOutput($nodeId, $result->output);

            $execution->forceFill([
                'step_logs' => $stepLogs,
                'context' => ['steps' => $context->getAllStepOutputs()],
            ])->save();

            foreach ($this->resolveNextNodeIds($outgoingEdges[$nodeId] ?? [], $result->nextHandle) as $nextNodeId) {
                if (! isset($enqueuedOrVisited[$nextNodeId])) {
                    $enqueuedOrVisited[$nextNodeId] = true;
                    $queue->enqueue($nextNodeId);
                }
            }
        }

        $this->markCompleted($execution, $stepLogs, $context->getAllStepOutputs(), $executionStartedAt);
    }

    /**
     * @param  array<string, mixed>  $nodeConfig
     */
    private function executeSingleNode(string $nodeType, array $nodeConfig, ExecutionContext $context): NodeResult
    {
        if (! $this->registry->has($nodeType)) {
            return NodeResult::failure(sprintf('Unsupported node type [%s].', $nodeType));
        }

        try {
            $handler = $this->registry->resolve($nodeType);

            return $handler->execute($nodeConfig, $context);
        } catch (Throwable $exception) {
            return NodeResult::failure($exception->getMessage());
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $nodes
     * @param  array<int, array<string, mixed>>  $edges
     * @return array{
     *     0: array<string, array<string, mixed>>,
     *     1: array<string, array<int, array<string, mixed>>>,
     *     2: array<string, int>
     * }
     */
    private function buildGraph(array $nodes, array $edges): array
    {
        $nodesById = [];
        $outgoingEdges = [];
        $inDegree = [];

        foreach ($nodes as $node) {
            if (! is_array($node) || empty($node['id'])) {
                continue;
            }

            $id = (string) $node['id'];
            $nodesById[$id] = $node;
            $outgoingEdges[$id] = [];
            $inDegree[$id] = 0;
        }

        foreach ($edges as $edge) {
            if (! is_array($edge) || empty($edge['source']) || empty($edge['target'])) {
                continue;
            }

            $source = (string) $edge['source'];
            $target = (string) $edge['target'];

            if (! isset($nodesById[$source], $nodesById[$target])) {
                continue;
            }

            $outgoingEdges[$source][] = $edge;
            $inDegree[$target]++;
        }

        return [$nodesById, $outgoingEdges, $inDegree];
    }

    /**
     * @param  array<string, array<string, mixed>>  $nodesById
     * @param  array<string, int>  $inDegree
     * @return list<string>
     */
    private function resolveEntryNodeIds(array $nodesById, array $inDegree): array
    {
        $triggerNodes = [];
        foreach ($nodesById as $nodeId => $node) {
            if (($node['type'] ?? null) === 'webhook_trigger') {
                $triggerNodes[] = $nodeId;
            }
        }

        if ($triggerNodes !== []) {
            return $triggerNodes;
        }

        $rootNodes = [];
        foreach ($inDegree as $nodeId => $degree) {
            if ($degree === 0) {
                $rootNodes[] = $nodeId;
            }
        }

        return $rootNodes;
    }

    /**
     * @param  array<int, array<string, mixed>>  $edges
     * @return list<string>
     */
    private function resolveNextNodeIds(array $edges, ?string $nextHandle): array
    {
        $targets = [];

        foreach ($edges as $edge) {
            $target = (string) ($edge['target'] ?? '');
            if ($target === '') {
                continue;
            }

            if ($nextHandle !== null) {
                $sourceHandle = isset($edge['sourceHandle']) ? (string) $edge['sourceHandle'] : null;
                if ($sourceHandle !== $nextHandle) {
                    continue;
                }
            }

            $targets[] = $target;
        }

        return $targets;
    }

    /**
     * @param  array<string, mixed>  $node
     * @return array<string, mixed>
     */
    private function extractNodeConfig(array $node): array
    {
        $data = is_array($node['data'] ?? null) ? $node['data'] : [];

        if (is_array($data['config'] ?? null)) {
            return $data['config'];
        }

        return $data;
    }

    /**
     * @param  array<int, array<string, mixed>>  $stepLogs
     * @param  array<string, array<string, mixed>>  $stepOutputs
     */
    private function markCompleted(
        WorkflowExecution $execution,
        array $stepLogs,
        array $stepOutputs,
        float $startedMicro
    ): void {
        $durationMs = (int) round((microtime(true) - $startedMicro) * 1000);

        $execution->forceFill([
            'status' => WorkflowExecutionStatus::Completed,
            'step_logs' => $stepLogs,
            'context' => ['steps' => $stepOutputs],
            'finished_at' => now(),
            'duration_ms' => $durationMs,
        ])->save();

        $execution->workflow?->forceFill([
            'last_executed_at' => now(),
        ])->save();
    }

    /**
     * @param  array<int, array<string, mixed>>  $stepLogs
     * @param  array<string, array<string, mixed>>  $stepOutputs
     */
    private function markFailed(
        WorkflowExecution $execution,
        array $stepLogs,
        array $stepOutputs,
        string $errorMessage,
        float $startedMicro
    ): void {
        $durationMs = (int) round((microtime(true) - $startedMicro) * 1000);

        $execution->forceFill([
            'status' => WorkflowExecutionStatus::Failed,
            'step_logs' => $stepLogs,
            'context' => ['steps' => $stepOutputs],
            'error_message' => $errorMessage,
            'finished_at' => now(),
            'duration_ms' => $durationMs,
        ])->save();

        $execution->workflow?->forceFill([
            'last_executed_at' => now(),
        ])->save();
    }
}
