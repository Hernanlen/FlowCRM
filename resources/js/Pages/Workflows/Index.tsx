import { FormEvent, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    Check,
    Copy,
    GitBranch,
    Pencil,
    Plus,
    Power,
    Trash2,
    X,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { WorkflowListItem } from '@/types';

interface WorkflowsIndexProps {
    workflows: WorkflowListItem[];
}

export default function WorkflowsIndex({ workflows }: WorkflowsIndexProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [creating, setCreating] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const handleCreate = (e: FormEvent) => {
        e.preventDefault();
        setCreating(true);
        router.post(
            '/workflows',
            { name, description },
            {
                onFinish: () => setCreating(false),
            }
        );
    };

    const handleCopyWebhook = async (workflow: WorkflowListItem) => {
        await navigator.clipboard.writeText(workflow.webhook_url);
        setCopiedId(workflow.id);
        setTimeout(() => setCopiedId(null), 1800);
    };

    const handleDelete = (workflow: WorkflowListItem) => {
        if (!window.confirm(`¿Eliminar el flujo "${workflow.name}"?`)) {
            return;
        }

        router.delete(`/workflows/${workflow.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout
            title="Workflows (Flujos de Automatización)"
            actions={
                <button
                    type="button"
                    onClick={() => {
                        setName('');
                        setDescription('');
                        setCreateOpen(true);
                    }}
                    className="clay-btn-primary inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Flujo
                </button>
            }
        >
            <Head title="Workflows (Flujos) — FlowCRM" />

            {workflows.length === 0 ? (
                <div className="rounded-2xl border border-terrazzo-200 bg-white/90 p-12 text-center space-y-3 shadow-sm">
                    <GitBranch className="h-8 w-8 text-terracotta-500 mx-auto" />
                    <p className="text-sm text-terrazzo-700">
                        Aún no hay flujos de automatización.
                    </p>
                    <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="inline-flex items-center gap-1.5 text-sm text-terracotta-600 hover:text-terracotta-700 font-medium"
                    >
                        <Plus className="h-4 w-4" />
                        Crea tu primer flujo visual
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {workflows.map((workflow, idx) => {
                        const delayClasses = [
                            'clay-delay-1',
                            'clay-delay-2',
                            'clay-delay-3',
                            'clay-delay-4',
                            'clay-delay-5',
                            'clay-delay-6',
                        ];
                        return (
                        <div
                            key={workflow.id}
                            className={`clay-card clay-hover clay-reveal ${delayClasses[idx % 6]} p-5 flex flex-col justify-between gap-4`}
                        >
                            <div className="space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <Link
                                            href={`/workflows/${workflow.id}/edit`}
                                            className="text-base font-semibold text-terrazzo-900 hover:text-terracotta-600 transition-colors truncate block"
                                        >
                                            {workflow.name}
                                        </Link>
                                        {workflow.description && (
                                            <p className="text-xs text-terrazzo-600 mt-1 line-clamp-2">
                                                {workflow.description}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.patch(
                                                `/workflows/${workflow.id}/toggle`,
                                                {},
                                                { preserveScroll: true }
                                            )
                                        }
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shrink-0 transition-colors ${
                                            workflow.is_active
                                                ? 'bg-sage-50 text-sage-700 border-sage-200 hover:bg-sage-100'
                                                : 'bg-terrazzo-100 text-terrazzo-600 border-terrazzo-200 hover:text-terrazzo-900'
                                        }`}
                                    >
                                        <Power className="h-3 w-3" />
                                        {workflow.is_active ? 'Activo' : 'Pausado'}
                                    </button>
                                </div>

                                <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-50 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                                    <span className="font-mono text-terrazzo-700 truncate">
                                        POST /api/webhooks/{workflow.webhook_token}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleCopyWebhook(workflow)}
                                        className="text-terrazzo-600 hover:text-terrazzo-900 shrink-0"
                                        title="Copiar URL completa del webhook"
                                    >
                                        {copiedId === workflow.id ? (
                                            <Check className="h-3.5 w-3.5 text-sage-600" />
                                        ) : (
                                            <Copy className="h-3.5 w-3.5" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-terrazzo-200 flex items-center justify-between text-xs text-terrazzo-600">
                                <div className="flex items-center gap-4">
                                    <span>{workflow.nodes_count} nodos</span>
                                    <span className="inline-flex items-center gap-1">
                                        <Activity className="h-3.5 w-3.5 text-terracotta-500" />
                                        {workflow.executions_count} ejecuciones
                                    </span>
                                    {workflow.latest_status && (
                                        <span className="capitalize text-terrazzo-900 font-medium">
                                            Último: {workflow.latest_status}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/workflows/${workflow.id}/edit`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-terrazzo-300 bg-terrazzo-50 hover:bg-terrazzo-100 px-3 py-1.5 text-xs font-medium text-terrazzo-900"
                                    >
                                        <Pencil className="h-3.5 w-3.5 text-terracotta-600" />
                                        Abrir Editor
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(workflow)}
                                        className="p-1.5 rounded-lg text-terrazzo-500 hover:text-rose-600 hover:bg-rose-50"
                                        title="Eliminar flujo"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        );
                    })}
                </div>
            )}

            {createOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-terrazzo-950/40 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-2xl border border-terrazzo-200 bg-white shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-terrazzo-200">
                            <h2 className="text-base font-semibold text-terrazzo-900">
                                Crear Flujo (Workflow)
                            </h2>
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="text-terrazzo-500 hover:text-terrazzo-900 rounded-lg p-1"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                    Nombre del Flujo *
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Sincronización de Leads Entrantes"
                                    required
                                    className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                    Descripción
                                </label>
                                <textarea
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Captura leads por webhook y notifica a Slack..."
                                    className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-terrazzo-200">
                                <button
                                    type="button"
                                    onClick={() => setCreateOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-terrazzo-300 text-sm text-terrazzo-700 hover:bg-terrazzo-100"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-sm font-medium text-white shadow-sm"
                                >
                                    {creating ? 'Creando...' : 'Crear y Abrir Lienzo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
