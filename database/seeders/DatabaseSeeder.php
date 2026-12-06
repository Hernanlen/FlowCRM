<?php

namespace Database\Seeders;

use App\Enums\DealStage;
use App\Models\Contact;
use App\Models\Deal;
use App\Models\User;
use App\Models\Workflow;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->firstOrCreate(
            ['email' => 'admin@flowcrm.local'],
            [
                'name' => 'FlowCRM Admin',
                'password' => Hash::make('password'),
            ]
        );

        $workspace = Workspace::query()->firstOrCreate(
            ['slug' => 'flowcrm-hq'],
            [
                'owner_id' => $user->id,
                'name' => 'FlowCRM HQ',
                'settings' => ['currency' => 'USD', 'timezone' => 'UTC'],
            ]
        );

        $workspace->members()->syncWithoutDetaching([
            $user->id => ['role' => 'owner'],
        ]);

        if ($user->current_workspace_id === null) {
            $user->forceFill(['current_workspace_id' => $workspace->id])->save();
        }

        $contacts = [
            [
                'first_name' => 'Elena',
                'last_name' => 'Rostova',
                'email' => 'elena@acme-cloud.io',
                'company' => 'Acme Cloud',
                'job_title' => 'VP of Engineering',
                'source' => 'manual',
                'tags' => ['enterprise', 'saas'],
            ],
            [
                'first_name' => 'Marcus',
                'last_name' => 'Vance',
                'email' => 'marcus@vancedata.com',
                'company' => 'Vance Data',
                'job_title' => 'Head of Operations',
                'source' => 'webhook',
                'tags' => ['inbound'],
            ],
        ];

        $savedContacts = [];
        foreach ($contacts as $contactData) {
            $savedContacts[] = Contact::query()->firstOrCreate(
                [
                    'workspace_id' => $workspace->id,
                    'email' => $contactData['email'],
                ],
                $contactData
            );
        }

        $deals = [
            ['title' => 'Acme Enterprise Annual Plan', 'value' => 24000, 'stage' => DealStage::Proposal, 'contact_id' => $savedContacts[0]->id],
            ['title' => 'Vance Data Automation Suite', 'value' => 8500, 'stage' => DealStage::Lead, 'contact_id' => $savedContacts[1]->id],
            ['title' => 'Northstar CRM Migration', 'value' => 12000, 'stage' => DealStage::Contacted, 'contact_id' => $savedContacts[0]->id],
            ['title' => 'Orbit Labs Pilot', 'value' => 5400, 'stage' => DealStage::Won, 'contact_id' => $savedContacts[1]->id],
        ];

        foreach ($deals as $index => $dealData) {
            Deal::query()->firstOrCreate(
                [
                    'workspace_id' => $workspace->id,
                    'title' => $dealData['title'],
                ],
                [
                    'contact_id' => $dealData['contact_id'],
                    'owner_id' => $user->id,
                    'value' => $dealData['value'],
                    'currency' => 'USD',
                    'stage' => $dealData['stage'],
                    'position' => $index,
                ]
            );
        }

        Workflow::query()->firstOrCreate(
            [
                'workspace_id' => $workspace->id,
                'name' => 'Inbound Lead Capture & Qualification',
            ],
            [
                'description' => 'Receives webhook leads, upserts CRM contact, checks deal amount > 1000, and posts alert.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'definition' => [
                    'nodes' => [
                        [
                            'id' => 'trigger_1',
                            'type' => 'webhook_trigger',
                            'position' => ['x' => 60, 'y' => 160],
                            'data' => ['label' => 'Webhook Trigger'],
                        ],
                        [
                            'id' => 'node_1',
                            'type' => 'create_contact',
                            'position' => ['x' => 340, 'y' => 160],
                            'data' => [
                                'label' => 'Upsert CRM Contact',
                                'config' => [
                                    'email' => '{{trigger.email}}',
                                    'first_name' => '{{trigger.first_name}}',
                                    'last_name' => '{{trigger.last_name}}',
                                    'company' => '{{trigger.company}}',
                                    'source' => 'webhook',
                                    'tags' => ['webhook-lead'],
                                ],
                            ],
                        ],
                        [
                            'id' => 'node_2',
                            'type' => 'condition',
                            'position' => ['x' => 640, 'y' => 160],
                            'data' => [
                                'label' => 'High-Value Lead?',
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
                            'position' => ['x' => 940, 'y' => 100],
                            'data' => [
                                'label' => 'Notify External Webhook',
                                'config' => [
                                    'method' => 'POST',
                                    'url' => 'https://httpbin.org/post',
                                    'headers' => ['Content-Type' => 'application/json'],
                                    'body' => [
                                        'event' => 'vip_lead_captured',
                                        'contact_id' => '{{steps.node_1.id}}',
                                        'email' => '{{steps.node_1.email}}',
                                        'amount' => '{{trigger.amount}}',
                                    ],
                                ],
                            ],
                        ],
                    ],
                    'edges' => [
                        ['id' => 'e-trigger-node1', 'source' => 'trigger_1', 'target' => 'node_1'],
                        ['id' => 'e-node1-node2', 'source' => 'node_1', 'target' => 'node_2'],
                        ['id' => 'e-node2-node3', 'source' => 'node_2', 'target' => 'node_3', 'sourceHandle' => 'true'],
                    ],
                ],
            ]
        );
    }
}
