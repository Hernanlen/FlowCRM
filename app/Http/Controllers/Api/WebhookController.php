<?php

namespace App\Http\Controllers\Api;

use App\Enums\WorkflowExecutionStatus;
use App\Http\Controllers\Controller;
use App\Jobs\ExecuteWorkflowJob;
use App\Models\Workflow;
use App\Models\WorkflowExecution;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WebhookController extends Controller
{
    public function handle(Request $request, string $webhookToken): JsonResponse
    {
        if (! Str::isUuid($webhookToken)) {
            return response()->json([
                'message' => 'Invalid webhook token format.',
            ], 404);
        }

        $workflow = Workflow::query()
            ->where('webhook_token', $webhookToken)
            ->first();

        if ($workflow === null) {
            return response()->json([
                'message' => 'Webhook workflow not found.',
            ], 404);
        }

        if (! $workflow->is_active) {
            return response()->json([
                'message' => 'Workflow is inactive.',
                'workflow_id' => $workflow->id,
            ], 422);
        }

        $payload = $this->extractPayload($request);

        $execution = WorkflowExecution::create([
            'workflow_id' => $workflow->id,
            'workspace_id' => $workflow->workspace_id,
            'status' => WorkflowExecutionStatus::Pending,
            'trigger_type' => 'webhook',
            'trigger_payload' => $payload,
            'step_logs' => [],
            'context' => [],
        ]);

        ExecuteWorkflowJob::dispatch($execution->id);

        return response()->json([
            'message' => 'Workflow execution queued.',
            'execution_id' => $execution->id,
            'workflow_id' => $workflow->id,
            'status' => WorkflowExecutionStatus::Pending->value,
        ], 202);
    }

    /**
     * @return array<string, mixed>
     */
    private function extractPayload(Request $request): array
    {
        $body = $request->json()->all();
        if ($body === []) {
            $body = $request->all();
        }

        return array_merge($body, [
            '_meta' => [
                'method' => $request->method(),
                'ip' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'query' => $request->query(),
                'received_at' => now()->toIso8601String(),
            ],
        ]);
    }
}
