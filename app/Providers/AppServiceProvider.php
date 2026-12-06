<?php

namespace App\Providers;

use App\WorkflowEngine\Handlers\ConditionNode;
use App\WorkflowEngine\Handlers\CreateContactNode;
use App\WorkflowEngine\Handlers\CreateDealNode;
use App\WorkflowEngine\Handlers\HttpRequestNode;
use App\WorkflowEngine\Handlers\WebhookTriggerNode;
use App\WorkflowEngine\Support\NodeRegistry;
use App\WorkflowEngine\Support\VariableResolver;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(VariableResolver::class);

        $this->app->singleton(NodeRegistry::class, function ($app): NodeRegistry {
            $registry = new NodeRegistry($app);
            $registry->register(WebhookTriggerNode::class);
            $registry->register(CreateContactNode::class);
            $registry->register(CreateDealNode::class);
            $registry->register(ConditionNode::class);
            $registry->register(HttpRequestNode::class);

            return $registry;
        });
    }

    public function boot(): void
    {
        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }
    }
}
