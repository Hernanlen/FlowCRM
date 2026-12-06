import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { Background, Controls, Edge, Node, ReactFlow } from '@xyflow/react';
import {
    Activity,
    ArrowUpRight,
    BookOpen,
    Check,
    Copy,
    DollarSign,
    GitBranch,
    Globe,
    Kanban,
    KeyRound,
    Server,
    Trophy,
    Users,
    Webhook,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import {
    ContactSummary,
    DealStageValue,
    SharedPageProps,
    Workflow,
    WorkflowExecution,
} from '@/types';

interface RecentContactItem {
    id: number;
    first_name: string;
    last_name: string | null;
    email: string | null;
    company: string | null;
    source: string;
    created_at: string;
}

interface TopDealItem {
    id: number;
    contact_id: number | null;
    title: string;
    value: string;
    currency: string;
    stage: DealStageValue;
    expected_close_date: string | null;
    contact?: ContactSummary | null;
}

interface DashboardProps {
    stats: {
        contactsCount: number;
        dealsCount: number;
        pipelineValue: number;
        wonValue: number;
        activeWorkflowsCount: number;
        workflowsCount: number;
        executionsCount: number;
        credentialsCount: number;
    };
    dealsByStage: Record<DealStageValue, number>;
    stageValues: Record<DealStageValue, number>;
    recentContacts: RecentContactItem[];
    topDeals: TopDealItem[];
    sampleWorkflow: Workflow | null;
    recentExecutions: WorkflowExecution[];
}

const STAGE_ACCENTS: Record<DealStageValue, string> = {
    lead: 'border-t-cobalt-500 text-cobalt-700',
    contacted: 'border-t-terracotta-400 text-terracotta-700',
    proposal: 'border-t-ochre-500 text-ochre-700',
    won: 'border-t-sage-500 text-sage-700',
    lost: 'border-t-rose-500 text-rose-700',
};

export default function Dashboard({
    stats,
    dealsByStage,
    stageValues,
    recentContacts,
    topDeals,
    sampleWorkflow,
    recentExecutions,
}: DashboardProps) {
    const { dealStages, auth, appDomain } = usePage<SharedPageProps>().props;
    const [copiedCurl, setCopiedCurl] = useState(false);

    const totalDealsInStages = Object.values(dealsByStage).reduce(
        (sum, count) => sum + count,
        0
    );

    const flowNodes: Node[] = (sampleWorkflow?.definition?.nodes ?? []).map((node) => ({
        id: node.id,
        position: node.position,
        data: { label: `${node.data.label} (${node.type})` },
        style: {
            background: '#FFFFFF',
            color: '#1F1B16',
            border: '1px solid #D4C7B4',
            borderRadius: '0.85rem',
            padding: '10px 14px',
            fontSize: '12px',
            boxShadow: '0 6px 16px -6px rgba(31, 27, 22, 0.14)',
        },
    }));

    const flowEdges: Edge[] = (sampleWorkflow?.definition?.edges ?? []).map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle ?? undefined,
        label: edge.sourceHandle ?? undefined,
        animated: true,
        style: {
            stroke:
                edge.sourceHandle === 'true'
                    ? '#4F795B'
                    : edge.sourceHandle === 'false'
                      ? '#E11D48'
                      : '#C85A32',
            strokeWidth: 2,
        },
    }));

    const webhookEndpoint = sampleWorkflow
        ? `https://${appDomain}/api/webhooks/${sampleWorkflow.webhook_token}`
        : `https://${appDomain}/api/webhooks/<webhook_token>`;

    const curlExample = `curl -X POST ${webhookEndpoint} \\
  -H "Content-Type: application/json" \\
  -d '{"email":"vip@acme.io","first_name":"Elena","amount":3200}'`;

    const handleCopyCurl = async () => {
        await navigator.clipboard.writeText(curlExample);
        setCopiedCurl(true);
        setTimeout(() => setCopiedCurl(false), 1800);
    };

    return (
        <AppLayout
            title="Platform Overview"
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href="/deals"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-terrazzo-300 bg-white hover:bg-terrazzo-100 px-3 py-1.5 text-xs font-medium text-terrazzo-800 transition-colors"
                    >
                        <Kanban className="h-3.5 w-3.5 text-terracotta-500" />
                        Kanban
                    </Link>
                    <Link
                        href="/workflows"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-all"
                    >
                        <GitBranch className="h-3.5 w-3.5" />
                        Workflow Studio
                    </Link>
                </div>
            }
        >
            <Head title="Dashboard — FlowCRM" />

            <div className="space-y-6">
                <section className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta-600">
                                {auth.currentWorkspace?.name ?? 'FlowCRM Workspace'}
                            </span>
                            <span className="text-terrazzo-300">·</span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-cobalt-700 bg-cobalt-50 border border-cobalt-200 px-2 py-0.5 rounded-full">
                                <Globe className="h-3 w-3 text-cobalt-600" />
                                https://{appDomain}
                            </span>
                        </div>
                        <h2 className="text-xl font-semibold text-terrazzo-900">
                            Revenue Pipeline & Automation Command Center
                        </h2>
                        <p className="text-xs text-terrazzo-600 max-w-2xl">
                            Administra tus contactos, mueve tratos en el embudo Kanban y automatiza flujos con webhooks sobre PostgreSQL JSONB y colas Redis.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                        <Link
                            href="/contacts"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-terrazzo-300 bg-terrazzo-50 hover:bg-terrazzo-100 px-3.5 py-2 text-xs font-medium text-terrazzo-800 transition-colors"
                        >
                            Contacts
                            <ArrowUpRight className="h-3.5 w-3.5 text-terracotta-500" />
                        </Link>
                        <Link
                            href="/credentials"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-sage-50 hover:bg-sage-100 px-3.5 py-2 text-xs font-medium text-sage-700 transition-colors"
                        >
                            <KeyRound className="h-3.5 w-3.5 text-sage-600" />
                            Vault ({stats.credentialsCount})
                        </Link>
                    </div>
                </section>

                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        label="Contacts"
                        value={stats.contactsCount.toString()}
                        subtitle="Workspace directory"
                        accent="bg-cobalt-50 border-cobalt-200"
                        icon={<Users className="h-5 w-5 text-cobalt-600" />}
                    />
                    <StatCard
                        label="Pipeline Value"
                        value={`$${stats.pipelineValue.toLocaleString()}`}
                        subtitle={`${stats.dealsCount} total deals`}
                        valueClass="text-ochre-700"
                        accent="bg-ochre-50 border-ochre-200"
                        icon={<DollarSign className="h-5 w-5 text-ochre-600" />}
                    />
                    <StatCard
                        label="Won Revenue"
                        value={`$${stats.wonValue.toLocaleString()}`}
                        subtitle="Closed won deals"
                        valueClass="text-sage-700"
                        accent="bg-sage-50 border-sage-200"
                        icon={<Trophy className="h-5 w-5 text-sage-600" />}
                    />
                    <StatCard
                        label="Automation Runs"
                        value={stats.executionsCount.toString()}
                        subtitle={`${stats.activeWorkflowsCount}/${stats.workflowsCount} active flows`}
                        accent="bg-terracotta-50 border-terracotta-200"
                        icon={<Activity className="h-5 w-5 text-terracotta-600" />}
                    />
                </section>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                    <div className="xl:col-span-2 space-y-6">
                        <section className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-semibold text-terrazzo-900">
                                    CRM Pipeline Distribution
                                </h2>
                                <Link
                                    href="/deals"
                                    className="text-xs text-terracotta-600 hover:text-terracotta-700 font-medium inline-flex items-center gap-1"
                                >
                                    Open Kanban Board
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                {dealStages.map((stage) => {
                                    const count = dealsByStage[stage.value] ?? 0;
                                    const value = stageValues[stage.value] ?? 0;
                                    const pct =
                                        totalDealsInStages > 0
                                            ? Math.round((count / totalDealsInStages) * 100)
                                            : 0;
                                    return (
                                        <div
                                            key={stage.value}
                                            className={`rounded-xl border border-terrazzo-200 border-t-4 ${STAGE_ACCENTS[stage.value]} bg-terrazzo-50/70 p-4 space-y-2`}
                                        >
                                            <div className="flex items-center justify-between text-xs uppercase tracking-wider font-medium">
                                                <span>{stage.label}</span>
                                                <span className="text-[11px] text-terrazzo-500">
                                                    {pct}%
                                                </span>
                                            </div>
                                            <div className="text-2xl font-bold text-terrazzo-900">
                                                {count}
                                            </div>
                                            <div className="text-[11px] font-medium text-terrazzo-700">
                                                ${value.toLocaleString()}
                                            </div>
                                            <div className="h-1.5 rounded-full bg-terrazzo-200 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-terracotta-500"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4 gap-3">
                                <div className="min-w-0">
                                    <h2 className="text-sm font-semibold text-terrazzo-900 truncate">
                                        {sampleWorkflow?.name ?? 'Workflow Graph Preview'}
                                    </h2>
                                    {sampleWorkflow && (
                                        <p className="text-xs text-terrazzo-600 mt-1 flex items-center gap-1.5 truncate">
                                            <Webhook className="h-3.5 w-3.5 text-terracotta-500 shrink-0" />
                                            <span className="font-mono truncate">
                                                {webhookEndpoint}
                                            </span>
                                        </p>
                                    )}
                                </div>
                                {sampleWorkflow && (
                                    <Link
                                        href={`/workflows/${sampleWorkflow.id}/edit`}
                                        className="shrink-0 rounded-xl border border-terrazzo-300 bg-terrazzo-50 hover:bg-terrazzo-100 px-3 py-1.5 text-xs font-medium text-terrazzo-800"
                                    >
                                        Edit Flow
                                    </Link>
                                )}
                            </div>

                            <div className="h-72 rounded-xl border border-terrazzo-200 bg-terrazzo-50 overflow-hidden">
                                <ReactFlow
                                    nodes={flowNodes}
                                    edges={flowEdges}
                                    fitView
                                    nodesDraggable={false}
                                    nodesConnectable={false}
                                    elementsSelectable={false}
                                >
                                    <Background color="#D4C7B4" gap={20} />
                                    <Controls showInteractive={false} />
                                </ReactFlow>
                            </div>
                        </section>

                        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-sm font-semibold text-terrazzo-900">
                                        Top Active Deals
                                    </h2>
                                    <Link
                                        href="/deals"
                                        className="text-xs text-terracotta-600 hover:text-terracotta-700 font-medium"
                                    >
                                        View all
                                    </Link>
                                </div>
                                {topDeals.length === 0 ? (
                                    <p className="text-xs text-terrazzo-500">
                                        No deals created yet.
                                    </p>
                                ) : (
                                    <ul className="space-y-2.5">
                                        {topDeals.map((deal) => (
                                            <li
                                                key={deal.id}
                                                className="rounded-xl border border-terrazzo-200 bg-terrazzo-50/70 p-3 flex items-center justify-between gap-3 text-xs"
                                            >
                                                <div className="min-w-0">
                                                    <div className="font-medium text-terrazzo-900 truncate">
                                                        {deal.title}
                                                    </div>
                                                    <div className="text-terrazzo-600 mt-0.5 truncate">
                                                        {deal.contact?.company ??
                                                            deal.contact?.first_name ??
                                                            'Unassigned'}{' '}
                                                        ·{' '}
                                                        <span className="capitalize">
                                                            {deal.stage}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-terracotta-700 shrink-0">
                                                    {deal.currency}{' '}
                                                    {Number(deal.value).toLocaleString()}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-sm font-semibold text-terrazzo-900">
                                        Recent Contacts
                                    </h2>
                                    <Link
                                        href="/contacts"
                                        className="text-xs text-terracotta-600 hover:text-terracotta-700 font-medium"
                                    >
                                        View all
                                    </Link>
                                </div>
                                {recentContacts.length === 0 ? (
                                    <p className="text-xs text-terrazzo-500">
                                        No contacts registered yet.
                                    </p>
                                ) : (
                                    <ul className="space-y-2.5">
                                        {recentContacts.map((contact) => (
                                            <li
                                                key={contact.id}
                                                className="rounded-xl border border-terrazzo-200 bg-terrazzo-50/70 p-3 flex items-center justify-between gap-3 text-xs"
                                            >
                                                <div className="min-w-0">
                                                    <div className="font-medium text-terrazzo-900 truncate">
                                                        {`${contact.first_name} ${contact.last_name ?? ''}`.trim()}
                                                    </div>
                                                    <div className="text-terrazzo-600 mt-0.5 truncate">
                                                        {contact.email ?? contact.company ?? 'No email'}
                                                    </div>
                                                </div>
                                                <span className="px-2 py-0.5 rounded-md bg-white text-terrazzo-700 border border-terrazzo-200 capitalize shrink-0">
                                                    {contact.source}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-2xl border border-terrazzo-200 bg-terrazzo-100/80 p-6 space-y-4 shadow-sm">
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-terracotta-600" />
                                <h2 className="text-sm font-semibold text-terrazzo-900">
                                    Indicaciones de Uso
                                </h2>
                            </div>

                            <ol className="space-y-3 text-xs text-terrazzo-700">
                                <li className="rounded-xl border border-terrazzo-200 bg-white p-3">
                                    <div className="font-semibold text-terracotta-700">
                                        1. Organiza tus Contactos
                                    </div>
                                    <p className="text-terrazzo-600 mt-1 leading-relaxed">
                                        Crea leads manualmente o vía webhook en{' '}
                                        <Link href="/contacts" className="text-cobalt-600 underline font-medium">
                                            Contacts
                                        </Link>{' '}
                                        con etiquetas y campos JSONB personalizados.
                                    </p>
                                </li>
                                <li className="rounded-xl border border-terrazzo-200 bg-white p-3">
                                    <div className="font-semibold text-terracotta-700">
                                        2. Mueve Tratos en el Kanban
                                    </div>
                                    <p className="text-terrazzo-600 mt-1 leading-relaxed">
                                        Arrastra tarjetas entre{' '}
                                        <span className="font-medium text-terrazzo-900">Lead → Contacted → Proposal → Won/Lost</span>{' '}
                                        en{' '}
                                        <Link href="/deals" className="text-cobalt-600 underline font-medium">
                                            Deals Pipeline
                                        </Link>
                                        .
                                    </p>
                                </li>
                                <li className="rounded-xl border border-terrazzo-200 bg-white p-3">
                                    <div className="font-semibold text-terracotta-700">
                                        3. Conecta Nodos y Variables
                                    </div>
                                    <p className="text-terrazzo-600 mt-1 leading-relaxed">
                                        Usa{' '}
                                        <code className="text-terracotta-700">{'{{trigger.email}}'}</code>{' '}
                                        y{' '}
                                        <code className="text-terracotta-700">{'{{steps.node_1.id}}'}</code>{' '}
                                        dentro de{' '}
                                        <Link href="/workflows" className="text-cobalt-600 underline font-medium">
                                            Workflows
                                        </Link>
                                        .
                                    </p>
                                </li>
                                <li className="rounded-xl border border-terrazzo-200 bg-white p-3 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-terracotta-700">
                                            4. Dispara tu Webhook
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleCopyCurl}
                                            className="inline-flex items-center gap-1 text-[11px] text-terrazzo-700 hover:text-terrazzo-900"
                                        >
                                            {copiedCurl ? (
                                                <>
                                                    <Check className="h-3 w-3 text-sage-600" />
                                                    Copiado
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="h-3 w-3" />
                                                    Copiar curl
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <pre className="rounded-lg bg-terrazzo-900 border border-terrazzo-800 p-2 text-[10px] font-mono text-terrazzo-100 overflow-x-auto">
                                        {curlExample}
                                    </pre>
                                </li>
                            </ol>
                        </section>

                        <section className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 space-y-3 shadow-sm">
                            <div className="flex items-center gap-2">
                                <Server className="h-4 w-4 text-cobalt-600" />
                                <h2 className="text-sm font-semibold text-terrazzo-900">
                                    Dominio y Arquitectura Cloud
                                </h2>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="flex items-center justify-between rounded-xl border border-terrazzo-200 bg-terrazzo-50 px-3 py-2">
                                    <span className="text-terrazzo-600">Dominio propio</span>
                                    <span className="font-mono text-terracotta-700 font-semibold">
                                        {appDomain}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-terrazzo-200 bg-terrazzo-50 px-3 py-2">
                                    <span className="text-terrazzo-600">Base de Datos</span>
                                    <span className="text-sage-700 font-medium">PostgreSQL 16 (JSONB)</span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-terrazzo-200 bg-terrazzo-50 px-3 py-2">
                                    <span className="text-terrazzo-600">Cola Asíncrona</span>
                                    <span className="text-sage-700 font-medium">Redis Queue Worker</span>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 shadow-sm">
                            <h2 className="text-sm font-semibold text-terrazzo-900 mb-4">
                                Recent Executions
                            </h2>
                            {recentExecutions.length === 0 ? (
                                <p className="text-xs text-terrazzo-500">
                                    No workflow executions recorded yet. Trigger a webhook to queue a job.
                                </p>
                            ) : (
                                <ul className="space-y-3">
                                    {recentExecutions.map((execution) => (
                                        <li
                                            key={execution.id}
                                            className="rounded-xl border border-terrazzo-200 bg-terrazzo-50/70 p-3.5 flex items-center justify-between gap-3 text-xs"
                                        >
                                            <div className="min-w-0">
                                                <div className="font-medium text-terrazzo-900 truncate">
                                                    {execution.workflow?.name ?? `Workflow #${execution.workflow_id}`}
                                                </div>
                                                <div className="text-terrazzo-600 mt-0.5">
                                                    #{execution.id} · {execution.trigger_type}
                                                    {execution.duration_ms !== null
                                                        ? ` · ${execution.duration_ms}ms`
                                                        : ''}
                                                </div>
                                            </div>
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full border capitalize shrink-0 ${
                                                    execution.status === 'completed'
                                                        ? 'bg-sage-50 text-sage-700 border-sage-200'
                                                        : execution.status === 'failed'
                                                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                          : 'bg-terrazzo-100 text-terrazzo-700 border-terrazzo-200'
                                                }`}
                                            >
                                                {execution.status}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

interface StatCardProps {
    label: string;
    value: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
    valueClass?: string;
}

function StatCard({
    label,
    value,
    subtitle,
    icon,
    accent,
    valueClass = 'text-terrazzo-900',
}: StatCardProps) {
    return (
        <div className="rounded-2xl border border-terrazzo-200 bg-white/90 p-5 flex items-center justify-between shadow-sm">
            <div>
                <p className="text-xs font-medium uppercase tracking-wider text-terrazzo-600">
                    {label}
                </p>
                <p className={`mt-1.5 text-2xl font-bold ${valueClass}`}>{value}</p>
                <p className="mt-1 text-[11px] text-terrazzo-500">{subtitle}</p>
            </div>
            <div
                className={`h-11 w-11 rounded-xl border ${accent} flex items-center justify-center shrink-0`}
            >
                {icon}
            </div>
        </div>
    );
}
