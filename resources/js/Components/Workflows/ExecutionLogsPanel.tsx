import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Play,
    RefreshCw,
    X,
} from 'lucide-react';
import { WorkflowExecution } from '@/types';

interface ExecutionLogsPanelProps {
    isOpen: boolean;
    workflowId: number;
    executions: WorkflowExecution[];
    onClose: () => void;
}

const DEFAULT_TEST_PAYLOAD = JSON.stringify(
    {
        email: 'alex.mercer@acme.test',
        first_name: 'Alex',
        last_name: 'Mercer',
        company: 'Acme Cloud',
        amount: 2500,
    },
    null,
    2
);

export default function ExecutionLogsPanel({
    isOpen,
    workflowId,
    executions,
    onClose,
}: ExecutionLogsPanelProps) {
    const [payloadJson, setPayloadJson] = useState(DEFAULT_TEST_PAYLOAD);
    const [payloadError, setPayloadError] = useState<string | null>(null);
    const [runningTest, setRunningTest] = useState(false);
    const [selectedExecutionId, setSelectedExecutionId] = useState<number | null>(
        executions[0]?.id ?? null
    );

    if (!isOpen) {
        return null;
    }

    const selectedExecution =
        executions.find((e) => e.id === selectedExecutionId) ??
        executions[0] ??
        null;

    const handleRunTest = () => {
        try {
            const parsed = JSON.parse(payloadJson);
            setPayloadError(null);
            setRunningTest(true);

            router.post(
                `/workflows/${workflowId}/test-run`,
                { payload: parsed },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setRunningTest(false);
                        setTimeout(() => {
                            router.reload({ only: ['executions', 'workflow'] });
                        }, 800);
                    },
                    onError: () => setRunningTest(false),
                }
            );
        } catch {
            setPayloadError('JSON inválido en la carga útil.');
        }
    };

    const statusBadge = (status: string) => {
        switch (status) {
            case 'completed':
            case 'success':
                return 'bg-sage-50 text-sage-700 border-sage-200';
            case 'failed':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'running':
                return 'bg-ochre-50 text-ochre-700 border-ochre-200';
            default:
                return 'bg-terrazzo-100 text-terrazzo-700 border-terrazzo-200';
        }
    };

    return (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-2xl border-l border-terrazzo-200 bg-terrazzo-50 shadow-2xl flex flex-col">
            <div className="h-16 px-6 border-b border-terrazzo-200 flex items-center justify-between bg-white">
                <div>
                    <h2 className="text-sm font-semibold text-terrazzo-900">
                        Pruebas y Logs de Ejecución (Registros JSONB)
                    </h2>
                    <p className="text-xs text-terrazzo-600">
                        Envía ExecuteWorkflowJob a través de Redis e inspecciona step_logs
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            router.reload({ only: ['executions', 'workflow'] })
                        }
                        className="p-2 rounded-xl border border-terrazzo-300 text-terrazzo-700 hover:bg-terrazzo-100"
                        title="Actualizar registros"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-xl text-terrazzo-600 hover:text-terrazzo-900 hover:bg-terrazzo-100"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="rounded-2xl border border-terrazzo-200 bg-white p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-terrazzo-700">
                            Simular Payload (Carga útil) de Webhook
                        </span>
                        <button
                            type="button"
                            disabled={runningTest}
                            onClick={handleRunTest}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm"
                        >
                            <Play className="h-3.5 w-3.5" />
                            {runningTest ? 'Encolando...' : 'Ejecutar Prueba'}
                        </button>
                    </div>

                    <textarea
                        rows={6}
                        value={payloadJson}
                        onChange={(e) => setPayloadJson(e.target.value)}
                        className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-900 p-3 font-mono text-xs text-terrazzo-100 focus:border-terracotta-500 focus:outline-none"
                    />
                    {payloadError && (
                        <p className="text-xs text-rose-600">{payloadError}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="md:col-span-2 space-y-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-terrazzo-600">
                            Ejecuciones Recientes ({executions.length})
                        </h3>
                        {executions.length === 0 ? (
                            <p className="text-xs text-terrazzo-500">
                                Aún no hay ejecuciones registradas.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {executions.map((execution) => (
                                    <button
                                        key={execution.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedExecutionId(execution.id)
                                        }
                                        className={`w-full text-left rounded-xl border p-3 transition-colors ${
                                            selectedExecution?.id === execution.id
                                                ? 'border-terracotta-500 bg-terracotta-50'
                                                : 'border-terrazzo-200 bg-white hover:bg-terrazzo-100/60'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-terrazzo-900">
                                                Ejecución #{execution.id}
                                            </span>
                                            <span
                                                className={`text-[10px] px-2 py-0.5 rounded-full border capitalize ${statusBadge(
                                                    execution.status
                                                )}`}
                                            >
                                                {execution.status}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex items-center justify-between text-[11px] text-terrazzo-600">
                                            <span>{execution.trigger_type}</span>
                                            <span>
                                                {execution.duration_ms !== null
                                                    ? `${execution.duration_ms}ms`
                                                    : 'en cola'}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-3 space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-terrazzo-600">
                            Step Logs (Registros por paso)
                        </h3>
                        {!selectedExecution ? (
                            <p className="text-xs text-terrazzo-500">
                                Selecciona una ejecución para inspeccionar las salidas de cada nodo.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {selectedExecution.error_message && (
                                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-start gap-2">
                                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                        <span>{selectedExecution.error_message}</span>
                                    </div>
                                )}

                                {(selectedExecution.step_logs ?? []).length === 0 ? (
                                    <div className="rounded-xl border border-terrazzo-200 bg-white p-4 text-xs text-terrazzo-600 flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-terrazzo-400" />
                                        Esperando al worker de colas o grafo vacío.
                                    </div>
                                ) : (
                                    (selectedExecution.step_logs ?? []).map(
                                        (step, idx) => (
                                            <div
                                                key={`${step.node_id}-${idx}`}
                                                className="rounded-xl border border-terrazzo-200 bg-white p-3.5 space-y-2 shadow-sm"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {step.status === 'success' ? (
                                                            <CheckCircle2 className="h-4 w-4 text-sage-600 shrink-0" />
                                                        ) : (
                                                            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                                                        )}
                                                        <span className="text-xs font-semibold text-terrazzo-900 truncate">
                                                            {step.label}
                                                        </span>
                                                        <span className="text-[10px] font-mono text-terrazzo-500">
                                                            ({step.node_id})
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] text-terracotta-700 font-medium shrink-0">
                                                        {step.duration_ms}ms
                                                    </span>
                                                </div>

                                                {step.error && (
                                                    <div className="text-[11px] text-rose-700 bg-rose-50 rounded-lg p-2 border border-rose-200">
                                                        {step.error}
                                                    </div>
                                                )}

                                                <pre className="rounded-lg bg-terrazzo-900 border border-terrazzo-800 p-2.5 text-[11px] font-mono text-terrazzo-100 overflow-x-auto max-h-40">
                                                    {JSON.stringify(step.output, null, 2)}
                                                </pre>
                                            </div>
                                        )
                                    )
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
