import { Handle, Node, NodeProps, Position } from '@xyflow/react';
import { Briefcase, GitFork, Globe, UserPlus, Webhook } from 'lucide-react';
import { WorkflowNodeData } from '@/types';

type FlowNode = Node<WorkflowNodeData>;

export function WebhookTriggerNode({
    id,
    data,
    selected,
}: NodeProps<FlowNode>) {
    return (
        <div
            className={`w-60 rounded-2xl border bg-white shadow-md transition-all ${
                selected
                    ? 'border-cobalt-500 ring-2 ring-cobalt-200'
                    : 'border-terrazzo-300'
            }`}
        >
            <div className="px-3.5 py-2.5 border-b border-terrazzo-200 flex items-center gap-2.5 bg-cobalt-50 rounded-t-2xl">
                <div className="h-7 w-7 rounded-lg bg-cobalt-100 text-cobalt-700 flex items-center justify-center shrink-0">
                    <Webhook className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-semibold text-terrazzo-900 truncate">
                        {data.label || 'Disparador Webhook'}
                    </div>
                    <div className="text-[10px] text-cobalt-700 font-mono">
                        {id} · disparador
                    </div>
                </div>
            </div>
            <div className="px-3.5 py-2.5 text-[11px] text-terrazzo-600">
                Recibe carga útil JSON vía POST webhook
            </div>

            <Handle
                type="source"
                position={Position.Right}
                className="!h-3 !w-3 !bg-cobalt-500 !border-2 !border-white"
            />
        </div>
    );
}

export function CreateContactNode({
    id,
    data,
    selected,
}: NodeProps<FlowNode>) {
    const config = data.config ?? {};
    const emailPreview =
        typeof config.email === 'string' && config.email
            ? config.email
            : 'Sin correo mapeado';

    return (
        <div
            className={`w-64 rounded-2xl border bg-white shadow-md transition-all ${
                selected
                    ? 'border-terracotta-500 ring-2 ring-terracotta-200'
                    : 'border-terrazzo-300'
            }`}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!h-3 !w-3 !bg-terrazzo-500 !border-2 !border-white"
            />

            <div className="px-3.5 py-2.5 border-b border-terrazzo-200 flex items-center gap-2.5 bg-terracotta-50 rounded-t-2xl">
                <div className="h-7 w-7 rounded-lg bg-terracotta-100 text-terracotta-700 flex items-center justify-center shrink-0">
                    <UserPlus className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-semibold text-terrazzo-900 truncate">
                        {data.label || 'Crear Contacto'}
                    </div>
                    <div className="text-[10px] text-terracotta-700 font-mono">
                        {id} · create_contact
                    </div>
                </div>
            </div>
            <div className="px-3.5 py-2.5 text-[11px] text-terrazzo-600 truncate">
                Correo: <span className="text-terrazzo-900 font-mono">{emailPreview}</span>
            </div>

            <Handle
                type="source"
                position={Position.Right}
                className="!h-3 !w-3 !bg-terracotta-500 !border-2 !border-white"
            />
        </div>
    );
}

export function CreateDealNode({
    id,
    data,
    selected,
}: NodeProps<FlowNode>) {
    const config = data.config ?? {};
    const titlePreview =
        typeof config.title === 'string' && config.title
            ? config.title
            : 'Nuevo Deal (Trato)';
    const stagePreview = String(config.stage ?? 'lead');

    return (
        <div
            className={`w-64 rounded-2xl border bg-white shadow-md transition-all ${
                selected
                    ? 'border-ochre-500 ring-2 ring-ochre-200'
                    : 'border-terrazzo-300'
            }`}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!h-3 !w-3 !bg-terrazzo-500 !border-2 !border-white"
            />

            <div className="px-3.5 py-2.5 border-b border-terrazzo-200 flex items-center gap-2.5 bg-ochre-50 rounded-t-2xl">
                <div className="h-7 w-7 rounded-lg bg-ochre-100 text-ochre-700 flex items-center justify-center shrink-0">
                    <Briefcase className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-semibold text-terrazzo-900 truncate">
                        {data.label || 'Crear Deal (Oportunidad)'}
                    </div>
                    <div className="text-[10px] text-ochre-700 font-mono">
                        {id} · create_deal
                    </div>
                </div>
            </div>
            <div className="px-3.5 py-2.5 text-[11px] text-terrazzo-600 flex items-center justify-between gap-2">
                <span className="truncate font-mono text-terrazzo-900">{titlePreview}</span>
                <span className="px-1.5 py-0.5 rounded bg-ochre-50 border border-ochre-200 text-ochre-700 text-[10px] uppercase shrink-0">
                    {stagePreview}
                </span>
            </div>

            <Handle
                type="source"
                position={Position.Right}
                className="!h-3 !w-3 !bg-ochre-500 !border-2 !border-white"
            />
        </div>
    );
}

export function ConditionNode({
    id,
    data,
    selected,
}: NodeProps<FlowNode>) {
    const config = data.config ?? {};
    const left = String(config.left ?? '?');
    const operator = String(config.operator ?? 'equals');
    const right = String(config.right ?? '?');

    return (
        <div
            className={`w-64 rounded-2xl border bg-white shadow-md transition-all ${
                selected
                    ? 'border-ochre-500 ring-2 ring-ochre-200'
                    : 'border-terrazzo-300'
            }`}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!h-3 !w-3 !bg-terrazzo-500 !border-2 !border-white"
            />

            <div className="px-3.5 py-2.5 border-b border-terrazzo-200 flex items-center gap-2.5 bg-ochre-50 rounded-t-2xl">
                <div className="h-7 w-7 rounded-lg bg-ochre-100 text-ochre-700 flex items-center justify-center shrink-0">
                    <GitFork className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-semibold text-terrazzo-900 truncate">
                        {data.label || 'Condición'}
                    </div>
                    <div className="text-[10px] text-ochre-700 font-mono">
                        {id} · condition
                    </div>
                </div>
            </div>

            <div className="px-3.5 py-2.5 text-[11px] text-terrazzo-800 space-y-2">
                <div className="font-mono text-[10px] bg-terrazzo-50 rounded-lg px-2 py-1 border border-terrazzo-200 truncate">
                    {left} <span className="text-terracotta-600 font-semibold">{operator}</span> {right}
                </div>
                <div className="flex items-center justify-end gap-4 text-[10px] pr-1">
                    <span className="text-sage-700 font-semibold">true (sí)</span>
                    <span className="text-rose-600 font-semibold">false (no)</span>
                </div>
            </div>

            <Handle
                type="source"
                id="true"
                position={Position.Right}
                style={{ top: '38%' }}
                className="!h-3 !w-3 !bg-sage-500 !border-2 !border-white"
            />
            <Handle
                type="source"
                id="false"
                position={Position.Right}
                style={{ top: '76%' }}
                className="!h-3 !w-3 !bg-rose-500 !border-2 !border-white"
            />
        </div>
    );
}

export function HttpRequestNode({
    id,
    data,
    selected,
}: NodeProps<FlowNode>) {
    const config = data.config ?? {};
    const method = String(config.method ?? 'POST').toUpperCase();
    const url = typeof config.url === 'string' && config.url ? config.url : 'https://...';

    return (
        <div
            className={`w-64 rounded-2xl border bg-white shadow-md transition-all ${
                selected
                    ? 'border-sage-500 ring-2 ring-sage-200'
                    : 'border-terrazzo-300'
            }`}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!h-3 !w-3 !bg-terrazzo-500 !border-2 !border-white"
            />

            <div className="px-3.5 py-2.5 border-b border-terrazzo-200 flex items-center gap-2.5 bg-sage-50 rounded-t-2xl">
                <div className="h-7 w-7 rounded-lg bg-sage-100 text-sage-700 flex items-center justify-center shrink-0">
                    <Globe className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-semibold text-terrazzo-900 truncate">
                        {data.label || 'Petición HTTP'}
                    </div>
                    <div className="text-[10px] text-sage-700 font-mono">
                        {id} · http_request
                    </div>
                </div>
            </div>
            <div className="px-3.5 py-2.5 text-[11px] text-terrazzo-700 flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-sage-100 text-sage-700 font-mono text-[10px] font-semibold">
                    {method}
                </span>
                <span className="truncate font-mono text-[10px] text-terrazzo-600">
                    {url}
                </span>
            </div>

            <Handle
                type="source"
                position={Position.Right}
                className="!h-3 !w-3 !bg-sage-500 !border-2 !border-white"
            />
        </div>
    );
}

export const WORKFLOW_NODE_TYPES = {
    webhook_trigger: WebhookTriggerNode,
    create_contact: CreateContactNode,
    create_deal: CreateDealNode,
    condition: ConditionNode,
    http_request: HttpRequestNode,
};
