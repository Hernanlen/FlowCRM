import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    CalendarClock,
    Check,
    CheckCircle2,
    CircleDot,
    Copy,
    DollarSign,
    Film,
    GitBranch,
    Kanban,
    KeyRound,
    PauseCircle,
    Percent,
    Play,
    Plus,
    Sparkles,
    Terminal,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ContactFormModal from '@/Components/Crm/ContactFormModal';
import DealFormModal from '@/Components/Crm/DealFormModal';
import {
    ContactSummary,
    DealStageValue,
    SharedPageProps,
    WorkflowDefinition,
} from '@/types';

interface DashboardProps {
    stats: {
        contactsCount: number;
        dealsCount: number;
        pipelineValue: number;
        wonValue: number;
        lostValue: number;
        winRate: number;
        avgDealValue: number;
        activeWorkflowsCount: number;
        workflowsCount: number;
        executionsCount: number;
        credentialsCount: number;
    };
    dealsByStage: Record<DealStageValue, number>;
    stageValues: Record<DealStageValue, number>;
    recentContacts: Array<{
        id: number;
        first_name: string;
        last_name: string | null;
        email: string | null;
        company: string | null;
        source: string;
        created_at: string;
    }>;
    contactsForModal: ContactSummary[];
    topDeals: Array<{
        id: number;
        title: string;
        value: string;
        currency: string;
        stage: DealStageValue;
        expected_close_date: string | null;
        contact?: {
            id: number;
            first_name: string;
            last_name: string | null;
            company: string | null;
        } | null;
    }>;
    upcomingDeals: Array<{
        id: number;
        title: string;
        value: string;
        currency: string;
        stage: DealStageValue;
        expected_close_date: string | null;
        contact?: {
            id: number;
            first_name: string;
            last_name: string | null;
            company: string | null;
        } | null;
    }>;
    workflows: Array<{
        id: number;
        name: string;
        is_active: boolean;
        webhook_token: string;
        last_executed_at: string | null;
        executions_count: number;
    }>;
    sampleWorkflow: {
        id: number;
        name: string;
        webhook_token: string;
        is_active: boolean;
        definition: WorkflowDefinition;
        last_executed_at: string | null;
    } | null;
    recentExecutions: Array<{
        id: number;
        workflow_id: number;
        status: string;
        trigger_type: string;
        duration_ms: number | null;
        created_at: string;
        workflow?: { id: number; name: string } | null;
    }>;
}

const STAGE_COLORS: Record<DealStageValue, { label: string; bar: string; pill: string }> = {
    lead: {
        label: 'Lead (Prospecto)',
        bar: 'bg-[#d4a574]',
        pill: 'bg-[#f4ece3] text-[#8a5d3b] border-[#e6d5c1]',
    },
    contacted: {
        label: 'Contactado',
        bar: 'bg-[#7d9b8f]',
        pill: 'bg-[#e6f0ec] text-[#3e6456] border-[#c4dad2]',
    },
    proposal: {
        label: 'Propuesta',
        bar: 'bg-[#d98663]',
        pill: 'bg-[#fbece5] text-[#a34d2c] border-[#f0cbbd]',
    },
    won: {
        label: 'Ganado',
        bar: 'bg-[#4f7f67]',
        pill: 'bg-[#e2f1e9] text-[#2d5a44] border-[#b8dac8]',
    },
    lost: {
        label: 'Perdido',
        bar: 'bg-[#9b7069]',
        pill: 'bg-[#f4e7e5] text-[#7a453e] border-[#e2c6c2]',
    },
};

const EXECUTION_STATUS_LABELS: Record<string, string> = {
    completed: 'completado',
    failed: 'fallido',
    running: 'en ejecución',
    pending: 'pendiente',
    cancelled: 'cancelado',
};

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    }).format(value);
}

function getCloseDateBadge(dateStr: string | null): { label: string; className: string } {
    if (!dateStr) {
        return {
            label: 'Sin fecha',
            className: 'bg-[#f3ece2] text-[#7a7066] border-[#e4d7c7]',
        };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return {
            label: `Vencido (${Math.abs(diffDays)}d)`,
            className: 'bg-[#fbe9e7] text-[#9e3f2a] border-[#efc2b8]',
        };
    }
    if (diffDays <= 7) {
        return {
            label: diffDays === 0 ? 'Cierra hoy' : `En ${diffDays}d`,
            className: 'bg-[#fbf1df] text-[#94611f] border-[#ecd5a7]',
        };
    }

    return {
        label: dateStr.slice(0, 10),
        className: 'bg-[#e9f2ed] text-[#35634d] border-[#c3dccf]',
    };
}

export default function Dashboard({
    stats,
    dealsByStage,
    stageValues,
    recentContacts,
    contactsForModal,
    topDeals,
    upcomingDeals,
    workflows,
    sampleWorkflow,
    recentExecutions,
}: DashboardProps) {
    const { auth, appUrl } = usePage<SharedPageProps>().props;

    const [isContactModalOpen, setIsContactModalOpen] = useState(false);
    const [isDealModalOpen, setIsDealModalOpen] = useState(false);
    const [copiedWebhookId, setCopiedWebhookId] = useState<number | null>(null);
    const [copiedCurl, setCopiedCurl] = useState(false);
    const [togglingWorkflowId, setTogglingWorkflowId] = useState<number | null>(null);

    const origin =
        typeof window !== 'undefined' ? window.location.origin : appUrl.replace(/\/$/, '');

    const sampleWebhookUrl = sampleWorkflow
        ? `${origin}/api/webhooks/${sampleWorkflow.webhook_token}`
        : `${origin}/api/webhooks/<token>`;

    const curlCommand = `curl -X POST "${sampleWebhookUrl}" \\
  -H "Content-Type: application/json" \\
  -d '{"first_name":"Elena","last_name":"Rojas","email":"elena@cliente.io","company":"Studio Sur","deal_value":4800}'`;

    const copyCurl = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(curlCommand);
            setCopiedCurl(true);
            setTimeout(() => setCopiedCurl(false), 1800);
        }
    };

    const copyWorkflowUrl = (workflowId: number, token: string) => {
        const url = `${origin}/api/webhooks/${token}`;
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(url);
            setCopiedWebhookId(workflowId);
            setTimeout(() => setCopiedWebhookId(null), 1800);
        }
    };

    const toggleWorkflow = (workflowId: number) => {
        setTogglingWorkflowId(workflowId);
        router.patch(
            `/workflows/${workflowId}/toggle`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingWorkflowId(null),
            }
        );
    };

    const totalStageValue = Math.max(
        1,
        Object.values(stageValues).reduce((sum, val) => sum + Number(val || 0), 0)
    );

    const openValue = Math.max(0, stats.pipelineValue - stats.wonValue);
    const funnelTotal = Math.max(1, openValue + stats.wonValue + stats.lostValue);
    const wonPct = Math.round((stats.wonValue / funnelTotal) * 100);
    const openPct = Math.round((openValue / funnelTotal) * 100);
    const lostPct = Math.max(0, 100 - wonPct - openPct);

    const checklistItems = [
        {
            id: 'contacts',
            done: stats.contactsCount > 0,
            title: 'Registrar tu primer contacto CRM',
            meta: `${stats.contactsCount} contactos activos`,
            href: '/contacts',
            cta: 'Ver directorio',
        },
        {
            id: 'deals',
            done: stats.dealsCount > 0,
            title: 'Crear una oportunidad en el embudo',
            meta: `${stats.dealsCount} oportunidades totales`,
            href: '/deals',
            cta: 'Abrir Kanban',
        },
        {
            id: 'workflow',
            done: stats.activeWorkflowsCount > 0,
            title: 'Activar al menos 1 flujo automático',
            meta: `${stats.activeWorkflowsCount}/${stats.workflowsCount} flujos activos`,
            href: '/workflows',
            cta: 'Configurar flujos',
        },
        {
            id: 'credentials',
            done: stats.credentialsCount > 0,
            title: 'Guardar una credencial o API Key (Clave API) cifrada',
            meta: `${stats.credentialsCount} credenciales en bóveda`,
            href: '/credentials',
            cta: 'Abrir bóveda',
        },
        {
            id: 'execution',
            done: stats.executionsCount > 0,
            title: 'Disparar la primera ejecución vía Webhook (Disparador web)',
            meta: `${stats.executionsCount} ejecuciones procesadas`,
            href: sampleWorkflow ? `/workflows/${sampleWorkflow.id}/edit` : '/workflows',
            cta: 'Probar flujo',
        },
    ];
    const completedChecklistCount = checklistItems.filter((item) => item.done).length;
    const checklistProgressPct = Math.round((completedChecklistCount / checklistItems.length) * 100);

    return (
        <AppLayout
            title="Dashboard (Panel de Control)"
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setIsContactModalOpen(true)}
                        className="clay-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Nuevo Contacto
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsDealModalOpen(true)}
                        className="clay-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Nuevo Deal (Oportunidad)
                    </button>
                    <Link
                        href="/workflows"
                        className="clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                    >
                        <GitBranch className="h-3.5 w-3.5" />
                        Workflows (Flujos)
                    </Link>
                </div>
            }
        >
            <Head title="Dashboard (Panel de Control) — FlowCRM" />

            <div className="space-y-6">
                {/* Hero Terrazzo Clay Card */}
                <section className="clay-card clay-hover clay-reveal relative overflow-hidden p-6 sm:p-8">
                    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="clay-pill clay-hover inline-flex items-center gap-1.5 border border-[#e5d5c3] bg-[#faf3ea] px-3 py-1 text-xs font-semibold text-[#964f33]">
                                    <Sparkles className="h-3.5 w-3.5 text-[#c86642]" />
                                    {auth.currentWorkspace?.name ?? 'Workspace (Espacio) Principal'}
                                </span>
                                <span className="clay-pill inline-flex items-center gap-1.5 border border-[#c7ddd2] bg-[#eaf4ef] px-3 py-1 text-xs font-semibold text-[#33604b]">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {completedChecklistCount}/{checklistItems.length} pasos configurados
                                </span>
                            </div>

                            <div>
                                <h2 className="text-2xl font-bold tracking-tight text-[#2b2623] sm:text-3xl">
                                    Centro de mando para tus clientes y automatizaciones
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6b6258]">
                                    Supervisa tu tasa de cierre, atiende negocios por vencer, activa o pausa
                                    flujos webhook en un clic y crea contactos o tratos al instante.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setIsContactModalOpen(true)}
                                    className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs"
                                >
                                    <Users className="h-3.5 w-3.5" />
                                    Registrar Cliente
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsDealModalOpen(true)}
                                    className="clay-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs"
                                >
                                    <Kanban className="h-3.5 w-3.5" />
                                    Crear Oportunidad
                                </button>
                                <Link
                                    href="/deals"
                                    className="clay-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs"
                                >
                                    Abrir Pipeline (Embudo) Kanban
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="clay-card-soft clay-hover overflow-hidden p-2">
                                <img
                                    src="/images/hero-flowcrm-clay.jpg"
                                    alt="Ilustración Claymorfismo de FlowCRM en estilo Terrazzo"
                                    className="h-48 w-full rounded-2xl object-cover sm:h-56"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Video Representativo en el Dashboard + Tarjetas Visuales */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
                    <div className="clay-card clay-hover clay-reveal clay-delay-1 p-6 space-y-4 lg:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#c86642]">
                                    <Film className="h-3.5 w-3.5" />
                                    Video Representativo
                                </span>
                                <h3 className="mt-0.5 text-base font-bold text-[#2b2623]">
                                    Flujo en acción: Webhook (Disparador) → CRM Kanban → Redis
                                </h3>
                            </div>
                            <span className="clay-pill border border-[#c7ddd2] bg-[#eaf4ef] px-3 py-1 text-[11px] font-semibold text-[#33604b]">
                                Loop de 7.5s (Bucle)
                            </span>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-[#dfd2c2] bg-[#f4ece2] shadow-inner">
                            <video
                                controls
                                autoPlay
                                muted
                                loop
                                playsInline
                                poster="/images/hero-flowcrm-clay.jpg"
                                className="block aspect-video w-full object-cover"
                            >
                                <source src="/videos/flowcrm-demo.mp4" type="video/mp4" />
                                Tu navegador no soporta la reproducción de video HTML5.
                            </video>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                        <Link
                            href="/deals"
                            className="clay-card clay-hover clay-reveal clay-delay-2 flex flex-col items-center gap-4 p-4 sm:flex-row"
                        >
                            <img
                                src="/images/kanban-clay-board.jpg"
                                alt="Tablero Kanban CRM en Claymorfismo"
                                className="h-28 w-full shrink-0 rounded-2xl border border-[#dfd2c2] object-cover sm:w-40"
                            />
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#c86642]">
                                    Módulo CRM Kanban
                                </span>
                                <h4 className="text-sm font-bold text-[#2b2623]">
                                    Pipeline (Embudo) Interactivo
                                </h4>
                                <p className="text-xs leading-relaxed text-[#6b6258]">
                                    Arrastra oportunidades entre etapas con actualización inmediata en PostgreSQL.
                                </p>
                            </div>
                        </Link>

                        <Link
                            href="/workflows"
                            className="clay-card clay-hover clay-reveal clay-delay-3 flex flex-col items-center gap-4 p-4 sm:flex-row"
                        >
                            <img
                                src="/images/workflow-clay-nodes.jpg"
                                alt="Estudio visual de nodos en Claymorfismo"
                                className="h-28 w-full shrink-0 rounded-2xl border border-[#dfd2c2] object-cover sm:w-40"
                            />
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4f7f67]">
                                    Automatización Visual
                                </span>
                                <h4 className="text-sm font-bold text-[#2b2623]">
                                    Workflow Studio (Estudio de Flujos)
                                </h4>
                                <p className="text-xs leading-relaxed text-[#6b6258]">
                                    Conecta disparadores Webhook, condiciones y peticiones HTTP cifradas.
                                </p>
                            </div>
                        </Link>
                    </div>
                </section>

                {/* KPI Strip (4 interactive clay cards) */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="clay-card clay-hover clay-reveal clay-delay-1 p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#8a7d6f]">
                                    Pipeline (Embudo Activo)
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#2b2623]">
                                    {formatCurrency(stats.pipelineValue)}
                                </p>
                            </div>
                            <div className="clay-icon flex h-11 w-11 items-center justify-center bg-[#faeae2] text-[#c86642]">
                                <DollarSign className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-[#6f665d]">
                            <span className="font-semibold text-[#2b2623]">{stats.dealsCount}</span>{' '}
                            oportunidades totales en el embudo
                        </p>
                    </div>

                    <div className="clay-card clay-hover clay-reveal clay-delay-2 p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#8a7d6f]">
                                    Win Rate (Tasa de cierre)
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#2b2623]">
                                    {stats.winRate}%
                                </p>
                            </div>
                            <div className="clay-icon flex h-11 w-11 items-center justify-center bg-[#e4f2eb] text-[#3d6b54]">
                                <Percent className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-[#6f665d]">
                            Ganado acumulado:{' '}
                            <span className="font-semibold text-[#3d6b54]">
                                {formatCurrency(stats.wonValue)}
                            </span>
                        </p>
                    </div>

                    <div className="clay-card clay-hover clay-reveal clay-delay-3 p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#8a7d6f]">
                                    Ticket Promedio
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#2b2623]">
                                    {formatCurrency(stats.avgDealValue)}
                                </p>
                            </div>
                            <div className="clay-icon flex h-11 w-11 items-center justify-center bg-[#f6ecd9] text-[#a06a29]">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-[#6f665d]">
                            Sobre{' '}
                            <span className="font-semibold text-[#2b2623]">{stats.contactsCount}</span>{' '}
                            clientes registrados
                        </p>
                    </div>

                    <div className="clay-card clay-hover clay-reveal clay-delay-4 p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#8a7d6f]">
                                    Automatizaciones
                                </p>
                                <p className="mt-2 text-2xl font-bold text-[#2b2623]">
                                    {stats.activeWorkflowsCount}{' '}
                                    <span className="text-base font-medium text-[#8a7d6f]">
                                        / {stats.workflowsCount}
                                    </span>
                                </p>
                            </div>
                            <div className="clay-icon flex h-11 w-11 items-center justify-center bg-[#e7eff2] text-[#3d6878]">
                                <Zap className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-[#6f665d]">
                            <span className="font-semibold text-[#2b2623]">{stats.executionsCount}</span>{' '}
                            ejecuciones registradas
                        </p>
                    </div>
                </section>

                {/* Funnel Health + Client Onboarding Checklist */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="clay-card clay-hover clay-reveal clay-delay-3 p-6 lg:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-[#2b2623]">
                                    Salud del Embudo Comercial
                                </h3>
                                <p className="text-xs text-[#756b61]">
                                    Distribución de valor entre tratos abiertos, ganados y perdidos
                                </p>
                            </div>
                            <Link
                                href="/deals"
                                className="text-xs font-semibold text-[#c86642] hover:underline"
                            >
                                Ir al Kanban →
                            </Link>
                        </div>

                        {/* Segmented Bar */}
                        <div className="mt-5">
                            <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#efe7dc] p-0.5 shadow-inner">
                                <div
                                    style={{ width: `${wonPct}%` }}
                                    className="rounded-l-full bg-[#4f7f67] transition-all duration-500"
                                    title={`Ganado: ${formatCurrency(stats.wonValue)}`}
                                />
                                <div
                                    style={{ width: `${openPct}%` }}
                                    className="bg-[#d98663] transition-all duration-500"
                                    title={`En curso: ${formatCurrency(openValue)}`}
                                />
                                <div
                                    style={{ width: `${lostPct}%` }}
                                    className="rounded-r-full bg-[#b08780] transition-all duration-500"
                                    title={`Perdido: ${formatCurrency(stats.lostValue)}`}
                                />
                            </div>

                            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                                <div className="clay-card-soft clay-hover p-3">
                                    <span className="font-semibold text-[#5e7c6c]">Ganado ({wonPct}%)</span>
                                    <p className="mt-0.5 text-sm font-bold text-[#2b2623]">
                                        {formatCurrency(stats.wonValue)}
                                    </p>
                                </div>
                                <div className="clay-card-soft clay-hover p-3">
                                    <span className="font-semibold text-[#c0633e]">En curso ({openPct}%)</span>
                                    <p className="mt-0.5 text-sm font-bold text-[#2b2623]">
                                        {formatCurrency(openValue)}
                                    </p>
                                </div>
                                <div className="clay-card-soft clay-hover p-3">
                                    <span className="font-semibold text-[#8a5d56]">Perdido ({lostPct}%)</span>
                                    <p className="mt-0.5 text-sm font-bold text-[#2b2623]">
                                        {formatCurrency(stats.lostValue)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Stage Bars */}
                        <div className="mt-6 space-y-3">
                            {(Object.keys(STAGE_COLORS) as DealStageValue[]).map((stageKey) => {
                                const stageMeta = STAGE_COLORS[stageKey];
                                const count = dealsByStage[stageKey] ?? 0;
                                const value = stageValues[stageKey] ?? 0;
                                const widthPct = Math.min(100, Math.round((value / totalStageValue) * 100));

                                return (
                                    <div key={stageKey} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-[#3a342e]">
                                                {stageMeta.label}{' '}
                                                <span className="font-normal text-[#82786e]">
                                                    ({count})
                                                </span>
                                            </span>
                                            <span className="font-semibold text-[#2b2623]">
                                                {formatCurrency(value)}
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#efe8de]">
                                            <div
                                                className={`h-full rounded-full ${stageMeta.bar} transition-all duration-500`}
                                                style={{ width: `${Math.max(value > 0 ? 6 : 0, widthPct)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Client Readiness Checklist */}
                    <div className="clay-card clay-hover clay-reveal clay-delay-4 p-6 lg:col-span-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-[#2b2623]">
                                    Lista de Arranque para Clientes
                                </h3>
                                <p className="text-xs text-[#756b61]">
                                    Estado real de implementación en tu workspace (espacio de trabajo)
                                </p>
                            </div>
                            <span className="clay-pill border border-[#d6e4dc] bg-[#eaf4ee] px-3 py-1 text-xs font-bold text-[#2d5a44]">
                                {checklistProgressPct}%
                            </span>
                        </div>

                        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#efe8de]">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#d98663] to-[#4f7f67] transition-all duration-500"
                                style={{ width: `${checklistProgressPct}%` }}
                            />
                        </div>

                        <div className="mt-5 space-y-2.5">
                            {checklistItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="clay-card-soft clay-hover flex items-center justify-between gap-3 p-3"
                                >
                                    <div className="flex items-start gap-2.5">
                                        {item.done ? (
                                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4f7f67]" />
                                        ) : (
                                            <CircleDot className="mt-0.5 h-4 w-4 shrink-0 text-[#c86642]" />
                                        )}
                                        <div>
                                            <p className="text-xs font-semibold text-[#2b2623]">
                                                {item.title}
                                            </p>
                                            <p className="text-[11px] text-[#7c7267]">{item.meta}</p>
                                        </div>
                                    </div>
                                    <Link
                                        href={item.href}
                                        className="shrink-0 rounded-xl border border-[#dfd2c2] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#5b5147] transition hover:border-[#d98663] hover:text-[#c86642]"
                                    >
                                        {item.cta}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Upcoming Closing Deals + Workflows Quick Control */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Upcoming Deals */}
                    <div className="clay-card clay-hover clay-reveal clay-delay-4 p-6 lg:col-span-6">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <CalendarClock className="h-4 w-4 text-[#c86642]" />
                                <h3 className="text-base font-bold text-[#2b2623]">
                                    Próximos Cierres y Seguimiento
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsDealModalOpen(true)}
                                className="text-xs font-semibold text-[#c86642] hover:underline"
                            >
                                + Agregar Deal (Oportunidad)
                            </button>
                        </div>
                        <p className="mt-1 text-xs text-[#756b61]">
                            Oportunidades abiertas ordenadas por fecha estimada de cierre
                        </p>

                        <div className="mt-4 space-y-2.5">
                            {upcomingDeals.length === 0 ? (
                                <div className="clay-card-soft p-6 text-center text-xs text-[#756b61]">
                                    No hay tratos abiertos por cerrar en este momento.
                                </div>
                            ) : (
                                upcomingDeals.map((deal) => {
                                    const badge = getCloseDateBadge(deal.expected_close_date);
                                    const stageMeta = STAGE_COLORS[deal.stage];

                                    return (
                                        <Link
                                            key={deal.id}
                                            href="/deals"
                                            className="clay-card-soft clay-hover flex items-center justify-between gap-3 p-3.5"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="truncate text-sm font-semibold text-[#2b2623]">
                                                        {deal.title}
                                                    </p>
                                                    <span
                                                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stageMeta.pill}`}
                                                    >
                                                        {stageMeta.label}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 truncate text-xs text-[#786e64]">
                                                    {deal.contact
                                                        ? `${deal.contact.first_name} ${deal.contact.last_name ?? ''}${
                                                              deal.contact.company ? ` · ${deal.contact.company}` : ''
                                                          }`
                                                        : 'Sin contacto asignado'}
                                                </p>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-sm font-bold text-[#2b2623]">
                                                    {formatCurrency(Number(deal.value))}
                                                </p>
                                                <span
                                                    className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                                                >
                                                    {badge.label}
                                                </span>
                                            </div>
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Workflows Quick Toggle Panel */}
                    <div className="clay-card clay-hover clay-reveal clay-delay-5 p-6 lg:col-span-6">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <GitBranch className="h-4 w-4 text-[#4f7f67]" />
                                <h3 className="text-base font-bold text-[#2b2623]">
                                    Workflows (Flujos) — Control Rápido
                                </h3>
                            </div>
                            <Link
                                href="/workflows"
                                className="text-xs font-semibold text-[#c86642] hover:underline"
                            >
                                Ver todos →
                            </Link>
                        </div>
                        <p className="mt-1 text-xs text-[#756b61]">
                            Activa, pausa o copia la URL del webhook (disparador web) sin salir del panel
                        </p>

                        <div className="mt-4 space-y-2.5">
                            {workflows.length === 0 ? (
                                <div className="clay-card-soft p-6 text-center text-xs text-[#756b61]">
                                    Aún no tienes flujos creados.{' '}
                                    <Link href="/workflows" className="font-semibold text-[#c86642]">
                                        Crea el primero aquí
                                    </Link>
                                    .
                                </div>
                            ) : (
                                workflows.map((wf) => (
                                    <div
                                        key={wf.id}
                                        className="clay-card-soft clay-hover flex flex-wrap items-center justify-between gap-3 p-3.5"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/workflows/${wf.id}/edit`}
                                                    className="truncate text-sm font-semibold text-[#2b2623] hover:text-[#c86642]"
                                                >
                                                    {wf.name}
                                                </Link>
                                                <span
                                                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                                        wf.is_active
                                                            ? 'border-[#b9dcc9] bg-[#e2f2e9] text-[#2d5a44]'
                                                            : 'border-[#dfd5c9] bg-[#f4eee6] text-[#7c7267]'
                                                    }`}
                                                >
                                                    {wf.is_active ? 'Activo' : 'Pausado'}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-[11px] text-[#7a7066]">
                                                {wf.executions_count} ejecuciones · Token (Clave){' '}
                                                <code className="rounded bg-[#efe6da] px-1.5 py-0.5 text-[10px]">
                                                    {wf.webhook_token.slice(0, 10)}...
                                                </code>
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => copyWorkflowUrl(wf.id, wf.webhook_token)}
                                                className="inline-flex items-center gap-1 rounded-xl border border-[#dfd2c2] bg-white/85 px-2.5 py-1.5 text-[11px] font-semibold text-[#5b5147] transition hover:border-[#d98663] hover:text-[#c86642]"
                                                title="Copiar URL del webhook"
                                            >
                                                {copiedWebhookId === wf.id ? (
                                                    <>
                                                        <Check className="h-3 w-3 text-[#4f7f67]" />
                                                        Copiado
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-3 w-3" />
                                                        URL
                                                    </>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                disabled={togglingWorkflowId === wf.id}
                                                onClick={() => toggleWorkflow(wf.id)}
                                                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                                    wf.is_active
                                                        ? 'border-[#e7cbbd] bg-[#fdf1eb] text-[#a54c2a] hover:bg-[#f9e2d6]'
                                                        : 'border-[#bddbc9] bg-[#e5f3eb] text-[#2f5d46] hover:bg-[#d5ebdf]'
                                                }`}
                                            >
                                                {wf.is_active ? (
                                                    <>
                                                        <PauseCircle className="h-3 w-3" />
                                                        Pausar
                                                    </>
                                                ) : (
                                                    <>
                                                        <Play className="h-3 w-3" />
                                                        Activar
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </section>

                {/* Recent Contacts, Top Deals & Recent Executions */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Recent Contacts */}
                    <div className="clay-card clay-hover clay-reveal clay-delay-4 p-6 lg:col-span-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-[#2b2623]">Contactos Recientes</h3>
                            <Link
                                href="/contacts"
                                className="text-xs font-semibold text-[#c86642] hover:underline"
                            >
                                Ver todos
                            </Link>
                        </div>
                        <div className="mt-4 space-y-2.5">
                            {recentContacts.length === 0 ? (
                                <p className="text-xs text-[#7c7267]">Sin contactos todavía.</p>
                            ) : (
                                recentContacts.map((contact) => (
                                    <div
                                        key={contact.id}
                                        className="clay-card-soft clay-hover flex items-center justify-between gap-2 p-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-[#2b2623]">
                                                {contact.first_name} {contact.last_name ?? ''}
                                            </p>
                                            <p className="truncate text-[11px] text-[#7a7066]">
                                                {contact.company || contact.email || 'Sin empresa'}
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-full border border-[#e3d6c6] bg-[#faf4ec] px-2 py-0.5 text-[10px] font-medium text-[#6f6459]">
                                            {contact.source}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Top Deals */}
                    <div className="clay-card clay-hover clay-reveal clay-delay-5 p-6 lg:col-span-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-[#2b2623]">Mayores Oportunidades</h3>
                            <Link
                                href="/deals"
                                className="text-xs font-semibold text-[#c86642] hover:underline"
                            >
                                Pipeline (Embudo)
                            </Link>
                        </div>
                        <div className="mt-4 space-y-2.5">
                            {topDeals.length === 0 ? (
                                <p className="text-xs text-[#7c7267]">Sin oportunidades abiertas.</p>
                            ) : (
                                topDeals.map((deal) => (
                                    <div
                                        key={deal.id}
                                        className="clay-card-soft clay-hover flex items-center justify-between gap-2 p-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-[#2b2623]">
                                                {deal.title}
                                            </p>
                                            <p className="truncate text-[11px] text-[#7a7066]">
                                                {deal.contact?.company || deal.contact?.first_name || 'Cliente directo'}
                                            </p>
                                        </div>
                                        <span className="shrink-0 text-xs font-bold text-[#c86642]">
                                            {formatCurrency(Number(deal.value))}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Recent Executions */}
                    <div className="clay-card clay-hover clay-reveal clay-delay-6 p-6 lg:col-span-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Activity className="h-4 w-4 text-[#c86642]" />
                                <h3 className="text-sm font-bold text-[#2b2623]">Ejecuciones Recientes</h3>
                            </div>
                            <Link
                                href="/workflows"
                                className="text-xs font-semibold text-[#c86642] hover:underline"
                            >
                                Flujos
                            </Link>
                        </div>
                        <div className="mt-4 space-y-2.5">
                            {recentExecutions.length === 0 ? (
                                <p className="text-xs text-[#7c7267]">Sin ejecuciones todavía.</p>
                            ) : (
                                recentExecutions.map((exec) => {
                                    const isSuccess = exec.status === 'completed';
                                    const isFailed = exec.status === 'failed';
                                    const statusText = EXECUTION_STATUS_LABELS[exec.status] ?? exec.status;

                                    return (
                                        <Link
                                            key={exec.id}
                                            href={`/workflows/${exec.workflow_id}/edit`}
                                            className="clay-card-soft clay-hover flex items-center justify-between gap-2 p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-[#2b2623]">
                                                    {exec.workflow?.name ?? `Flujo #${exec.workflow_id}`}
                                                </p>
                                                <p className="text-[11px] text-[#7a7066]">
                                                    {exec.trigger_type} ·{' '}
                                                    {exec.duration_ms !== null ? `${exec.duration_ms} ms` : 'en cola'}
                                                </p>
                                            </div>
                                            <span
                                                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                                                    isSuccess
                                                        ? 'border-[#b9dcc9] bg-[#e2f2e9] text-[#2d5a44]'
                                                        : isFailed
                                                          ? 'border-[#efc2b8] bg-[#fbe9e7] text-[#9e3f2a]'
                                                          : 'border-[#ecd5a7] bg-[#fbf1df] text-[#94611f]'
                                                }`}
                                            >
                                                {isFailed && <AlertTriangle className="h-2.5 w-2.5" />}
                                                {statusText}
                                            </span>
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </section>

                {/* Live Webhook cURL Tester + Credentials Shortcut */}
                <section className="clay-card clay-hover clay-reveal clay-delay-6 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <div className="clay-icon flex h-10 w-10 items-center justify-center bg-[#f4e5db] text-[#b45836]">
                                <Terminal className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-[#2b2623]">
                                    Prueba tu Webhook (Disparador web) en vivo{' '}
                                    {sampleWorkflow ? `(${sampleWorkflow.name})` : ''}
                                </h3>
                                <p className="text-xs text-[#756b61]">
                                    Envía un lead (prospecto) JSON desde tu terminal, formulario web o Zapier/Make
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link
                                href="/credentials"
                                className="clay-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                            >
                                <KeyRound className="h-3.5 w-3.5" />
                                Credenciales ({stats.credentialsCount})
                            </Link>
                            <button
                                type="button"
                                onClick={copyCurl}
                                className="clay-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
                            >
                                {copiedCurl ? (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        cURL Copiado
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copiar cURL
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    <pre className="mt-4 overflow-x-auto rounded-2xl border border-[#dfd2c2] bg-[#2a2521] p-4 text-xs leading-relaxed text-[#f7efe6]">
                        <code>{curlCommand}</code>
                    </pre>
                </section>
            </div>

            <ContactFormModal
                isOpen={isContactModalOpen}
                contact={null}
                onClose={() => setIsContactModalOpen(false)}
            />

            <DealFormModal
                isOpen={isDealModalOpen}
                deal={null}
                defaultStage="lead"
                contacts={contactsForModal}
                onClose={() => setIsDealModalOpen(false)}
            />
        </AppLayout>
    );
}
