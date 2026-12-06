<?php

namespace Tests\Feature;

use App\Enums\DealStage;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CrmContactsAndDealsTest extends TestCase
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
            'name' => 'CRM Test Workspace',
        ]);
        $this->user->forceFill(['current_workspace_id' => $this->workspace->id])->save();
    }

    public function test_contacts_index_and_crud_work_within_workspace(): void
    {
        $this->actingAs($this->user);

        $this->post('/contacts', [
            'first_name' => 'Clara',
            'last_name' => 'Oswin',
            'email' => 'clara@tardis.dev',
            'company' => 'Tardis Labs',
            'tags' => ['enterprise', 'lead'],
            'custom_fields' => ['plan' => 'pro'],
        ])->assertRedirect('/contacts');

        $contact = Contact::query()->where('email', 'clara@tardis.dev')->firstOrFail();

        $this->assertSame(['enterprise', 'lead'], $contact->tags);
        $this->assertSame(['plan' => 'pro'], $contact->custom_fields);

        $this->get('/contacts?search=Tardis')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contacts/Index')
                ->has('contacts.data', 1)
                ->where('contacts.data.0.email', 'clara@tardis.dev')
            );

        $this->put("/contacts/{$contact->id}", [
            'first_name' => 'Clara',
            'last_name' => 'Oswald',
            'email' => 'clara@tardis.dev',
            'company' => 'Coal Hill',
            'tags' => ['vip'],
        ])->assertRedirect('/contacts');

        $this->assertDatabaseHas('contacts', [
            'id' => $contact->id,
            'last_name' => 'Oswald',
            'company' => 'Coal Hill',
        ]);

        $this->delete("/contacts/{$contact->id}")->assertRedirect('/contacts');
        $this->assertSoftDeleted('contacts', ['id' => $contact->id]);
    }

    public function test_deals_kanban_renders_and_moves_stages_with_position_and_closed_at(): void
    {
        $this->actingAs($this->user);

        $contact = Contact::create([
            'workspace_id' => $this->workspace->id,
            'first_name' => 'Ada',
            'email' => 'ada@analytical.io',
        ]);

        $this->post('/deals', [
            'title' => 'Deal Alpha',
            'value' => 15000,
            'currency' => 'USD',
            'stage' => DealStage::Lead->value,
            'contact_id' => $contact->id,
        ])->assertRedirect('/deals');

        $this->post('/deals', [
            'title' => 'Deal Beta',
            'value' => 25000,
            'currency' => 'USD',
            'stage' => DealStage::Lead->value,
        ])->assertRedirect('/deals');

        $alpha = Deal::query()->where('title', 'Deal Alpha')->firstOrFail();
        $beta = Deal::query()->where('title', 'Deal Beta')->firstOrFail();

        $this->assertSame(0, $alpha->position);
        $this->assertSame(1, $beta->position);

        $this->get('/deals')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Deals/Kanban')
                ->has('deals', 2)
                ->where('summary.totalDeals', 2)
            );

        $this->patchJson("/deals/{$alpha->id}/move", [
            'stage' => DealStage::Won->value,
            'position' => 0,
        ])->assertOk()
            ->assertJsonPath('deal.stage', DealStage::Won->value);

        $alpha->refresh();
        $beta->refresh();

        $this->assertSame(DealStage::Won, $alpha->stage);
        $this->assertNotNull($alpha->closed_at);
        $this->assertSame(0, $beta->position);

        $this->patch("/deals/{$alpha->id}/move", [
            'stage' => DealStage::Proposal->value,
            'position' => 0,
        ])->assertRedirect('/deals');

        $alpha->refresh();
        $this->assertSame(DealStage::Proposal, $alpha->stage);
        $this->assertNull($alpha->closed_at);
    }

    public function test_workspace_isolation_prevents_accessing_other_workspace_records(): void
    {
        $this->actingAs($this->user);

        $otherUser = User::factory()->create();
        $otherWorkspace = Workspace::create([
            'owner_id' => $otherUser->id,
            'name' => 'Other Workspace',
        ]);

        $foreignDeal = Deal::create([
            'workspace_id' => $otherWorkspace->id,
            'title' => 'Secret Deal',
            'value' => 9999,
            'stage' => DealStage::Lead,
        ]);

        $this->patch("/deals/{$foreignDeal->id}/move", [
            'stage' => DealStage::Won->value,
        ])->assertNotFound();
    }
}
