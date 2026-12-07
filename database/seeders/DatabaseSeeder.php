<?php

namespace Database\Seeders;

use App\Enums\DealStage;
use App\Enums\WorkflowExecutionStatus;
use App\Models\Contact;
use App\Models\Credential;
use App\Models\Deal;
use App\Models\User;
use App\Models\Workflow;
use App\Models\WorkflowExecution;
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

        // 1. Workspace Principal: FlowCRM HQ
        $hq = Workspace::query()->firstOrCreate(
            ['slug' => 'flowcrm-hq'],
            [
                'owner_id' => $user->id,
                'name' => 'FlowCRM HQ (Ventas Globales)',
                'settings' => ['currency' => 'USD', 'timezone' => 'UTC'],
            ]
        );
        $hq->members()->syncWithoutDetaching([$user->id => ['role' => 'owner']]);

        // 2. Segundo Workspace / Pipeline: Expansión LATAM
        $latam = Workspace::query()->firstOrCreate(
            ['slug' => 'expansion-latam'],
            [
                'owner_id' => $user->id,
                'name' => 'Expansión LATAM (Pipeline Regional)',
                'settings' => ['currency' => 'USD', 'timezone' => 'America/Santiago'],
            ]
        );
        $latam->members()->syncWithoutDetaching([$user->id => ['role' => 'owner']]);

        // 3. Tercer Workspace / Pipeline: Canal Partners
        $partners = Workspace::query()->firstOrCreate(
            ['slug' => 'canal-partners'],
            [
                'owner_id' => $user->id,
                'name' => 'Canal Partners & Alianzas B2B',
                'settings' => ['currency' => 'USD', 'timezone' => 'America/Mexico_City'],
            ]
        );
        $partners->members()->syncWithoutDetaching([$user->id => ['role' => 'owner']]);

        if ($user->current_workspace_id === null) {
            $user->forceFill(['current_workspace_id' => $hq->id])->save();
        }

        $this->seedPrimaryWorkspace($hq, $user);
        $this->seedLatamWorkspace($latam, $user);
        $this->seedPartnersWorkspace($partners, $user);
    }

    private function seedPrimaryWorkspace(Workspace $workspace, User $user): void
    {
        $contactsData = [
            [
                'first_name' => 'Elena',
                'last_name' => 'Rostova',
                'email' => 'elena@acme-cloud.io',
                'phone' => '+34 612 340 901',
                'company' => 'Acme Cloud',
                'job_title' => 'VP de Ingeniería',
                'source' => 'manual',
                'tags' => ['enterprise', 'saas', 'vip'],
                'custom_fields' => ['plan' => 'Enterprise', 'equipo' => 45],
            ],
            [
                'first_name' => 'Marcus',
                'last_name' => 'Vance',
                'email' => 'marcus@vancedata.com',
                'phone' => '+1 415 890 2311',
                'company' => 'Vance Data',
                'job_title' => 'Director de Operaciones',
                'source' => 'webhook',
                'tags' => ['inbound', 'analitica'],
                'custom_fields' => ['plan' => 'Pro', 'origen_campana' => 'Webinar Q4'],
            ],
            [
                'first_name' => 'Sofía',
                'last_name' => 'Mendoza',
                'email' => 'sofia@nordicretail.es',
                'phone' => '+34 689 221 104',
                'company' => 'Nordic Retail',
                'job_title' => 'Directora Comercial',
                'source' => 'webhook',
                'tags' => ['ecommerce', 'vip'],
                'custom_fields' => ['pais' => 'España', 'sucursales' => 12],
            ],
            [
                'first_name' => 'Mateo',
                'last_name' => 'Salazar',
                'email' => 'mateo@fintechsur.io',
                'phone' => '+56 9 8412 5500',
                'company' => 'Fintech Sur',
                'job_title' => 'CTO',
                'source' => 'workflow',
                'tags' => ['fintech', 'webhook-lead'],
                'custom_fields' => ['integracion' => 'API REST'],
            ],
            [
                'first_name' => 'Valeria',
                'last_name' => 'Campos',
                'email' => 'valeria@studioverde.co',
                'phone' => '+57 310 442 8891',
                'company' => 'Studio Verde',
                'job_title' => 'Fundadora',
                'source' => 'manual',
                'tags' => ['agencia', 'diseno'],
                'custom_fields' => ['clientes_activos' => 18],
            ],
            [
                'first_name' => 'Diego',
                'last_name' => 'Navarro',
                'email' => 'diego@logistikpro.mx',
                'phone' => '+52 55 4109 7782',
                'company' => 'Logistik Pro',
                'job_title' => 'Gerente de Tecnología',
                'source' => 'import',
                'tags' => ['logistica', 'b2b'],
                'custom_fields' => ['flota' => 120],
            ],
            [
                'first_name' => 'Lucía',
                'last_name' => 'Fernández',
                'email' => 'lucia@saluddigital.org',
                'phone' => '+54 9 11 5520 3319',
                'company' => 'Salud Digital',
                'job_title' => 'Líder de Producto',
                'source' => 'webhook',
                'tags' => ['healthtech', 'saas'],
                'custom_fields' => ['usuarios' => 8500],
            ],
            [
                'first_name' => 'Andrés',
                'last_name' => 'Rivas',
                'email' => 'andres@kinetixai.dev',
                'phone' => '+1 305 712 4409',
                'company' => 'Kinetix AI',
                'job_title' => 'CEO',
                'source' => 'workflow',
                'tags' => ['ia', 'vip', 'enterprise'],
                'custom_fields' => ['ronda' => 'Series A'],
            ],
            [
                'first_name' => 'Camila',
                'last_name' => 'Herrera',
                'email' => 'camila@agrodata.cl',
                'phone' => '+56 9 7731 2098',
                'company' => 'AgroData Chile',
                'job_title' => 'Jefa de Ventas',
                'source' => 'manual',
                'tags' => ['agro', 'inbound'],
                'custom_fields' => ['region' => 'Valparaíso'],
            ],
            [
                'first_name' => 'Javier',
                'last_name' => 'Ortega',
                'email' => 'javier@aurapay.com',
                'phone' => '+34 655 980 123',
                'company' => 'AuraPay',
                'job_title' => 'VP de Alianzas',
                'source' => 'webhook',
                'tags' => ['fintech', 'partners'],
                'custom_fields' => ['volumen_mensual' => '2M USD'],
            ],
        ];

        $savedContacts = [];
        foreach ($contactsData as $data) {
            $savedContacts[] = Contact::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'email' => $data['email']],
                $data
            );
        }

        $dealsData = [
            [
                'title' => 'Acme Enterprise Plan Anual',
                'value' => 24000,
                'stage' => DealStage::Proposal,
                'contact_id' => $savedContacts[0]->id,
                'expected_close_date' => now()->addDays(2)->toDateString(),
            ],
            [
                'title' => 'Vance Data Suite Automatización',
                'value' => 8500,
                'stage' => DealStage::Lead,
                'contact_id' => $savedContacts[1]->id,
                'expected_close_date' => now()->addDays(9)->toDateString(),
            ],
            [
                'title' => 'Nordic Retail Omnicanal CRM',
                'value' => 16500,
                'stage' => DealStage::Proposal,
                'contact_id' => $savedContacts[2]->id,
                'expected_close_date' => now()->toDateString(),
            ],
            [
                'title' => 'Fintech Sur Integración Webhook',
                'value' => 14200,
                'stage' => DealStage::Contacted,
                'contact_id' => $savedContacts[3]->id,
                'expected_close_date' => now()->subDays(2)->toDateString(),
            ],
            [
                'title' => 'Studio Verde Licencias Equipo',
                'value' => 4800,
                'stage' => DealStage::Won,
                'contact_id' => $savedContacts[4]->id,
                'expected_close_date' => now()->subDays(5)->toDateString(),
                'closed_at' => now()->subDays(5),
            ],
            [
                'title' => 'Logistik Pro Flota Conectada',
                'value' => 19000,
                'stage' => DealStage::Contacted,
                'contact_id' => $savedContacts[5]->id,
                'expected_close_date' => now()->addDays(6)->toDateString(),
            ],
            [
                'title' => 'Salud Digital Portal Pacientes',
                'value' => 11200,
                'stage' => DealStage::Won,
                'contact_id' => $savedContacts[6]->id,
                'expected_close_date' => now()->subDays(12)->toDateString(),
                'closed_at' => now()->subDays(10),
            ],
            [
                'title' => 'Kinetix AI Despliegue Dedicado',
                'value' => 32000,
                'stage' => DealStage::Won,
                'contact_id' => $savedContacts[7]->id,
                'expected_close_date' => now()->subDays(3)->toDateString(),
                'closed_at' => now()->subDays(3),
            ],
            [
                'title' => 'AgroData Renovación Anual',
                'value' => 6200,
                'stage' => DealStage::Lead,
                'contact_id' => $savedContacts[8]->id,
                'expected_close_date' => now()->addDays(15)->toDateString(),
            ],
            [
                'title' => 'AuraPay Conector Pagos',
                'value' => 9500,
                'stage' => DealStage::Lost,
                'contact_id' => $savedContacts[9]->id,
                'expected_close_date' => now()->subDays(8)->toDateString(),
                'closed_at' => now()->subDays(7),
            ],
            [
                'title' => 'Northstar Migración CRM',
                'value' => 12000,
                'stage' => DealStage::Lost,
                'contact_id' => $savedContacts[0]->id,
                'expected_close_date' => now()->subDays(14)->toDateString(),
                'closed_at' => now()->subDays(14),
            ],
        ];

        foreach ($dealsData as $index => $dealData) {
            Deal::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'title' => $dealData['title']],
                [
                    'contact_id' => $dealData['contact_id'],
                    'owner_id' => $user->id,
                    'value' => $dealData['value'],
                    'currency' => 'USD',
                    'stage' => $dealData['stage'],
                    'position' => $index,
                    'expected_close_date' => $dealData['expected_close_date'],
                    'closed_at' => $dealData['closed_at'] ?? null,
                ]
            );
        }

        // Credenciales cifradas AES-256 de ejemplo
        $credentialsData = [
            [
                'name' => 'Slack Ventas Bearer',
                'type' => 'bearer_token',
                'data' => ['token' => 'xoxb-demo-slack-ventas-token'],
                'metadata' => ['servicio' => 'Slack'],
            ],
            [
                'name' => 'CRM Sync API Key',
                'type' => 'api_key',
                'data' => ['header' => 'X-API-Key', 'key' => 'fcrm_live_demo_99182'],
                'metadata' => ['servicio' => 'CRM Externo'],
            ],
            [
                'name' => 'ERP Facturación Auth',
                'type' => 'basic_auth',
                'data' => ['username' => 'facturacion_bot', 'password' => 'demo-erp-secret'],
                'metadata' => ['servicio' => 'ERP'],
            ],
            [
                'name' => 'Discord Alertas Comerciales',
                'type' => 'bearer_token',
                'data' => ['token' => 'discord-demo-webhook-secret'],
                'metadata' => ['servicio' => 'Discord'],
            ],
        ];

        $savedCredentials = [];
        foreach ($credentialsData as $cred) {
            $savedCredentials[] = Credential::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'name' => $cred['name']],
                [
                    'type' => $cred['type'],
                    'data' => $cred['data'],
                    'metadata' => $cred['metadata'],
                    'last_used_at' => now()->subHours(4),
                ]
            );
        }

        // 5 Workflows visuales para la sesión demo
        $wf1 = Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Captura de Leads Inbound y Calificación'],
            [
                'description' => 'Recibe leads por webhook, registra el contacto CRM, evalúa monto > 1000 y envía alerta comercial.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'last_executed_at' => now()->subMinutes(18),
                'definition' => [
                    'nodes' => [
                        [
                            'id' => 'trigger_1',
                            'type' => 'webhook_trigger',
                            'position' => ['x' => 60, 'y' => 160],
                            'data' => ['label' => 'Disparador Webhook'],
                        ],
                        [
                            'id' => 'node_1',
                            'type' => 'create_contact',
                            'position' => ['x' => 340, 'y' => 160],
                            'data' => [
                                'label' => 'Crear/Actualizar Contacto',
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
                                'label' => '¿Lead de Alto Valor?',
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
                                'label' => 'Notificar a Slack Ventas',
                                'config' => [
                                    'method' => 'POST',
                                    'url' => 'https://httpbin.org/post',
                                    'credential_id' => $savedCredentials[0]->id,
                                    'headers' => ['Content-Type' => 'application/json'],
                                    'body' => [
                                        'evento' => 'lead_vip_capturado',
                                        'contact_id' => '{{steps.node_1.id}}',
                                        'email' => '{{steps.node_1.email}}',
                                        'monto' => '{{trigger.amount}}',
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

        $wf2 = Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Creación Automática de Deal en Kanban'],
            [
                'description' => 'Crea contacto desde formulario web y abre automáticamente una tarjeta en etapa Propuesta.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'last_executed_at' => now()->subHours(2),
                'definition' => [
                    'nodes' => [
                        [
                            'id' => 'trigger_1',
                            'type' => 'webhook_trigger',
                            'position' => ['x' => 60, 'y' => 140],
                            'data' => ['label' => 'Formulario Web'],
                        ],
                        [
                            'id' => 'node_1',
                            'type' => 'create_contact',
                            'position' => ['x' => 350, 'y' => 140],
                            'data' => [
                                'label' => 'Registrar Solicitante',
                                'config' => [
                                    'email' => '{{trigger.email}}',
                                    'first_name' => '{{trigger.first_name}}',
                                    'company' => '{{trigger.company}}',
                                    'source' => 'webhook',
                                ],
                            ],
                        ],
                        [
                            'id' => 'node_2',
                            'type' => 'create_deal',
                            'position' => ['x' => 650, 'y' => 140],
                            'data' => [
                                'label' => 'Abrir Tarjeta Kanban',
                                'config' => [
                                    'title' => '{{trigger.company}} — Propuesta Web',
                                    'value' => '{{trigger.amount}}',
                                    'currency' => 'USD',
                                    'stage' => 'proposal',
                                    'contact_id' => '{{steps.node_1.id}}',
                                ],
                            ],
                        ],
                    ],
                    'edges' => [
                        ['id' => 'e-1', 'source' => 'trigger_1', 'target' => 'node_1'],
                        ['id' => 'e-2', 'source' => 'node_1', 'target' => 'node_2'],
                    ],
                ],
            ]
        );

        $wf3 = Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Onboarding Automático de Clientes VIP'],
            [
                'description' => 'Cuando un negocio supera $5,000 USD dispara aprovisionamiento en el portal de bienvenida.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'last_executed_at' => now()->subHours(6),
                'definition' => [
                    'nodes' => [
                        [
                            'id' => 'trigger_1',
                            'type' => 'webhook_trigger',
                            'position' => ['x' => 60, 'y' => 150],
                            'data' => ['label' => 'Evento Cierre VIP'],
                        ],
                        [
                            'id' => 'node_1',
                            'type' => 'condition',
                            'position' => ['x' => 360, 'y' => 150],
                            'data' => [
                                'label' => '¿Monto >= 5000?',
                                'config' => [
                                    'left' => '{{trigger.amount}}',
                                    'operator' => 'greater_than_or_equal',
                                    'right' => 5000,
                                ],
                            ],
                        ],
                        [
                            'id' => 'node_2',
                            'type' => 'http_request',
                            'position' => ['x' => 680, 'y' => 120],
                            'data' => [
                                'label' => 'Crear Espacio VIP (API)',
                                'config' => [
                                    'method' => 'POST',
                                    'url' => 'https://httpbin.org/post',
                                    'credential_id' => $savedCredentials[1]->id,
                                    'headers' => ['Content-Type' => 'application/json'],
                                    'body' => [
                                        'empresa' => '{{trigger.company}}',
                                        'email' => '{{trigger.email}}',
                                    ],
                                ],
                            ],
                        ],
                    ],
                    'edges' => [
                        ['id' => 'e-1', 'source' => 'trigger_1', 'target' => 'node_1'],
                        ['id' => 'e-2', 'source' => 'node_1', 'target' => 'node_2', 'sourceHandle' => 'true'],
                    ],
                ],
            ]
        );

        Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Reactivación de Oportunidades Estancadas'],
            [
                'description' => 'Flujo en pausa para seguimiento automático de propuestas sin actividad tras 14 días.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => false,
                'trigger_type' => 'webhook',
                'definition' => [
                    'nodes' => [
                        [
                            'id' => 'trigger_1',
                            'type' => 'webhook_trigger',
                            'position' => ['x' => 80, 'y' => 150],
                            'data' => ['label' => 'Webhook Seguimiento'],
                        ],
                        [
                            'id' => 'node_1',
                            'type' => 'http_request',
                            'position' => ['x' => 400, 'y' => 150],
                            'data' => [
                                'label' => 'Enviar Recordatorio Discord',
                                'config' => [
                                    'method' => 'POST',
                                    'url' => 'https://httpbin.org/post',
                                    'credential_id' => $savedCredentials[3]->id,
                                ],
                            ],
                        ],
                    ],
                    'edges' => [
                        ['id' => 'e-1', 'source' => 'trigger_1', 'target' => 'node_1'],
                    ],
                ],
            ]
        );

        Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Sincronización ERP y Facturación'],
            [
                'description' => 'Envía facturas y datos fiscales al ERP corporativo utilizando credenciales Basic Auth cifradas.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'last_executed_at' => now()->subDay(),
                'definition' => [
                    'nodes' => [
                        [
                            'id' => 'trigger_1',
                            'type' => 'webhook_trigger',
                            'position' => ['x' => 80, 'y' => 150],
                            'data' => ['label' => 'Deal Ganado -> ERP'],
                        ],
                        [
                            'id' => 'node_1',
                            'type' => 'http_request',
                            'position' => ['x' => 400, 'y' => 150],
                            'data' => [
                                'label' => 'Registrar Orden ERP',
                                'config' => [
                                    'method' => 'POST',
                                    'url' => 'https://httpbin.org/post',
                                    'credential_id' => $savedCredentials[2]->id,
                                ],
                            ],
                        ],
                    ],
                    'edges' => [
                        ['id' => 'e-1', 'source' => 'trigger_1', 'target' => 'node_1'],
                    ],
                ],
            ]
        );

        // Ejecuciones recientes con logs detallados (si aún no existen)
        if (WorkflowExecution::query()->where('workspace_id', $workspace->id)->count() === 0) {
            $sampleLogs = [
                [
                    'node_id' => 'trigger_1',
                    'node_type' => 'webhook_trigger',
                    'label' => 'Disparador Webhook',
                    'status' => 'success',
                    'started_at' => now()->subMinutes(20)->toIso8601String(),
                    'finished_at' => now()->subMinutes(20)->toIso8601String(),
                    'duration_ms' => 4,
                    'output' => ['email' => 'sofia@nordicretail.es', 'amount' => 16500],
                    'error' => null,
                ],
                [
                    'node_id' => 'node_1',
                    'node_type' => 'create_contact',
                    'label' => 'Crear/Actualizar Contacto',
                    'status' => 'success',
                    'started_at' => now()->subMinutes(20)->toIso8601String(),
                    'finished_at' => now()->subMinutes(20)->toIso8601String(),
                    'duration_ms' => 38,
                    'output' => ['id' => $savedContacts[2]->id, 'email' => 'sofia@nordicretail.es'],
                    'error' => null,
                ],
                [
                    'node_id' => 'node_2',
                    'node_type' => 'condition',
                    'label' => '¿Lead de Alto Valor?',
                    'status' => 'success',
                    'started_at' => now()->subMinutes(20)->toIso8601String(),
                    'finished_at' => now()->subMinutes(20)->toIso8601String(),
                    'duration_ms' => 3,
                    'output' => ['matched' => true, 'branch' => 'true'],
                    'error' => null,
                ],
            ];

            WorkflowExecution::create([
                'workflow_id' => $wf1->id,
                'workspace_id' => $workspace->id,
                'status' => WorkflowExecutionStatus::Completed,
                'trigger_type' => 'webhook',
                'trigger_payload' => ['email' => 'sofia@nordicretail.es', 'amount' => 16500],
                'step_logs' => $sampleLogs,
                'duration_ms' => 184,
                'started_at' => now()->subMinutes(20),
                'finished_at' => now()->subMinutes(20),
            ]);

            WorkflowExecution::create([
                'workflow_id' => $wf2->id,
                'workspace_id' => $workspace->id,
                'status' => WorkflowExecutionStatus::Completed,
                'trigger_type' => 'webhook',
                'trigger_payload' => ['email' => 'mateo@fintechsur.io', 'company' => 'Fintech Sur', 'amount' => 14200],
                'step_logs' => array_slice($sampleLogs, 0, 2),
                'duration_ms' => 96,
                'started_at' => now()->subHours(2),
                'finished_at' => now()->subHours(2),
            ]);

            WorkflowExecution::create([
                'workflow_id' => $wf3->id,
                'workspace_id' => $workspace->id,
                'status' => WorkflowExecutionStatus::Failed,
                'trigger_type' => 'manual',
                'trigger_payload' => ['company' => 'AuraPay', 'amount' => 9500],
                'step_logs' => [
                    [
                        'node_id' => 'node_2',
                        'node_type' => 'http_request',
                        'label' => 'Crear Espacio VIP (API)',
                        'status' => 'failed',
                        'started_at' => now()->subHours(5)->toIso8601String(),
                        'finished_at' => now()->subHours(5)->toIso8601String(),
                        'duration_ms' => 412,
                        'output' => [],
                        'error' => 'Timeout de ejemplo (HTTP 504 simulado)',
                    ],
                ],
                'error_message' => 'El servicio externo tardó demasiado en responder (504).',
                'duration_ms' => 428,
                'started_at' => now()->subHours(5),
                'finished_at' => now()->subHours(5),
            ]);

            WorkflowExecution::create([
                'workflow_id' => $wf1->id,
                'workspace_id' => $workspace->id,
                'status' => WorkflowExecutionStatus::Completed,
                'trigger_type' => 'webhook',
                'trigger_payload' => ['email' => 'andres@kinetixai.dev', 'amount' => 32000],
                'step_logs' => $sampleLogs,
                'duration_ms' => 152,
                'started_at' => now()->subHours(9),
                'finished_at' => now()->subHours(9),
            ]);
        }
    }

    private function seedLatamWorkspace(Workspace $workspace, User $user): void
    {
        $contacts = [
            ['first_name' => 'Mariana', 'last_name' => 'Gómez', 'email' => 'mariana@andescloud.pe', 'company' => 'Andes Cloud', 'job_title' => 'Directora TI', 'source' => 'webhook', 'tags' => ['peru', 'enterprise']],
            ['first_name' => 'Tomás', 'last_name' => 'Berríos', 'email' => 'tomas@cafetech.co', 'company' => 'CafeTech Colombia', 'job_title' => 'CEO', 'source' => 'manual', 'tags' => ['colombia', 'vip']],
            ['first_name' => 'Paula', 'last_name' => 'Ibarra', 'email' => 'paula@surpagos.cl', 'company' => 'SurPagos', 'job_title' => 'Head de Ventas', 'source' => 'workflow', 'tags' => ['fintech', 'chile']],
            ['first_name' => 'Ricardo', 'last_name' => 'Núñez', 'email' => 'ricardo@nortelog.mx', 'company' => 'NorteLog', 'job_title' => 'VP Compras', 'source' => 'webhook', 'tags' => ['mexico', 'logistica']],
        ];

        $saved = [];
        foreach ($contacts as $c) {
            $saved[] = Contact::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'email' => $c['email']],
                $c
            );
        }

        $deals = [
            ['title' => 'Andes Cloud Despliegue Regional', 'value' => 18000, 'stage' => DealStage::Proposal, 'contact_id' => $saved[0]->id, 'expected_close_date' => now()->addDays(4)->toDateString()],
            ['title' => 'CafeTech CRM Multi-Tienda', 'value' => 9200, 'stage' => DealStage::Won, 'contact_id' => $saved[1]->id, 'expected_close_date' => now()->subDays(2)->toDateString(), 'closed_at' => now()->subDays(2)],
            ['title' => 'SurPagos Flujos KYC', 'value' => 13500, 'stage' => DealStage::Contacted, 'contact_id' => $saved[2]->id, 'expected_close_date' => now()->addDays(8)->toDateString()],
            ['title' => 'NorteLog Integración ERP', 'value' => 7400, 'stage' => DealStage::Lead, 'contact_id' => $saved[3]->id, 'expected_close_date' => now()->addDays(14)->toDateString()],
        ];

        foreach ($deals as $i => $d) {
            Deal::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'title' => $d['title']],
                [
                    'contact_id' => $d['contact_id'],
                    'owner_id' => $user->id,
                    'value' => $d['value'],
                    'currency' => 'USD',
                    'stage' => $d['stage'],
                    'position' => $i,
                    'expected_close_date' => $d['expected_close_date'],
                    'closed_at' => $d['closed_at'] ?? null,
                ]
            );
        }

        Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Enrutador de Leads LATAM por País'],
            [
                'description' => 'Crea contacto regional y registra oportunidad en el pipeline LATAM.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'definition' => [
                    'nodes' => [
                        ['id' => 'trigger_1', 'type' => 'webhook_trigger', 'position' => ['x' => 80, 'y' => 150], 'data' => ['label' => 'Webhook LATAM']],
                        ['id' => 'node_1', 'type' => 'create_contact', 'position' => ['x' => 380, 'y' => 150], 'data' => ['label' => 'Guardar Lead Regional', 'config' => ['email' => '{{trigger.email}}', 'first_name' => '{{trigger.first_name}}', 'source' => 'webhook']]],
                    ],
                    'edges' => [
                        ['id' => 'e-1', 'source' => 'trigger_1', 'target' => 'node_1'],
                    ],
                ],
            ]
        );
    }

    private function seedPartnersWorkspace(Workspace $workspace, User $user): void
    {
        $contacts = [
            ['first_name' => 'Sebastián', 'last_name' => 'Paz', 'email' => 'spaz@alianzab2b.com', 'company' => 'Alianza B2B', 'job_title' => 'Partner Manager', 'source' => 'manual', 'tags' => ['partner', 'canal']],
            ['first_name' => 'Gabriela', 'last_name' => 'Lagos', 'email' => 'gabi@cloudresellers.io', 'company' => 'Cloud Resellers', 'job_title' => 'Directora Canal', 'source' => 'webhook', 'tags' => ['reseller', 'vip']],
        ];

        $saved = [];
        foreach ($contacts as $c) {
            $saved[] = Contact::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'email' => $c['email']],
                $c
            );
        }

        $deals = [
            ['title' => 'Acuerdo Reseller Q1 — Alianza B2B', 'value' => 28000, 'stage' => DealStage::Proposal, 'contact_id' => $saved[0]->id, 'expected_close_date' => now()->addDays(5)->toDateString()],
            ['title' => 'Paquete Mayorista Cloud Resellers', 'value' => 15000, 'stage' => DealStage::Won, 'contact_id' => $saved[1]->id, 'expected_close_date' => now()->subDays(4)->toDateString(), 'closed_at' => now()->subDays(4)],
        ];

        foreach ($deals as $i => $d) {
            Deal::query()->firstOrCreate(
                ['workspace_id' => $workspace->id, 'title' => $d['title']],
                [
                    'contact_id' => $d['contact_id'],
                    'owner_id' => $user->id,
                    'value' => $d['value'],
                    'currency' => 'USD',
                    'stage' => $d['stage'],
                    'position' => $i,
                    'expected_close_date' => $d['expected_close_date'],
                    'closed_at' => $d['closed_at'] ?? null,
                ]
            );
        }

        Workflow::query()->firstOrCreate(
            ['workspace_id' => $workspace->id, 'name' => 'Registro Automático de Partners'],
            [
                'description' => 'Da de alta socios comerciales entrantes y crea su oportunidad de canal.',
                'webhook_token' => (string) Str::uuid(),
                'is_active' => true,
                'trigger_type' => 'webhook',
                'definition' => [
                    'nodes' => [
                        ['id' => 'trigger_1', 'type' => 'webhook_trigger', 'position' => ['x' => 80, 'y' => 150], 'data' => ['label' => 'Webhook Partners']],
                        ['id' => 'node_1', 'type' => 'create_deal', 'position' => ['x' => 380, 'y' => 150], 'data' => ['label' => 'Deal de Canal', 'config' => ['title' => '{{trigger.company}} Partner', 'value' => 10000, 'stage' => 'lead']]],
                    ],
                    'edges' => [
                        ['id' => 'e-1', 'source' => 'trigger_1', 'target' => 'node_1'],
                    ],
                ],
            ]
        );
    }
}
