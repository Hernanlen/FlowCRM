<?php

namespace Tests\Feature;

use App\Enums\WorkflowExecutionStatus;
use App\Jobs\ExecuteWorkflowJob;
use App\Models\User;
use App\Models\Workflow;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use Tests\TestCase;

class WebhookAndEngineTest extends TestCase
{
    use RefreshDatabase;

    public function test_webhook_queues_execution_for_active_workflow(): void
    {
        Queue::fake();

        $user = User::factory()->create();
        $workspace = Workspace::create([
            'owner_id' => $user->id,
            'name' => 'Test Workspace',
        ]);

        $workflow = Workflow::create([
            'workspace_id' => $workspace->id,
            'name' => 'Lead Hook',
            'webhook_token' => (string) Str::uuid(),
            'is_active' => true,
            'definition' => ['nodes' => [], 'edges' => []],
        ]);

        $response = $this->postJson("/api/webhooks/{$workflow->webhook_token}", [
            'email' => 'lead@example.com',
            'first_name' => 'Lead',
            'amount' => 1500,
        ]);

        $response->assertStatus(202)
            ->assertJsonPath('workflow_id', $workflow->id)
            ->assertJsonPath('status', 'pending');

        $this->assertDatabaseHas('workflow_executions', [
            'workflow_id' => $workflow->id,
            'workspace_id' => $workspace->id,
            'status' => WorkflowExecutionStatus::Pending->value,
        ]);

        Queue::assertPushed(ExecuteWorkflowJob::class);
    }

    public function test_webhook_rejects_inactive_workflow(): void
    {
        Queue::fake();

        $user = User::factory()->create();
        $workspace = Workspace::create([
            'owner_id' => $user->id,
            'name' => 'Test Workspace',
        ]);

        $workflow = Workflow::create([
            'workspace_id' => $workspace->id,
            'name' => 'Paused Hook',
            'webhook_token' => (string) Str::uuid(),
            'is_active' => false,
            'definition' => ['nodes' => [], 'edges' => []],
        ]);

        $this->postJson("/api/webhooks/{$workflow->webhook_token}", ['email' => 'test@example.com'])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Workflow is inactive.');

        Queue::assertNothingPushed();
    }

    public function test_workflow_engine_executes_contact_condition_and_http_nodes(): void
    {
        config(['queue.default' => 'sync']);

        Http::fake([
            'https://hooks.example.test/*' => Http::response(['ok' => true], 200),
        ]);

        $user = User::factory()->create();
        $workspace = Workspace::create([
            'owner_id' => $user->id,
            'name' => 'Test Workspace',
        ]);

        $workflow = Workflow::create([
            'workspace_id' => $workspace->id,
            'name' => 'Full Pipeline',
            'webhook_token' => (string) Str::uuid(),
            'is_active' => true,
            'definition' => [
                'nodes' => [
                    [
                        'id' => 'trigger_1',
                        'type' => 'webhook_trigger',
                        'position' => ['x' => 0, 'y' => 0],
                        'data' => ['label' => 'Webhook'],
                    ],
                    [
                        'id' => 'node_1',
                        'type' => 'create_contact',
                        'position' => ['x' => 200, 'y' => 0],
                        'data' => [
                            'label' => 'Create Contact',
                            'config' => [
                                'email' => '{{trigger.email}}',
                                'first_name' => '{{trigger.first_name}}',
                            ],
                        ],
                    ],
                    [
                        'id' => 'node_2',
                        'type' => 'condition',
                        'position' => ['x' => 400, 'y' => 0],
                        'data' => [
                            'label' => 'Amount > 1000',
                            'config' => [
                                'left' => '{{trigger.amount}}',
                                'operator' => 'greater_than',
                                'right' => 1000,
                            ],
                        ],
                    ],
                    [
                        'id' => 'node_3',
                        'type' => 'http_request',
                        'position' => ['x' => 600, 'y' => 0],
                        'data' => [
                            'label' => 'Notify',
                            'config' => [
                                'method' => 'POST',
                                'url' => 'https://hooks.example.test/notify',
                                'body' => [
                                    'contact_id' => '{{steps.node_1.id}}',
                                    'email' => '{{steps.node_1.email}}',
                                ],
                            ],
                        ],
                    ],
                ],
                'edges' => [
                    ['id' => 'e1', 'source' => 'trigger_1', 'target' => 'node_1'],
                    ['id' => 'e2', 'source' => 'node_1', 'target' => 'node_2'],
                    ['id' => 'e3', 'source' => 'node_2', 'target' => 'node_3', 'sourceHandle' => 'true'],
                ],
            ],
        ]);

        $response = $this->postJson("/api/webhooks/{$workflow->webhook_token}", [
            'email' => 'vip@acme.test',
            'first_name' => 'VIP',
            'amount' => 5000,
        ]);

        $response->assertStatus(202);
        $executionId = $response->json('execution_id');

        $this->assertDatabaseHas('contacts', [
            'workspace_id' => $workspace->id,
            'email' => 'vip@acme.test',
            'first_name' => 'VIP',
        ]);

        $this->assertDatabaseHas('workflow_executions', [
            'id' => $executionId,
            'status' => WorkflowExecutionStatus::Completed->value,
        ]);

        Http::assertSent(function ($request) {
            return $request->url() === 'https://hooks.example.test/notify'
                && $request['email'] === 'vip@acme.test'
                && is_int($request['contact_id']);
        });
    }

    public function test_workflow_engine_creates_deal_linked_to_contact(): void
    {
        config(['queue.default' => 'sync']);

        $user = User::factory()->create();
        $workspace = Workspace::create([
            'owner_id' => $user->id,
            'name' => 'Deal Node Workspace',
        ]);

        $workflow = Workflow::create([
            'workspace_id' => $workspace->id,
            'name' => 'Lead to Deal Pipeline',
            'webhook_token' => (string) Str::uuid(),
            'is_active' => true,
            'definition' => [
                'nodes' => [
                    [
                        'id' => 'trigger_1',
                        'type' => 'webhook_trigger',
                        'position' => ['x' => 0, 'y' => 0],
                        'data' => ['label' => 'Webhook'],
                    ],
                    [
                        'id' => 'node_1',
                        'type' => 'create_contact',
                        'position' => ['x' => 200, 'y' => 0],
                        'data' => [
                            'label' => 'Create Contact',
                            'config' => [
                                'email' => '{{trigger.email}}',
                                'first_name' => '{{trigger.first_name}}',
                                'company' => '{{trigger.company}}',
                            ],
                        ],
                    ],
                    [
                        'id' => 'node_2',
                        'type' => 'create_deal',
                        'position' => ['x' => 450, 'y' => 0],
                        'data' => [
                            'label' => 'Create Kanban Deal',
                            'config' => [
                                'title' => '{{trigger.company}} Annual Plan',
                                'value' => '{{trigger.amount}}',
                                'currency' => 'USD',
                                'stage' => 'proposal',
                                'contact_id' => '{{steps.node_1.id}}',
                            ],
                        ],
                    ],
                ],
                'edges' => [
                    ['id' => 'e1', 'source' => 'trigger_1', 'target' => 'node_1'],
                    ['id' => 'e2', 'source' => 'node_1', 'target' => 'node_2'],
                ],
            ],
        ]);

        $response = $this->postJson("/api/webhooks/{$workflow->webhook_token}", [
            'email' => 'buyer@hyperion.dev',
            'first_name' => 'Sol',
            'company' => 'Hyperion',
            'amount' => 18500,
        ]);

        $response->assertStatus(202);

        $this->assertDatabaseHas('deals', [
            'workspace_id' => $workspace->id,
            'title' => 'Hyperion Annual Plan',
            'stage' => 'proposal',
        ]);
    }
}
