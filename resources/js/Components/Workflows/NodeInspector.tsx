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
    { value: 'equals', label: 'Equals (==)' },
    { value: 'not_equals', label: 'Not Equals (!=)' },
    { value: 'greater_than', label: 'Greater Than (>)' },
    { value: 'greater_than_or_equal', label: 'Greater or Equal (>=)' },
    { value: 'less_than', label: 'Less Than (<)' },
    { value: 'less_than_or_equal', label: 'Less or Equal (<=)' },
    { value: 'contains', label: 'Contains' },
    { value: 'not_contains', label: 'Not Contains' },
    { value: 'starts_with', label: 'Starts With' },
    { value: 'ends_with', label: 'Ends With' },
    { value: 'is_empty', label: 'Is Empty' },
    { value: 'is_not_empty', label: 'Is Not Empty' },
    { value: 'in', label: 'In List (comma separated)' },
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
                        Node Inspector
                    </h3>
                    <p className="text-xs text-terrazzo-600 leading-relaxed">
                        Select any node on the canvas to configure its parameters,
                        expressions (<code className="text-terracotta-700">{'{{trigger.*}}'}</code>{' '}
                        or <code className="text-terracotta-700">{'{{steps.node_1.*}}'}</code>),
                        and credentials.
                    </p>
                </div>

                <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-50 p-3.5 text-[11px] text-terrazzo-600 space-y-1.5">
                    <div className="font-semibold text-terracotta-700">Canvas Tips</div>
                    <div>• Drag from right handle to left handle to connect nodes.</div>
                    <div>
                        • Condition nodes expose <span className="text-sage-700 font-semibold">true</span>{' '}
                        and <span className="text-rose-600 font-semibold">false</span> branch handles.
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
            setJsonError(`Invalid JSON in ${field}`);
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
                    title="Delete node"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>

            <div className="p-4 space-y-4 text-xs">
                <div>
                    <label className="block font-medium text-terrazzo-700 mb-1">
                        Node Label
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
                            Public Webhook Endpoint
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
                                    Copied URL
                                </>
                            ) : (
                                <>
                                    <Copy className="h-3.5 w-3.5" />
                                    Copy Webhook URL
                                </>
                            )}
                        </button>
                        <p className="text-[11px] text-terrazzo-600">
                            Payload fields are available in downstream nodes as{' '}
                            <code className="text-terracotta-700">{'{{trigger.field}}'}</code>.
                        </p>
                    </div>
                )}

                {nodeType === 'create_contact' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <InspectorInput
                            label="Email"
                            value={String(config.email ?? '')}
                            placeholder="{{trigger.email}}"
                            onChange={(v) => updateConfig({ email: v })}
                        />
                        <InspectorInput
                            label="First Name"
                            value={String(config.first_name ?? '')}
                            placeholder="{{trigger.first_name}}"
                            onChange={(v) => updateConfig({ first_name: v })}
                        />
                        <InspectorInput
                            label="Last Name"
                            value={String(config.last_name ?? '')}
                            placeholder="{{trigger.last_name}}"
                            onChange={(v) => updateConfig({ last_name: v })}
                        />
                        <InspectorInput
                            label="Company"
                            value={String(config.company ?? '')}
                            placeholder="{{trigger.company}}"
                            onChange={(v) => updateConfig({ company: v })}
                        />
                        <InspectorInput
                            label="Phone"
                            value={String(config.phone ?? '')}
                            placeholder="{{trigger.phone}}"
                            onChange={(v) => updateConfig({ phone: v })}
                        />
                        <InspectorInput
                            label="Tags (comma separated)"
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
                            Output available at{' '}
                            <code className="text-terracotta-700">{`{{steps.${selectedNode.id}.id}}`}</code>
                        </p>
                    </div>
                )}

                {nodeType === 'create_deal' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <InspectorInput
                            label="Deal Title *"
                            value={String(config.title ?? '')}
                            placeholder="{{trigger.company}} Enterprise Deal"
                            onChange={(v) => updateConfig({ title: v })}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <InspectorInput
                                label="Value"
                                value={String(config.value ?? '{{trigger.amount}}')}
                                placeholder="{{trigger.amount}}"
                                onChange={(v) => updateConfig({ value: v })}
                            />
                            <InspectorInput
                                label="Currency"
                                value={String(config.currency ?? 'USD')}
                                placeholder="USD"
                                onChange={(v) => updateConfig({ currency: v })}
                            />
                        </div>
                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Kanban Stage
                            </label>
                            <select
                                value={String(config.stage ?? 'lead')}
                                onChange={(e) => updateConfig({ stage: e.target.value })}
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                <option value="lead">Lead</option>
                                <option value="contacted">Contacted</option>
                                <option value="proposal">Proposal</option>
                                <option value="won">Won</option>
                                <option value="lost">Lost</option>
                            </select>
                        </div>
                        <InspectorInput
                            label="Contact ID (Optional)"
                            value={String(config.contact_id ?? '')}
                            placeholder="{{steps.node_1.id}}"
                            onChange={(v) => updateConfig({ contact_id: v })}
                        />
                        <p className="text-[11px] text-terrazzo-600">
                            Output available at{' '}
                            <code className="text-ochre-700">{`{{steps.${selectedNode.id}.id}}`}</code>
                        </p>
                    </div>
                )}

                {nodeType === 'condition' && (
                    <div className="space-y-3 pt-2 border-t border-terrazzo-200">
                        <InspectorInput
                            label="Left Operand"
                            value={String(config.left ?? '')}
                            placeholder="{{trigger.amount}}"
                            onChange={(v) => updateConfig({ left: v })}
                        />

                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Operator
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
                            label="Right Operand"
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
                                    Method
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
                                    label="Timeout (s)"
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
                                Credential (Optional)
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
                                <option value="">— None —</option>
                                {credentials.map((cred) => (
                                    <option key={cred.id} value={cred.id}>
                                        {cred.name} ({cred.type})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block font-medium text-terrazzo-700 mb-1">
                                Headers (JSON)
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
                                Body (JSON)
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
