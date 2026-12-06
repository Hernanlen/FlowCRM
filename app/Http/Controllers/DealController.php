<?php

namespace App\Http\Controllers;

use App\Enums\DealStage;
use App\Http\Requests\Deal\MoveDealRequest;
use App\Http\Requests\Deal\StoreDealRequest;
use App\Http\Requests\Deal\UpdateDealRequest;
use App\Models\Contact;
use App\Models\Deal;
use App\Services\WorkspaceContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DealController extends Controller
{
    public function __construct(private readonly WorkspaceContext $workspaceContext) {}

    public function index(Request $request): Response
    {
        $workspace = $this->workspaceContext->current($request);

        $deals = Deal::query()
            ->where('workspace_id', $workspace->id)
            ->with('contact:id,first_name,last_name,email,company')
            ->orderBy('position')
            ->orderBy('id')
            ->get();

        $contacts = Contact::query()
            ->where('workspace_id', $workspace->id)
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'last_name', 'email', 'company']);

        $stageTotals = [];
        foreach (DealStage::cases() as $stage) {
            $stageDeals = $deals->filter(fn (Deal $deal): bool => $deal->stage === $stage);
            $stageTotals[$stage->value] = [
                'count' => $stageDeals->count(),
                'value' => (float) $stageDeals->sum(fn (Deal $deal): float => (float) $deal->value),
            ];
        }

        return Inertia::render('Deals/Kanban', [
            'deals' => $deals->values(),
            'contacts' => $contacts,
            'stageTotals' => $stageTotals,
            'summary' => [
                'totalDeals' => $deals->count(),
                'pipelineValue' => (float) $deals->sum(fn (Deal $deal): float => (float) $deal->value),
                'wonValue' => $stageTotals[DealStage::Won->value]['value'] ?? 0.0,
            ],
        ]);
    }

    public function store(StoreDealRequest $request): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        $validated = $request->validated();
        $stage = DealStage::from($validated['stage']);

        $maxPosition = (int) Deal::query()
            ->where('workspace_id', $workspace->id)
            ->where('stage', $stage->value)
            ->max('position');

        $nextPosition = Deal::query()
            ->where('workspace_id', $workspace->id)
            ->where('stage', $stage->value)
            ->exists()
            ? $maxPosition + 1
            : 0;

        Deal::create([
            'workspace_id' => $workspace->id,
            'contact_id' => $validated['contact_id'] ?? null,
            'owner_id' => $request->user()?->id ?? $workspace->owner_id,
            'title' => $validated['title'],
            'value' => $validated['value'],
            'currency' => strtoupper($validated['currency'] ?? 'USD'),
            'stage' => $stage,
            'position' => $nextPosition,
            'expected_close_date' => $validated['expected_close_date'] ?? null,
            'closed_at' => $this->isClosedStage($stage) ? now() : null,
            'metadata' => $validated['metadata'] ?? [],
        ]);

        return redirect()
            ->route('deals.index')
            ->with('success', 'Deal created successfully.');
    }

    public function update(UpdateDealRequest $request, Deal $deal): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($deal->workspace_id !== $workspace->id, 404);

        $validated = $request->validated();
        $newStage = DealStage::from($validated['stage']);
        $previousStage = $deal->stage;

        DB::transaction(function () use ($deal, $validated, $newStage, $previousStage, $workspace): void {
            $position = $deal->position;

            if ($previousStage !== $newStage) {
                $position = (int) Deal::query()
                    ->where('workspace_id', $workspace->id)
                    ->where('stage', $newStage->value)
                    ->count();
            }

            $deal->update([
                'contact_id' => $validated['contact_id'] ?? null,
                'title' => $validated['title'],
                'value' => $validated['value'],
                'currency' => strtoupper($validated['currency'] ?? $deal->currency),
                'stage' => $newStage,
                'position' => $position,
                'expected_close_date' => $validated['expected_close_date'] ?? null,
                'closed_at' => $this->resolveClosedAt($deal, $newStage),
                'metadata' => $validated['metadata'] ?? $deal->metadata,
            ]);

            if ($previousStage !== $newStage) {
                $this->reindexStage($workspace->id, $previousStage);
            }
        });

        return redirect()
            ->route('deals.index')
            ->with('success', 'Deal updated successfully.');
    }

    public function move(MoveDealRequest $request, Deal $deal): RedirectResponse|JsonResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($deal->workspace_id !== $workspace->id, 404);

        $validated = $request->validated();
        $targetStage = DealStage::from($validated['stage']);
        $previousStage = $deal->stage;
        $requestedPosition = isset($validated['position']) ? (int) $validated['position'] : null;

        DB::transaction(function () use ($deal, $targetStage, $previousStage, $requestedPosition, $workspace): void {
            $targetDeals = Deal::query()
                ->where('workspace_id', $workspace->id)
                ->where('stage', $targetStage->value)
                ->where('id', '!=', $deal->id)
                ->orderBy('position')
                ->orderBy('id')
                ->get()
                ->values();

            $insertAt = $requestedPosition === null
                ? $targetDeals->count()
                : max(0, min($requestedPosition, $targetDeals->count()));

            $targetDeals->splice($insertAt, 0, [$deal]);

            foreach ($targetDeals as $index => $item) {
                $attributes = ['position' => $index];

                if ($item->id === $deal->id) {
                    $attributes['stage'] = $targetStage;
                    $attributes['closed_at'] = $this->resolveClosedAt($deal, $targetStage);
                }

                $item->forceFill($attributes)->save();
            }

            if ($previousStage !== $targetStage) {
                $this->reindexStage($workspace->id, $previousStage);
            }
        });

        if ($request->expectsJson()) {
            return response()->json([
                'deal' => $deal->fresh('contact:id,first_name,last_name,email,company'),
            ]);
        }

        return redirect()->route('deals.index');
    }

    public function destroy(Request $request, Deal $deal): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($deal->workspace_id !== $workspace->id, 404);

        $stage = $deal->stage;

        DB::transaction(function () use ($deal, $stage, $workspace): void {
            $deal->delete();
            $this->reindexStage($workspace->id, $stage);
        });

        return redirect()
            ->route('deals.index')
            ->with('success', 'Deal deleted successfully.');
    }

    private function isClosedStage(DealStage $stage): bool
    {
        return $stage === DealStage::Won || $stage === DealStage::Lost;
    }

    private function resolveClosedAt(Deal $deal, DealStage $targetStage): mixed
    {
        if ($this->isClosedStage($targetStage)) {
            return $deal->closed_at ?? now();
        }

        return null;
    }

    private function reindexStage(int $workspaceId, DealStage $stage): void
    {
        $remaining = Deal::query()
            ->where('workspace_id', $workspaceId)
            ->where('stage', $stage->value)
            ->orderBy('position')
            ->orderBy('id')
            ->get();

        foreach ($remaining as $index => $item) {
            if ($item->position !== $index) {
                $item->forceFill(['position' => $index])->save();
            }
        }
    }
}
