<?php

namespace App\WorkflowEngine\Handlers;

use App\WorkflowEngine\Contracts\NodeHandlerInterface;
use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeResult;

class WebhookTriggerNode implements NodeHandlerInterface
{
    public static function type(): string
    {
        return 'webhook_trigger';
    }

    public function execute(array $nodeConfig, ExecutionContext $context): NodeResult
    {
        return NodeResult::success([
            'received_at' => now()->toIso8601String(),
            'payload' => $context->getTriggerPayload(),
        ]);
    }
}
