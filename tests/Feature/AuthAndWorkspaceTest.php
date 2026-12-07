<?php

namespace Tests\Feature;

use App\Enums\DealStage;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\User;
use App\Models\Workflow;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthAndWorkspaceTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_usage_screen_is_public_and_protected_routes_redirect_guests(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Welcome')
                ->where('isAuthenticated', false)
            );

        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/contacts')->assertRedirect('/login');
        $this->get('/deals')->assertRedirect('/login');
        $this->get('/workflows')->assertRedirect('/login');
    }

    public function test_registration_creates_user_and_workspace_and_allows_switching(): void
    {
        $this->post('/register', [
            'name' => 'Jane Doe',
            'email' => 'jane@flowcrm.test',
            'workspace_name' => 'Jane HQ',
            'password' => 'secret1234',
            'password_confirmation' => 'secret1234',
        ])->assertRedirect('/dashboard');

        $user = User::query()->where('email', 'jane@flowcrm.test')->firstOrFail();
        $this->assertNotNull($user->current_workspace_id);

        $firstWorkspace = Workspace::query()->findOrFail($user->current_workspace_id);
        $this->assertSame('Jane HQ', $firstWorkspace->name);

        Contact::create([
            'workspace_id' => $firstWorkspace->id,
            'first_name' => 'FirstWSContact',
        ]);

        $this->post('/workspaces', [
            'name' => 'Second Team',
        ])->assertRedirect('/dashboard');

        $user->refresh();
        $secondWorkspace = Workspace::query()->findOrFail($user->current_workspace_id);
        $this->assertSame('Second Team', $secondWorkspace->name);
        $this->assertNotSame($firstWorkspace->id, $secondWorkspace->id);

        $this->get('/contacts')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('contacts.data', 0));

        $this->post("/workspaces/{$firstWorkspace->id}/switch")
            ->assertRedirect('/dashboard');

        $this->get('/contacts')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->has('contacts.data', 1));
    }

    public function test_user_cannot_switch_to_unauthorized_workspace(): void
    {
        $owner = User::factory()->create();
        $foreignWorkspace = Workspace::create([
            'owner_id' => $owner->id,
            'name' => 'Private WS',
        ]);

        $user = User::factory()->create([
            'password' => Hash::make('password'),
        ]);

        $this->actingAs($user);

        $this->post("/workspaces/{$foreignWorkspace->id}/switch")
            ->assertForbidden();
    }

    public function test_dashboard_returns_enriched_client_metrics_and_action_lists(): void
    {
        $owner = User::factory()->create();
        $workspace = Workspace::create([
            'owner_id' => $owner->id,
            'name' => 'Metrics WS',
        ]);
        $owner->update(['current_workspace_id' => $workspace->id]);

        $contact = Contact::create([
            'workspace_id' => $workspace->id,
            'first_name' => 'Carla',
            'last_name' => 'Vega',
            'email' => 'carla@metrics.test',
        ]);

        Deal::create([
            'workspace_id' => $workspace->id,
            'contact_id' => $contact->id,
            'title' => 'Won Deal',
            'value' => 3000,
            'stage' => DealStage::Won->value,
        ]);

        Deal::create([
            'workspace_id' => $workspace->id,
            'contact_id' => $contact->id,
            'title' => 'Lost Deal',
            'value' => 2000,
            'stage' => DealStage::Lost->value,
        ]);

        Deal::create([
            'workspace_id' => $workspace->id,
            'contact_id' => $contact->id,
            'title' => 'Upcoming Proposal',
            'value' => 1000,
            'stage' => DealStage::Proposal->value,
            'expected_close_date' => now()->addDays(3)->toDateString(),
        ]);

        Workflow::create([
            'workspace_id' => $workspace->id,
            'created_by' => $owner->id,
            'name' => 'Lead Automation',
            'is_active' => true,
            'definition' => ['nodes' => [], 'edges' => []],
        ]);

        $this->actingAs($owner)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard')
                ->where('stats.contactsCount', 1)
                ->where('stats.dealsCount', 3)
                ->where('stats.winRate', 50)
                ->where('stats.avgDealValue', 2000)
                ->where('stats.lostValue', 2000)
                ->has('upcomingDeals', 1)
                ->has('workflows', 1)
                ->has('contactsForModal', 1)
            );
    }

    public function test_logout_unlinks_session_and_redirects_to_login(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/logout')
            ->assertRedirect('/login');

        $this->assertGuest();

        $this->get('/dashboard')->assertRedirect('/login');
    }
}
