<?php

namespace Tests\Feature;

use App\Jobs\ExecuteWorkflowJob;
use App\Models\Credential;
use App\Models\User;
use App\Models\Workflow;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WorkflowEditorAndCredentialsTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Workspace $workspace;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->workspace = Workspace::create([
            'owner_id' => $this->user->id,
            'name' => 'Automation Workspace',
        ]);
        $this->user->forceFill(['current_workspace_id' => $this->workspace->id])->save();
    }

    public function test_workflow_studio_crud_toggle_token_and_test_run(): void
    {
        Queue::fake();
        $this->actingAs($this->user);

        $createResponse = $this->post('/workflows', [
            'name' => 'Slack Lead Alert',
            'description' => 'Notify team on inbound lead',
        ]);

        $workflow = Workflow::query()->where('name', 'Slack Lead Alert')->firstOrFail();
        $createResponse->assertRedirect("/workflows/{$workflow->id}/edit");

        $this->assertCount(1, $workflow->definition['nodes']);
        $this->assertSame('webhook_trigger', $workflow->definition['nodes'][0]['type']);

        $this->get('/workflows')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Workflows/Index')
                ->has('workflows', 1)
                ->where('workflows.0.name', 'Slack Lead Alert')
            );

        $this->get("/workflows/{$workflow->id}/edit")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Workflows/Editor')
                ->where('workflow.id', $workflow->id)
            );

        $updatedDefinition = [
            'nodes' => [
                [
                    'id' => 'trigger_1',
                    'type' => 'webhook_trigger',
                    'position' => ['x' => 50, 'y' => 100],
                    'data' => ['label' => 'Webhook Trigger', 'config' => []],
                ],
                [
                    'id' => 'node_1',
                    'type' => 'create_contact',
                    'position' => ['x' => 300, 'y' => 100],
                    'data' => [
                        'label' => 'Create Contact',
                        'config' => ['email' => '{{trigger.email}}'],
                    ],
                ],
            ],
            'edges' => [
                [
                    'id' => 'e1',
                    'source' => 'trigger_1',
                    'target' => 'node_1',
                ],
            ],
        ];

        $this->put("/workflows/{$workflow->id}", [
            'name' => 'Slack Lead Alert v2',
            'description' => 'Updated flow',
            'is_active' => true,
            'definition' => $updatedDefinition,
        ])->assertRedirect("/workflows/{$workflow->id}/edit");

        $workflow->refresh();
        $this->assertSame('Slack Lead Alert v2', $workflow->name);
        $this->assertTrue($workflow->is_active);
        $this->assertCount(2, $workflow->definition['nodes']);

        $this->put("/workflows/{$workflow->id}", [
            'name' => 'Invalid Node Flow',
            'is_active' => true,
            'definition' => [
                'nodes' => [
                    [
                        'id' => 'bad_1',
                        'type' => 'unknown_node_type',
                        'position' => ['x' => 0, 'y' => 0],
                        'data' => ['label' => 'Bad'],
                    ],
                ],
                'edges' => [],
            ],
        ])->assertSessionHasErrors('definition.nodes.0.type');

        $oldToken = $workflow->webhook_token;
        $this->post("/workflows/{$workflow->id}/regenerate-token")->assertRedirect();
        $this->assertNotSame($oldToken, $workflow->fresh()->webhook_token);

        $this->patch("/workflows/{$workflow->id}/toggle")->assertRedirect();
        $this->assertFalse($workflow->fresh()->is_active);

        $this->post("/workflows/{$workflow->id}/test-run", [
            'payload' => ['email' => 'tester@flowcrm.test'],
        ])->assertRedirect();

        Queue::assertPushed(ExecuteWorkflowJob::class);

        $this->delete("/workflows/{$workflow->id}")->assertRedirect('/workflows');
        $this->assertSoftDeleted('workflows', ['id' => $workflow->id]);
    }

    public function test_credentials_are_stored_encrypted_and_secrets_are_hidden(): void
    {
        $this->actingAs($this->user);

        $this->post('/credentials', [
            'name' => 'Discord Bot',
            'type' => 'bearer_token',
            'data' => ['token' => 'super-secret-token-value'],
        ])->assertRedirect('/credentials');

        $credential = Credential::query()->where('name', 'Discord Bot')->firstOrFail();
        $this->assertSame(['token' => 'super-secret-token-value'], $credential->data);

        $this->get('/credentials')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Credentials/Index')
                ->has('credentials', 1)
                ->missing('credentials.0.data')
            );

        $this->delete("/credentials/{$credential->id}")->assertRedirect('/credentials');
        $this->assertSoftDeleted('credentials', ['id' => $credential->id]);
    }
}
