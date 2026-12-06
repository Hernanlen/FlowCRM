<?php

namespace App\Http\Controllers;

use App\Enums\DealStage;
use App\Models\Contact;
use App\Models\Credential;
use App\Models\Deal;
use App\Models\Workflow;
use App\Models\WorkflowExecution;
use App\Services\WorkspaceContext;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly WorkspaceContext $workspaceContext) {}

    public function index(Request $request): Response
    {
        $workspace = $this->workspaceContext->current($request);

        $dealsByStage = [];
        $stageValues = [];
        foreach (DealStage::cases() as $stage) {
            $stageQuery = Deal::query()
                ->where('workspace_id', $workspace->id)
                ->where('stage', $stage->value);

            $dealsByStage[$stage->value] = (clone $stageQuery)->count();
            $stageValues[$stage->value] = (float) (clone $stageQuery)->sum('value');
        }

        $recentContacts = Contact::query()
            ->where('workspace_id', $workspace->id)
            ->latest('id')
            ->limit(5)
            ->get(['id', 'first_name', 'last_name', 'email', 'company', 'source', 'created_at']);

        $topDeals = Deal::query()
            ->where('workspace_id', $workspace->id)
            ->whereNotIn('stage', [DealStage::Lost->value])
            ->with('contact:id,first_name,last_name,company')
            ->orderByDesc('value')
            ->limit(5)
            ->get(['id', 'contact_id', 'title', 'value', 'currency', 'stage', 'expected_close_date']);

        return Inertia::render('Dashboard', [
            'stats' => [
                'contactsCount' => Contact::query()->where('workspace_id', $workspace->id)->count(),
                'dealsCount' => Deal::query()->where('workspace_id', $workspace->id)->count(),
                'pipelineValue' => (float) Deal::query()->where('workspace_id', $workspace->id)->sum('value'),
                'wonValue' => $stageValues[DealStage::Won->value] ?? 0.0,
                'activeWorkflowsCount' => Workflow::query()->where('workspace_id', $workspace->id)->where('is_active', true)->count(),
                'workflowsCount' => Workflow::query()->where('workspace_id', $workspace->id)->count(),
                'executionsCount' => WorkflowExecution::query()->where('workspace_id', $workspace->id)->count(),
                'credentialsCount' => Credential::query()->where('workspace_id', $workspace->id)->count(),
            ],
            'dealsByStage' => $dealsByStage,
            'stageValues' => $stageValues,
            'recentContacts' => $recentContacts,
            'topDeals' => $topDeals,
            'sampleWorkflow' => Workflow::query()
                ->where('workspace_id', $workspace->id)
                ->latest('id')
                ->first(['id', 'name', 'webhook_token', 'is_active', 'definition', 'last_executed_at']),
            'recentExecutions' => WorkflowExecution::query()
                ->where('workspace_id', $workspace->id)
                ->with('workflow:id,name')
                ->latest('id')
                ->limit(6)
                ->get(['id', 'workflow_id', 'status', 'trigger_type', 'duration_ms', 'created_at']),
        ]);
    }
}
