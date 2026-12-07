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

        $contactsCount = Contact::query()->where('workspace_id', $workspace->id)->count();
        $dealsCount = Deal::query()->where('workspace_id', $workspace->id)->count();
        $pipelineValue = (float) Deal::query()->where('workspace_id', $workspace->id)->sum('value');
        $wonCount = $dealsByStage[DealStage::Won->value] ?? 0;
        $lostCount = $dealsByStage[DealStage::Lost->value] ?? 0;
        $closedCount = $wonCount + $lostCount;
        $winRate = $closedCount > 0 ? round(($wonCount / $closedCount) * 100, 1) : 0.0;
        $avgDealValue = $dealsCount > 0 ? round($pipelineValue / $dealsCount, 2) : 0.0;

        $activeWorkflowsCount = Workflow::query()
            ->where('workspace_id', $workspace->id)
            ->where('is_active', true)
            ->count();
        $workflowsCount = Workflow::query()->where('workspace_id', $workspace->id)->count();
        $executionsCount = WorkflowExecution::query()->where('workspace_id', $workspace->id)->count();
        $credentialsCount = Credential::query()->where('workspace_id', $workspace->id)->count();

        $recentContacts = Contact::query()
            ->where('workspace_id', $workspace->id)
            ->latest('id')
            ->limit(5)
            ->get(['id', 'first_name', 'last_name', 'email', 'company', 'source', 'created_at']);

        $contactsForModal = Contact::query()
            ->where('workspace_id', $workspace->id)
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'last_name', 'email', 'company']);

        $topDeals = Deal::query()
            ->where('workspace_id', $workspace->id)
            ->whereNotIn('stage', [DealStage::Lost->value])
            ->with('contact:id,first_name,last_name,company')
            ->orderByDesc('value')
            ->limit(5)
            ->get(['id', 'contact_id', 'title', 'value', 'currency', 'stage', 'expected_close_date']);

        $upcomingDeals = Deal::query()
            ->where('workspace_id', $workspace->id)
            ->whereNotIn('stage', [DealStage::Won->value, DealStage::Lost->value])
            ->with('contact:id,first_name,last_name,company')
            ->orderByRaw('expected_close_date IS NULL, expected_close_date ASC')
            ->orderByDesc('value')
            ->limit(4)
            ->get(['id', 'contact_id', 'title', 'value', 'currency', 'stage', 'expected_close_date']);

        $workflows = Workflow::query()
            ->where('workspace_id', $workspace->id)
            ->withCount('executions')
            ->latest('id')
            ->limit(4)
            ->get(['id', 'name', 'webhook_token', 'is_active', 'last_executed_at']);

        return Inertia::render('Dashboard', [
            'stats' => [
                'contactsCount' => $contactsCount,
                'dealsCount' => $dealsCount,
                'pipelineValue' => $pipelineValue,
                'wonValue' => $stageValues[DealStage::Won->value] ?? 0.0,
                'lostValue' => $stageValues[DealStage::Lost->value] ?? 0.0,
                'winRate' => $winRate,
                'avgDealValue' => $avgDealValue,
                'activeWorkflowsCount' => $activeWorkflowsCount,
                'workflowsCount' => $workflowsCount,
                'executionsCount' => $executionsCount,
                'credentialsCount' => $credentialsCount,
            ],
            'dealsByStage' => $dealsByStage,
            'stageValues' => $stageValues,
            'recentContacts' => $recentContacts,
            'contactsForModal' => $contactsForModal,
            'topDeals' => $topDeals,
            'upcomingDeals' => $upcomingDeals,
            'workflows' => $workflows,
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
