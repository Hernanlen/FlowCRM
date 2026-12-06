<?php

namespace App\Http\Controllers;

use App\Enums\WorkflowExecutionStatus;
use App\Http\Requests\Workflow\StoreWorkflowRequest;
use App\Http\Requests\Workflow\UpdateWorkflowRequest;
use App\Jobs\ExecuteWorkflowJob;
use App\Models\Credential;
use App\Models\Workflow;
use App\Models\WorkflowExecution;
use App\Services\WorkspaceContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WorkflowController extends Controller
{
    public function __construct(private readonly WorkspaceContext $workspaceContext) {}

    public function index(Request $request): Response
    {
        $workspace = $this->workspaceContext->current($request);

        $workflows = Workflow::query()
            ->where('workspace_id', $workspace->id)
            ->withCount('executions')
            ->with(['executions' => fn ($query) => $query->latest('id')->limit(1)])
            ->latest('id')
            ->get()
            ->map(function (Workflow $workflow): array {
                $latestExecution = $workflow->executions->first();

                return [
                    'id' => $workflow->id,
                    'name' => $workflow->name,
                    'description' => $workflow->description,
                    'webhook_token' => $workflow->webhook_token,
                    'webhook_url' => $workflow->webhook_url,
                    'is_active' => $workflow->is_active,
                    'nodes_count' => count($workflow->definition['nodes'] ?? []),
                    'executions_count' => $workflow->executions_count,
                    'last_executed_at' => $workflow->last_executed_at?->toIso8601String(),
                    'latest_status' => $latestExecution?->status?->value,
                    'updated_at' => $workflow->updated_at?->toIso8601String(),
                ];
            });

        return Inertia::render('Workflows/Index', [
            'workflows' => $workflows,
        ]);
    }

    public function store(StoreWorkflowRequest $request): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        $validated = $request->validated();

        $defaultDefinition = [
            'nodes' => [
                [
                    'id' => 'trigger_1',
                    'type' => 'webhook_trigger',
                    'position' => ['x' => 80, 'y' => 160],
                    'data' => [
                        'label' => 'Webhook Trigger',
                        'config' => [],
                    ],
                ],
            ],
            'edges' => [],
        ];

        $workflow = Workflow::create([
            'workspace_id' => $workspace->id,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'webhook_token' => (string) Str::uuid(),
            'is_active' => (bool) ($validated['is_active'] ?? false),
            'trigger_type' => 'webhook',
            'definition' => $validated['definition'] ?? $defaultDefinition,
        ]);

        return redirect()
            ->route('workflows.edit', $workflow)
            ->with('success', 'Workflow created. Configure your nodes on the canvas.');
    }

    public function edit(Request $request, Workflow $workflow): Response
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($workflow->workspace_id !== $workspace->id, 404);

        $credentials = Credential::query()
            ->where('workspace_id', $workspace->id)
            ->orderBy('name')
            ->get(['id', 'name', 'type']);

        $executions = WorkflowExecution::query()
            ->where('workflow_id', $workflow->id)
            ->latest('id')
            ->limit(20)
            ->get([
                'id',
                'workflow_id',
                'status',
                'trigger_type',
                'trigger_payload',
                'step_logs',
                'error_message',
                'duration_ms',
                'started_at',
                'finished_at',
                'created_at',
            ]);

        return Inertia::render('Workflows/Editor', [
            'workflow' => [
                'id' => $workflow->id,
                'name' => $workflow->name,
                'description' => $workflow->description,
                'webhook_token' => $workflow->webhook_token,
                'webhook_url' => $workflow->webhook_url,
                'is_active' => $workflow->is_active,
                'definition' => $workflow->definition ?? ['nodes' => [], 'edges' => []],
                'last_executed_at' => $workflow->last_executed_at?->toIso8601String(),
            ],
            'credentials' => $credentials,
            'executions' => $executions,
        ]);
    }

    public function update(UpdateWorkflowRequest $request, Workflow $workflow): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($workflow->workspace_id !== $workspace->id, 404);

        $validated = $request->validated();

        $workflow->update([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'is_active' => (bool) $validated['is_active'],
            'definition' => $validated['definition'],
        ]);

        return redirect()
            ->route('workflows.edit', $workflow)
            ->with('success', 'Workflow saved successfully.');
    }

    public function toggle(Request $request, Workflow $workflow): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($workflow->workspace_id !== $workspace->id, 404);

        $workflow->forceFill([
            'is_active' => ! $workflow->is_active,
        ])->save();

        return back()->with(
            'success',
            $workflow->is_active ? 'Workflow activated.' : 'Workflow paused.'
        );
    }

    public function regenerateToken(Request $request, Workflow $workflow): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($workflow->workspace_id !== $workspace->id, 404);

        $workflow->forceFill([
            'webhook_token' => (string) Str::uuid(),
        ])->save();

        return back()->with('success', 'Webhook token regenerated.');
    }

    public function testRun(Request $request, Workflow $workflow): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($workflow->workspace_id !== $workspace->id, 404);

        $validated = $request->validate([
            'payload' => ['nullable', 'array'],
        ]);

        $execution = WorkflowExecution::create([
            'workflow_id' => $workflow->id,
            'workspace_id' => $workspace->id,
            'status' => WorkflowExecutionStatus::Pending,
            'trigger_type' => 'manual_test',
            'trigger_payload' => $validated['payload'] ?? [],
            'step_logs' => [],
            'context' => [],
        ]);

        ExecuteWorkflowJob::dispatch($execution->id);

        return back()->with('success', "Test execution #{$execution->id} queued.");
    }

    public function destroy(Request $request, Workflow $workflow): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($workflow->workspace_id !== $workspace->id, 404);

        $workflow->delete();

        return redirect()
            ->route('workflows.index')
            ->with('success', 'Workflow deleted successfully.');
    }
}
