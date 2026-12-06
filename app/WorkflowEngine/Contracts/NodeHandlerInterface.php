<?php

namespace App\WorkflowEngine\Contracts;

use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeResult;

interface NodeHandlerInterface
{
    /**
     * Unique node type identifier matching the React Flow node type.
     */
    public static function type(): string;

    /**
     * Execute the node logic against the current workflow execution context.
     *
     * @param  array<string, mixed>  $nodeConfig
     */
    public function execute(array $nodeConfig, ExecutionContext $context): NodeResult;
}
