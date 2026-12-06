<?php

namespace App\WorkflowEngine\Handlers;

use App\Enums\DealStage;
use App\Models\Contact;
use App\Models\Deal;
use App\WorkflowEngine\Contracts\NodeHandlerInterface;
use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeResult;
use App\WorkflowEngine\Support\VariableResolver;
use Illuminate\Support\Facades\DB;
use Throwable;

class CreateDealNode implements NodeHandlerInterface
{
    public function __construct(private readonly VariableResolver $resolver) {}

    public static function type(): string
    {
        return 'create_deal';
    }

    public function execute(array $nodeConfig, ExecutionContext $context): NodeResult
    {
        $resolved = $this->resolver->resolve($nodeConfig, $context->toResolutionContext());

        $title = trim((string) ($resolved['title'] ?? ''));
        if ($title === '') {
            return NodeResult::failure('CreateDealNode requires a non-empty deal title.');
        }

        $rawStage = strtolower(trim((string) ($resolved['stage'] ?? DealStage::Lead->value)));
        $stage = DealStage::tryFrom($rawStage);
        if ($stage === null) {
            return NodeResult::failure(sprintf('Invalid deal stage [%s].', $rawStage));
        }

        $value = is_numeric($resolved['value'] ?? null) ? (float) $resolved['value'] : 0.0;
        $currency = strtoupper(substr(trim((string) ($resolved['currency'] ?? 'USD')), 0, 3)) ?: 'USD';
        $contactId = $this->resolveContactId($resolved['contact_id'] ?? null, $context->getWorkspaceId());

        try {
            $deal = DB::transaction(function () use ($context, $title, $value, $currency, $stage, $contactId): Deal {
                $workspaceId = $context->getWorkspaceId();
                $maxPosition = Deal::query()
                    ->where('workspace_id', $workspaceId)
                    ->where('stage', $stage->value)
                    ->max('position');

                $nextPosition = $maxPosition === null ? 0 : ((int) $maxPosition + 1);

                return Deal::create([
                    'workspace_id' => $workspaceId,
                    'contact_id' => $contactId,
                    'owner_id' => $context->getWorkflow()->workspace?->owner_id,
                    'title' => $title,
                    'value' => max(0, $value),
                    'currency' => $currency,
                    'stage' => $stage,
                    'position' => $nextPosition,
                    'closed_at' => ($stage === DealStage::Won || $stage === DealStage::Lost) ? now() : null,
                    'metadata' => [
                        'created_by_workflow_id' => $context->getWorkflow()->id,
                        'execution_id' => $context->getExecution()->id,
                    ],
                ]);
            });
        } catch (Throwable $exception) {
            return NodeResult::failure($exception->getMessage());
        }

        return NodeResult::success([
            'id' => $deal->id,
            'workspace_id' => $deal->workspace_id,
            'contact_id' => $deal->contact_id,
            'title' => $deal->title,
            'value' => (float) $deal->value,
            'currency' => $deal->currency,
            'stage' => $deal->stage->value,
            'position' => $deal->position,
        ]);
    }

    private function resolveContactId(mixed $rawContactId, int $workspaceId): ?int
    {
        if (! is_numeric($rawContactId)) {
            return null;
        }

        $id = (int) $rawContactId;
        if ($id <= 0) {
            return null;
        }

        return Contact::query()
            ->where('workspace_id', $workspaceId)
            ->where('id', $id)
            ->value('id');
    }
}
