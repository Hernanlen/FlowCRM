<?php

namespace App\WorkflowEngine\Support;

use App\Models\Workflow;
use App\Models\WorkflowExecution;

class ExecutionContext
{
    /**
     * @param  array<string, mixed>  $triggerPayload
     * @param  array<string, array<string, mixed>>  $stepsOutputs
     */
    public function __construct(
        private readonly Workflow $workflow,
        private readonly WorkflowExecution $execution,
        private readonly array $triggerPayload = [],
        private array $stepsOutputs = [],
    ) {}

    public function getWorkflow(): Workflow
    {
        return $this->workflow;
    }

    public function getExecution(): WorkflowExecution
    {
        return $this->execution;
    }

    public function getWorkspaceId(): int
    {
        return (int) $this->workflow->workspace_id;
    }

    /**
     * @return array<string, mixed>
     */
    public function getTriggerPayload(): array
    {
        return $this->triggerPayload;
    }

    /**
     * @param  array<string, mixed>  $output
     */
    public function setStepOutput(string $nodeId, array $output): void
    {
        $this->stepsOutputs[$nodeId] = $output;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function getStepOutput(string $nodeId): ?array
    {
        return $this->stepsOutputs[$nodeId] ?? null;
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    public function getAllStepOutputs(): array
    {
        return $this->stepsOutputs;
    }

    /**
     * Build the context dictionary used by VariableResolver.
     *
     * @return array<string, mixed>
     */
    public function toResolutionContext(): array
    {
        return [
            'trigger' => $this->triggerPayload,
            'steps' => $this->stepsOutputs,
            'workflow' => [
                'id' => $this->workflow->id,
                'name' => $this->workflow->name,
                'workspace_id' => $this->workflow->workspace_id,
            ],
            'execution' => [
                'id' => $this->execution->id,
                'trigger_type' => $this->execution->trigger_type,
            ],
        ];
    }
}
