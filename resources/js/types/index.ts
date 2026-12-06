export type DealStageValue = 'lead' | 'contacted' | 'proposal' | 'won' | 'lost';

export interface DealStageOption {
    value: DealStageValue;
    label: string;
}

export interface User {
    id: number;
    name: string;
    email: string;
    current_workspace_id: number | null;
}

export interface Workspace {
    id: number;
    owner_id: number;
    name: string;
    slug: string;
    settings: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

export interface Contact {
    id: number;
    workspace_id: number;
    first_name: string;
    last_name: string | null;
    email: string | null;
    phone: string | null;
    company: string | null;
    job_title: string | null;
    source: string;
    tags: string[];
    custom_fields: Record<string, unknown>;
    deals_count?: number;
    created_at: string;
    updated_at: string;
}

export interface ContactSummary {
    id: number;
    first_name: string;
    last_name: string | null;
    email: string | null;
    company: string | null;
}

export interface Deal {
    id: number;
    workspace_id: number;
    contact_id: number | null;
    owner_id: number | null;
    title: string;
    value: string;
    currency: string;
    stage: DealStageValue;
    position: number;
    expected_close_date: string | null;
    closed_at: string | null;
    metadata: Record<string, unknown>;
    contact?: ContactSummary | null;
    created_at: string;
    updated_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export type StageTotals = Record<
    DealStageValue,
    {
        count: number;
        value: number;
    }
>;

export type WorkflowNodeType =
    | 'webhook_trigger'
    | 'create_contact'
    | 'create_deal'
    | 'condition'
    | 'http_request';

export interface WorkflowNodeData extends Record<string, unknown> {
    label: string;
    config?: Record<string, unknown>;
}

export interface WorkflowNode {
    id: string;
    type: WorkflowNodeType | string;
    position: { x: number; y: number };
    data: WorkflowNodeData;
}

export interface WorkflowEdge {
    id: string;
    source: string;
    target: string;
    sourceHandle?: string | null;
    targetHandle?: string | null;
}

export interface WorkflowDefinition {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
}

export interface Workflow {
    id: number;
    workspace_id?: number;
    name: string;
    description?: string | null;
    webhook_token: string;
    webhook_url?: string;
    is_active: boolean;
    trigger_type?: string;
    definition: WorkflowDefinition;
    last_executed_at: string | null;
}

export interface WorkflowListItem {
    id: number;
    name: string;
    description: string | null;
    webhook_token: string;
    webhook_url: string;
    is_active: boolean;
    nodes_count: number;
    executions_count: number;
    last_executed_at: string | null;
    latest_status: WorkflowExecutionStatus | null;
    updated_at: string | null;
}

export type WorkflowExecutionStatus =
    | 'pending'
    | 'running'
    | 'completed'
    | 'failed'
    | 'cancelled';

export interface StepLog {
    node_id: string;
    node_type: string;
    label: string;
    status: 'success' | 'failed' | 'skipped';
    started_at: string;
    finished_at: string;
    duration_ms: number;
    output: Record<string, unknown>;
    error: string | null;
}

export interface WorkflowExecution {
    id: number;
    workflow_id: number;
    status: WorkflowExecutionStatus;
    trigger_type: string;
    trigger_payload?: Record<string, unknown>;
    step_logs?: StepLog[];
    error_message?: string | null;
    duration_ms: number | null;
    started_at?: string | null;
    finished_at?: string | null;
    created_at: string;
    workflow?: {
        id: number;
        name: string;
    };
}

export interface CredentialSummary {
    id: number;
    name: string;
    type: 'bearer_token' | 'api_key' | 'basic_auth' | 'webhook_secret';
}

export interface Credential {
    id: number;
    workspace_id: number;
    name: string;
    type: 'bearer_token' | 'api_key' | 'basic_auth' | 'webhook_secret';
    metadata: Record<string, unknown>;
    last_used_at: string | null;
    created_at: string;
}

export interface WorkspaceSummary {
    id: number;
    name: string;
    slug: string;
}

export interface SharedPageProps {
    appName: string;
    appDomain: string;
    appUrl: string;
    auth: {
        user: User | null;
        currentWorkspace: WorkspaceSummary | null;
        workspaces: WorkspaceSummary[];
    };
    dealStages: DealStageOption[];
    flash: {
        success: string | null;
        error: string | null;
    };
    [key: string]: unknown;
}
