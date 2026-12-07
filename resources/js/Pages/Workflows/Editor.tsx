import { useCallback, useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    addEdge,
    Background,
    Connection,
    Controls,
    Edge,
    MiniMap,
    Node,
    ReactFlow,
    useEdgesState,
    useNodesState,
} from '@xyflow/react';
import {
    Activity,
    ArrowLeft,
    Briefcase,
    GitFork,
    Globe,
    Power,
    RefreshCw,
    Save,
    UserPlus,
    Webhook,
} from 'lucide-react';
import { WORKFLOW_NODE_TYPES } from '@/Components/Workflows/CustomNodes';
import ExecutionLogsPanel from '@/Components/Workflows/ExecutionLogsPanel';
import NodeInspector from '@/Components/Workflows/NodeInspector';
import AppLayout from '@/Layouts/AppLayout';
import {
    CredentialSummary,
    Workflow,
    WorkflowExecution,
    WorkflowNodeData,
    WorkflowNodeType,
} from '@/types';

interface WorkflowEditorProps {
    workflow: Workflow;
    credentials: CredentialSummary[];
    executions: WorkflowExecution[];
}

const NODE_PALETTE: Array<{
    type: WorkflowNodeType;
    label: string;
    description: string;
    icon: typeof Webhook;
    defaultConfig: Record<string, unknown>;
}> = [
    {
        type: 'webhook_trigger',
        label: 'Webhook Trigger (Disparador)',
        description: 'Inicia el flujo al recibir un POST',
        icon: Webhook,
        defaultConfig: {},
    },
    {
        type: 'create_contact',
        label: 'Crear Contacto',
        description: 'Crea o actualiza un contacto CRM',
        icon: UserPlus,
        defaultConfig: {
            email: '{{trigger.email}}',
            first_name: '{{trigger.first_name}}',
            last_name: '{{trigger.last_name}}',
            company: '{{trigger.company}}',
            source: 'webhook',
            tags: ['webhook-lead'],
        },
    },
    {
        type: 'create_deal',
        label: 'Crear Deal (Oportunidad)',
        description: 'Crea una tarjeta en el Kanban',
        icon: Briefcase,
        defaultConfig: {
            title: '{{trigger.company}} Deal',
            value: '{{trigger.amount}}',
            currency: 'USD',
            stage: 'lead',
            contact_id: '{{steps.node_1.id}}',
        },
    },
    {
        type: 'condition',
        label: 'Condición',
        description: 'Bifurca según regla true (sí) / false (no)',
        icon: GitFork,
        defaultConfig: {
            left: '{{trigger.amount}}',
            operator: 'greater_than',
            right: 1000,
        },
    },
    {
        type: 'http_request',
        label: 'HTTP Request (Petición HTTP)',
        description: 'Llama a Slack, Discord o cualquier API',
        icon: Globe,
        defaultConfig: {
            method: 'POST',
            url: 'https://httpbin.org/post',
            headers: { 'Content-Type': 'application/json' },
            body: {
                contact_id: '{{steps.node_1.id}}',
                email: '{{steps.node_1.email}}',
            },
        },
    },
];

function styleEdge(edge: Edge): Edge {
    const handle = edge.sourceHandle;
    if (handle === 'true') {
        return {
            ...edge,
            label: 'true',
            animated: true,
            style: { stroke: '#4F795B', strokeWidth: 2 },
        };
    }

    if (handle === 'false') {
        return {
            ...edge,
            label: 'false',
            animated: true,
            style: { stroke: '#E11D48', strokeWidth: 2 },
        };
    }

    return {
        ...edge,
        animated: true,
        style: { stroke: '#C85A32', strokeWidth: 2 },
    };
}

export default function WorkflowEditor({
    workflow,
    credentials,
    executions,
}: WorkflowEditorProps) {
    const initialNodes: Node<WorkflowNodeData>[] = useMemo(
        () =>
            (workflow.definition?.nodes ?? []).map((n) => ({
                id: n.id,
                type: n.type,
                position: n.position,
                data: n.data,
            })),
        [workflow.id]
    );

    const initialEdges: Edge[] = useMemo(
        () =>
            (workflow.definition?.edges ?? []).map((e) =>
                styleEdge({
                    id: e.id,
                    source: e.source,
                    target: e.target,
                    sourceHandle: e.sourceHandle ?? undefined,
                    targetHandle: e.targetHandle ?? undefined,
                })
            ),
        [workflow.id]
    );

    const [name, setName] = useState(workflow.name);
    const [isActive, setIsActive] = useState(workflow.is_active);
    const [nodes, setNodes, onNodesChange] = useNodesState<Node<WorkflowNodeData>>(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges);
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
        initialNodes[0]?.id ?? null
    );
    const [saving, setSaving] = useState(false);
    const [logsOpen, setLogsOpen] = useState(false);

    const selectedNode = useMemo(
        () => nodes.find((n) => n.id === selectedNodeId) ?? null,
        [nodes, selectedNodeId]
    );

    const onConnect = useCallback(
        (connection: Connection) => {
            setEdges((eds) =>
                addEdge(
                    styleEdge({
                        id: `e-${connection.source}-${connection.sourceHandle ?? 'out'}-${connection.target}-${Date.now()}`,
                        source: connection.source,
                        target: connection.target,
                        sourceHandle: connection.sourceHandle ?? undefined,
                        targetHandle: connection.targetHandle ?? undefined,
                    }),
                    eds
                )
            );
        },
        [setEdges]
    );

    const addNodeToCanvas = (paletteItem: (typeof NODE_PALETTE)[number]) => {
        const prefix = paletteItem.type === 'webhook_trigger' ? 'trigger' : 'node';
        let counter = 1;
        while (nodes.some((n) => n.id === `${prefix}_${counter}`)) {
            counter++;
        }

        const newId = `${prefix}_${counter}`;
        const lastNode = nodes[nodes.length - 1];
        const position = lastNode
            ? { x: lastNode.position.x + 280, y: lastNode.position.y }
            : { x: 100, y: 160 };

        const newNode: Node<WorkflowNodeData> = {
            id: newId,
            type: paletteItem.type,
            position,
            data: {
                label: paletteItem.label,
                config: structuredClone(paletteItem.defaultConfig),
            },
        };

        setNodes((prev) => [...prev, newNode]);
        setSelectedNodeId(newId);
    };

    const handleUpdateNode = (
        nodeId: string,
        updater: (data: WorkflowNodeData) => WorkflowNodeData
    ) => {
        setNodes((prev) =>
            prev.map((node) =>
                node.id === nodeId ? { ...node, data: updater(node.data) } : node
            )
        );
    };

    const handleDeleteNode = (nodeId: string) => {
        setNodes((prev) => prev.filter((n) => n.id !== nodeId));
        setEdges((prev) =>
            prev.filter((e) => e.source !== nodeId && e.target !== nodeId)
        );
        if (selectedNodeId === nodeId) {
            setSelectedNodeId(null);
        }
    };

    const handleSave = () => {
        setSaving(true);

        const definition = {
            nodes: nodes.map((n) => ({
                id: n.id,
                type: n.type ?? 'create_contact',
                position: {
                    x: Math.round(n.position.x),
                    y: Math.round(n.position.y),
                },
                data: n.data,
            })),
            edges: edges.map((e) => ({
                id: e.id,
                source: e.source,
                target: e.target,
                sourceHandle: e.sourceHandle ?? null,
                targetHandle: e.targetHandle ?? null,
            })),
        };

        const payload = {
            name,
            description: workflow.description ?? null,
            is_active: isActive,
            definition,
        } as unknown as Parameters<typeof router.put>[1];

        router.put(`/workflows/${workflow.id}`, payload, {
            preserveScroll: true,
            onFinish: () => setSaving(false),
        });
    };

    return (
        <AppLayout
            title="Estudio de Flujos (Workflow Studio)"
            fullBleed
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href="/workflows"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-terrazzo-300 bg-white hover:bg-terrazzo-100 px-3 py-1.5 text-xs text-terrazzo-800"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Todos los Flujos
                    </Link>

                    <button
                        type="button"
                        onClick={() => setLogsOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-terrazzo-300 bg-white hover:bg-terrazzo-100 px-3 py-1.5 text-xs text-terrazzo-800"
                    >
                        <Activity className="h-3.5 w-3.5 text-terracotta-500" />
                        Pruebas y Logs ({executions.length})
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm"
                    >
                        <Save className="h-3.5 w-3.5" />
                        {saving ? 'Guardando...' : 'Guardar Flujo'}
                    </button>
                </div>
            }
        >
            <Head title={`${name} — Estudio de Flujos`} />

            <div className="px-6 py-3 border-b border-terrazzo-200 bg-terrazzo-100/70 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="bg-white border border-terrazzo-300 rounded-xl px-3 py-1.5 text-sm font-medium text-terrazzo-900 focus:border-terracotta-500 focus:outline-none w-72"
                    />
                    <button
                        type="button"
                        onClick={() => setIsActive((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            isActive
                                ? 'bg-sage-50 text-sage-700 border-sage-200'
                                : 'bg-white text-terrazzo-600 border-terrazzo-300'
                        }`}
                    >
                        <Power className="h-3.5 w-3.5" />
                        {isActive ? 'Activo' : 'Pausado'}
                    </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-terrazzo-700">
                    <span className="font-mono bg-white border border-terrazzo-200 px-2.5 py-1 rounded-lg">
                        {workflow.webhook_token}
                    </span>
                    <button
                        type="button"
                        onClick={() =>
                            router.post(
                                `/workflows/${workflow.id}/regenerate-token`,
                                {},
                                { preserveScroll: true }
                            )
                        }
                        className="p-1.5 rounded-lg border border-terrazzo-300 bg-white hover:bg-terrazzo-100 text-terrazzo-700"
                        title="Regenerar token del webhook"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            <div className="flex-1 flex min-h-[600px] overflow-hidden">
                <aside className="w-60 shrink-0 border-r border-terrazzo-200 bg-white/85 p-4 space-y-3 overflow-y-auto">
                    <div className="text-xs font-semibold uppercase tracking-wider text-terrazzo-600">
                        Agregar Nodos
                    </div>
                    <div className="space-y-2">
                        {NODE_PALETTE.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.type}
                                    type="button"
                                    onClick={() => addNodeToCanvas(item)}
                                    className="w-full text-left rounded-xl border border-terrazzo-200 bg-terrazzo-50/70 hover:border-terracotta-300 hover:bg-terracotta-50/50 p-3 transition-all flex items-start gap-2.5"
                                >
                                    <div className="h-7 w-7 rounded-lg bg-white border border-terrazzo-200 text-terracotta-600 flex items-center justify-center shrink-0 mt-0.5">
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs font-medium text-terrazzo-900">
                                            {item.label}
                                        </div>
                                        <div className="text-[11px] text-terrazzo-600 leading-snug">
                                            {item.description}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <div className="flex-1 bg-terrazzo-50 relative">
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        nodeTypes={WORKFLOW_NODE_TYPES}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                        onPaneClick={() => setSelectedNodeId(null)}
                        fitView
                        deleteKeyCode={['Backspace', 'Delete']}
                    >
                        <Background color="#D4C7B4" gap={22} />
                        <Controls />
                        <MiniMap
                            nodeColor="#C85A32"
                            maskColor="rgba(250, 247, 242, 0.78)"
                            className="!bg-white !border !border-terrazzo-300 !rounded-xl"
                        />
                    </ReactFlow>
                </div>

                <NodeInspector
                    selectedNode={selectedNode}
                    webhookUrl={
                        workflow.webhook_url ??
                        `${window.location.origin}/api/webhooks/${workflow.webhook_token}`
                    }
                    credentials={credentials}
                    onUpdateNode={handleUpdateNode}
                    onDeleteNode={handleDeleteNode}
                />
            </div>

            <ExecutionLogsPanel
                isOpen={logsOpen}
                workflowId={workflow.id}
                executions={executions}
                onClose={() => setLogsOpen(false)}
            />
        </AppLayout>
    );
}
