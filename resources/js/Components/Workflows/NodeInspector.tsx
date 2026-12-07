import { useEffect, useState } from 'react';
import { Node } from '@xyflow/react';
import { Copy, Check, Trash2 } from 'lucide-react';
import { CredentialSummary, WorkflowNodeData } from '@/types';

interface NodeInspectorProps {
    selectedNode: Node<WorkflowNodeData> | null;
    webhookUrl: string;
    credentials: CredentialSummary[];
    onUpdateNode: (nodeId: string, updater: (data: WorkflowNodeData) => WorkflowNodeData) => void;
    onDeleteNode: (nodeId: string) => void;
}

const CONDITION_OPERATORS = [
    { value: 'equals', label: 'Igual a (==)' },
    { value: 'not_equals', label: 'Distinto de (!=)' },
    { value: 'greater_than', label: 'Mayor que (>)' },
    { value: 'greater_than_or_equal', label: 'Mayor o igual (>=)' },
    { value: 'less_than', label: 'Menor que (<)' },
    { value: 'less_than_or_equal', label: 'Menor o igual (<=)' },
    { value: 'contains', label: 'Contiene' },
    { value: 'not_contains', label: 'No contiene' },
    { value: 'starts_with', label: 'Comienza con' },
    { value: 'ends_with', label: 'Termina con' },
    { value: 'is_empty', label: 'Está vacío' },
    { value: 'is_not_empty', label: 'No está vacío' },
    { value: 'in', label: 'En lista (separado por comas)' },
];

export default function NodeInspector({
    selectedNode,
    webhookUrl,
    credentials,
    onUpdateNode,
    onDeleteNode,
}: NodeInspectorProps) {
    const [copied, setCopied] = useState(false);
    const [headersText, setHeadersText] = useState('{}');
    const [bodyText, setBodyText] = useState('{}');
    const [jsonError, setJsonError] = useState<string | null>(null);

    useEffect(() => {
        if (!selectedNode) {
            return;
        }

        const config = selectedNode.data.config ?? {};
        setHeadersText(JSON.stringify(config.headers ?? { 'Content-Type': 'application/json' }, null, 2));
        setBodyText(JSON.stringify(config.body ?? {}, null, 2));
        setJsonError(null);
    }, [selectedNode?.id]);

    if (!selectedNode) {
        return (
            <aside className="w-80 shrink-0 border-l border-terrazzo-200 bg-white/85 p-5 flex flex-col justify-between">
                <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-terrazzo-600">
                        Inspector de Nodos
                    </h3>
                    <p className="text-xs text-terrazzo-600 leading-relaxed">
                        Selecciona cualquier nodo del lienzo para configurar sus parámetros,
                        expresiones (<code className="text-terracotta-700">{'{{trigger.*}}'}</code>{' '}
                        o <code className="text-terracotta-700">{'{{steps.node_1.*}}'}</code>)
                        y credenciales.
                    </p>
                </div>

                <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-50 p-3.5 text-[11px] text-terrazzo-600 space-y-1.5">
                    <div className="font-semibold text-terracotta-700">Consejos del Lienzo</div>
                    <div>• Arrastra desde el conector derecho al izquierdo para unir nodos.</div>
                    <div>
                        • Los nodos Condición exponen salidas <span className="text-sage-700 font-semibold">true (sí)</span>{' '}
                        y <span className="text-rose-600 font-semibold">false (no)</span>.
                    </div>
                </div>
            </aside>
        );
    }

    const nodeType = selectedNode.type ?? '';
    const config = selectedNode.data.config ?? {};

    const updateConfig = (patch: Record<string, unknown>) => {
        onUpdateNode(selectedNode.id, (prev) => ({
            ...prev,
            config: {
                ...(prev.config ?? {}),
                ...patch,
            },
        }));
    };

    const handleCopyWebhook = async () => {
        await navigator.clipboard.writeText(webhookUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const handleJsonConfigChange = (
        field: 'headers' | 'body',
        raw: string,
        setter: (v: string) => void
    ) => {
        setter(raw);
        try {
            const parsed = JSON.parse(raw);
            setJsonError(null);
            updateConfig({ [field]: parsed });
        } catch {
            setJsonError(`JSON inválido en ${field}`);
        }
    };

    return (
        <aside className="w-80 shrink-0 border-l border-terrazzo-200 bg-white/90 flex flex-col overflow-y-auto">
            <div className="p-4 border-b border-terrazzo-200 flex items-center justify-between">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-terrazzo-600">
                        Inspector
                    </div>
                    <div className="text-xs font-mono text-terracotta-700 mt-0.5">
                        {selectedNode.id} ({nodeType})
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => onDeleteNode(selectedNode.id)}
                    className="p-1.5 rounded-lg text-terrazzo-500 hover:text-rose-600 hover:bg-rose-50"
                    title="Eliminar nodo"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>

            <div className="p-4 space-y-4 text-xs">
                <div>
                    <label className="block font-medium text-terrazzo-700 mb-1">
                        Etiqueta del Nodo
                    </label>
                    <input
                        type="text"
                        value={selectedNode.data.label ?? ''}
                        onChange={(e) =>
                            onUpdateNode(selectedNode.id, (prev) => ({
                                ...prev,
                                label: e.target.value,
                            }))
                        }
                        className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                    />
                </div>

                {nodeType === 'webhook_trigger' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <div className="font-medium text-terrazzo-800">
                            Endpoint Público del Webhook (Disparador web)
                        </div>
                        <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-50 p-2.5 font-mono text-[11px] text-terrazzo-800 break-all">
                            POST {webhookUrl}
                        </div>
                        <button
                            type="button"
                            onClick={handleCopyWebhook}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-terrazzo-300 bg-white hover:bg-terrazzo-100 px-3 py-1.5 text-terrazzo-800"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-3.5 w-3.5 text-sage-600" />
                                    URL Copiada
                                </>
                            ) : (
                                <>
                                    <Copy className="h-3.5 w-3.5" />
                                    Copiar URL del Webhook
                                </>
                            )}
                        </button>
                        <p className="text-[11px] text-terrazzo-600">
                            Los campos recibidos quedan disponibles en los nodos siguientes como{' '}
                            <code className="text-terracotta-700">{'{{trigger.field}}'}</code>.
                        </p>
                    </div>
                )}

                {nodeType === 'create_contact' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <InspectorInput
                            label="Correo electrónico"
                            value={String(config.email ?? '')}
                            placeholder="{{trigger.email}}"
                            onChange={(v) => updateConfig({ email: v })}
                        />
                        <InspectorInput
                            label="Nombre"
                            value={String(config.first_name ?? '')}
                            placeholder="{{trigger.first_name}}"
                            onChange={(v) => updateConfig({ first_name: v })}
                        />
                        <InspectorInput
                            label="Apellido"
                            value={String(config.last_name ?? '')}
                            placeholder="{{trigger.last_name}}"
                            onChange={(v) => updateConfig({ last_name: v })}
                        />
                        <InspectorInput
                            label="Empresa"
                            value={String(config.company ?? '')}
                            placeholder="{{trigger.company}}"
                            onChange={(v) => updateConfig({ company: v })}
                        />
                        <InspectorInput
                            label="Teléfono"
                            value={String(config.phone ?? '')}
                            placeholder="{{trigger.phone}}"
                            onChange={(v) => updateConfig({ phone: v })}
                        />
                        <InspectorInput
                            label="Tags (Etiquetas separadas por coma)"
                            value={
                                Array.isArray(config.tags)
                                    ? config.tags.join(', ')
                                    : String(config.tags ?? '')
                            }
                            placeholder="webhook-lead, inbound"
                            onChange={(v) =>
                                updateConfig({
                                    tags: v
                                        .split(',')
                                        .map((t) => t.trim())
                                        .filter(Boolean),
                                })
                            }
                        />
                        <p className="text-[11px] text-terrazzo-600">
                            Salida disponible en{' '}
                            <code className="text-terracotta-700">{`{{steps.${selectedNode.id}.id}}`}</code>
                        </p>
                    </div>
                )}

                {nodeType === 'create_deal' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <InspectorInput
                            label="Título del Deal (Oportunidad) *"
                            value={String(config.title ?? '')}
                            placeholder="{{trigger.company}} Enterprise Deal"
                            onChange={(v) => updateConfig({ title: v })}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <InspectorInput
                                label="Valor"
                                value={String(config.value ?? '{{trigger.amount}}')}
                                placeholder="{{trigger.amount}}"
                                onChange={(v) => updateConfig({ value: v })}
                            />
                            <InspectorInput
                                label="Moneda"
                                value={String(config.currency ?? 'USD')}
                                placeholder="USD"
                                onChange={(v) => updateConfig({ currency: v })}
                            />
                        </div>
                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Etapa Kanban
                            </label>
                            <select
                                value={String(config.stage ?? 'lead')}
                                onChange={(e) => updateConfig({ stage: e.target.value })}
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                <option value="lead">Lead (Prospecto)</option>
                                <option value="contacted">Contactado</option>
                                <option value="proposal">Propuesta</option>
                                <option value="won">Ganado</option>
                                <option value="lost">Perdido</option>
                            </select>
                        </div>
                        <InspectorInput
                            label="ID de Contacto (Opcional)"
                            value={String(config.contact_id ?? '')}
                            placeholder="{{steps.node_1.id}}"
                            onChange={(v) => updateConfig({ contact_id: v })}
                        />
                        <p className="text-[11px] text-terrazzo-600">
                            Salida disponible en{' '}
                            <code className="text-ochre-700">{`{{steps.${selectedNode.id}.id}}`}</code>
                        </p>
                    </div>
                )}

                {nodeType === 'condition' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <InspectorInput
                            label="Operando Izquierdo"
                            value={String(config.left ?? '')}
                            placeholder="{{trigger.amount}}"
                            onChange={(v) => updateConfig({ left: v })}
                        />

                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Operador
                            </label>
                            <select
                                value={String(config.operator ?? 'equals')}
                                onChange={(e) =>
                                    updateConfig({ operator: e.target.value })
                                }
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                {CONDITION_OPERATORS.map((op) => (
                                    <option key={op.value} value={op.value}>
                                        {op.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <InspectorInput
                            label="Operando Derecho"
                            value={
                                config.right === undefined || config.right === null
                                    ? ''
                                    : String(config.right)
                            }
                            placeholder="1000"
                            onChange={(v) => {
                                const numeric = Number(v);
                                updateConfig({
                                    right:
                                        v !== '' && !Number.isNaN(numeric)
                                            ? numeric
                                            : v,
                                });
                            }}
                        />
                    </div>
                )}

                {nodeType === 'http_request' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <div className="grid grid-cols-3 gap-2">
                            <div>
                                <label className="block font-medium text-terrazzo-700 mb-1">
                                    Método
                                </label>
                                <select
                                    value={String(config.method ?? 'POST')}
                                    onChange={(e) =>
                                        updateConfig({ method: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-2 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                >
                                    <option value="GET">GET</option>
                                    <option value="POST">POST</option>
                                    <option value="PUT">PUT</option>
                                    <option value="PATCH">PATCH</option>
                                    <option value="DELETE">DELETE</option>
                                </select>
                            </div>
                            <div className="col-span-2">
                                <InspectorInput
                                    label="Timeout (Tiempo límite en s)"
                                    value={String(config.timeout ?? 15)}
                                    onChange={(v) =>
                                        updateConfig({ timeout: Number(v) || 15 })
                                    }
                                />
                            </div>
                        </div>

                        <InspectorInput
                            label="URL"
                            value={String(config.url ?? '')}
                            placeholder="https://hooks.slack.com/services/..."
                            onChange={(v) => updateConfig({ url: v })}
                        />

                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Credencial (Opcional)
                            </label>
                            <select
                                value={
                                    config.credential_id
                                        ? String(config.credential_id)
                                        : ''
                                }
                                onChange={(e) =>
                                    updateConfig({
                                        credential_id: e.target.value
                                            ? Number(e.target.value)
                                            : null,
                                    })
                                }
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                <option value="">— Ninguna —</option>
                                {credentials.map((cred) => (
                                    <option key={cred.id} value={cred.id}>
                                        {cred.name} ({cred.type})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Headers (Encabezados JSON)
                            </label>
                            <textarea
                                rows={3}
                                value={headersText}
                                onChange={(e) =>
                                    handleJsonConfigChange(
                                        'headers',
                                        e.target.value,
                                        setHeadersText
                                    )
                                }
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-2.5 py-1.5 font-mono text-[11px] text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Body (Cuerpo JSON)
                            </label>
                            <textarea
                                rows={5}
                                value={bodyText}
                                onChange={(e) =>
                                    handleJsonConfigChange(
                                        'body',
                                        e.target.value,
                                        setBodyText
                                    )
                                }
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-2.5 py-1.5 font-mono text-[11px] text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            />
                        </div>

                        {jsonError && (
                            <p className="text-[11px] text-rose-600">{jsonError}</p>
                        )}
                    </div>
                )}
            </div>
        </aside>
    );
}

interface InspectorInputProps {
    label: string;
    value: string;
    placeholder?: string;
    onChange: (value: string) => void;
}

function InspectorInput({
    label,
    value,
    placeholder,
    onChange,
}: InspectorInputProps) {
    return (
        <div>
            <label className="block font-medium text-terrazzo-700 mb-1">
                {label}
            </label>
            <input
                type="text"
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 font-mono text-xs text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
            />
        </div>
    );
}
