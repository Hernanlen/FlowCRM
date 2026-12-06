import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    BookOpen,
    Briefcase,
    Check,
    Copy,
    Database,
    GitBranch,
    GitFork,
    Globe,
    Kanban,
    KeyRound,
    Layers,
    LogIn,
    Sparkles,
    Terminal,
    UserPlus,
    Users,
    Webhook,
} from 'lucide-react';
import { SharedPageProps } from '@/types';

interface WelcomeProps {
    isAuthenticated: boolean;
}

export default function Welcome({ isAuthenticated }: WelcomeProps) {
    const { appName, appDomain } = usePage<SharedPageProps>().props;
    const [copiedCurl, setCopiedCurl] = useState(false);

    const sampleCurl = `curl -X POST https://${appDomain}/api/webhooks/<webhook_token> \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "elena@acme.io",
    "first_name": "Elena",
    "last_name": "Rostova",
    "company": "Acme Cloud",
    "amount": 2500
  }'`;

    const handleCopyCurl = async () => {
        await navigator.clipboard.writeText(sampleCurl);
        setCopiedCurl(true);
        setTimeout(() => setCopiedCurl(false), 1800);
    };

    return (
        <div className="min-h-screen text-terrazzo-900 flex flex-col">
            <Head title={`${appName} — Guía Principal y Uso`} />

            <header className="sticky top-0 z-30 border-b border-terrazzo-200 bg-terrazzo-50/85 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-terracotta-500 text-white flex items-center justify-center shadow-sm">
                            <GitBranch className="h-4 w-4" />
                        </div>
                        <div>
                            <span className="font-semibold text-terrazzo-900 tracking-tight block leading-none">
                                {appName}
                            </span>
                            <span className="text-[10px] font-mono text-terracotta-600">
                                {appDomain}
                            </span>
                        </div>
                    </div>

                    <nav className="flex items-center gap-3 text-xs">
                        <a
                            href="#guia-uso"
                            className="hidden sm:inline-block text-terrazzo-700 hover:text-terrazzo-900 transition-colors px-2 py-1"
                        >
                            Cómo funciona
                        </a>
                        <a
                            href="#nodos-motor"
                            className="hidden sm:inline-block text-terrazzo-700 hover:text-terrazzo-900 transition-colors px-2 py-1"
                        >
                            Nodos y Webhooks
                        </a>
                        {isAuthenticated ? (
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 px-4 py-2 font-medium text-white shadow-sm transition-all"
                            >
                                Ir al Dashboard
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-terrazzo-300 bg-white hover:bg-terrazzo-100 px-3.5 py-2 font-medium text-terrazzo-800 transition-colors"
                                >
                                    <LogIn className="h-3.5 w-3.5 text-terracotta-500" />
                                    Iniciar Sesión
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 px-4 py-2 font-medium text-white shadow-sm transition-all"
                                >
                                    Crear Workspace
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-12">
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                    <div className="lg:col-span-2 rounded-3xl border border-terrazzo-200 bg-white/90 p-8 md:p-10 flex flex-col justify-between gap-6 shadow-sm">
                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 rounded-full border border-terracotta-200 bg-terracotta-50 px-3 py-1 text-[11px] font-medium text-terracotta-700">
                                <Sparkles className="h-3.5 w-3.5 text-terracotta-500" />
                                CRM Kanban + Motor de Automatización Visual · Terrazzo Edition
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold text-terrazzo-900 tracking-tight leading-tight">
                                Gestiona tu embudo comercial y automatiza cada lead en tiempo real.
                            </h1>
                            <p className="text-sm md:text-base text-terrazzo-700 leading-relaxed max-w-2xl">
                                <strong className="text-terrazzo-900">{appName}</strong> une un CRM multi-workspace (Contactos + Tablero Kanban de Deals) con un editor visual de flujos estilo Zapier/n8n impulsado por <span className="font-medium text-terracotta-600">Laravel 11</span>, <span className="font-medium text-cobalt-600">React Flow</span>, <span className="font-medium text-sage-600">PostgreSQL JSONB</span> y <span className="font-medium text-ochre-600">Redis</span>.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Link
                                href={isAuthenticated ? '/dashboard' : '/login'}
                                className="inline-flex items-center gap-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all"
                            >
                                {isAuthenticated ? 'Abrir Command Center' : 'Entrar al Workspace Demo'}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2 rounded-xl border border-terrazzo-300 bg-terrazzo-50 hover:bg-terrazzo-100 px-5 py-3 text-sm font-medium text-terrazzo-800 transition-colors"
                            >
                                <UserPlus className="h-4 w-4 text-terracotta-500" />
                                Registrar Nuevo Workspace
                            </Link>
                        </div>
                    </div>

                    <aside className="rounded-3xl border border-terrazzo-200 bg-terrazzo-100/80 backdrop-blur-md p-6 flex flex-col justify-between gap-5 shadow-sm">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-terracotta-700">
                                <BookOpen className="h-4 w-4" />
                                Acceso Rápido e Indicaciones
                            </div>
                            <p className="text-xs text-terrazzo-700 leading-relaxed">
                                Inicia sesión con el workspace precargado o crea uno propio para aislar tus contactos, deals y flujos.
                            </p>

                            <div className="rounded-2xl border border-terrazzo-200 bg-white p-4 space-y-2 text-xs">
                                <div className="text-[11px] uppercase tracking-wider text-terrazzo-500">
                                    Credenciales Demo
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-terrazzo-600">Usuario:</span>
                                    <code className="text-terracotta-700 font-semibold">admin@flowcrm.local</code>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-terrazzo-600">Clave:</span>
                                    <code className="text-terracotta-700 font-semibold">password</code>
                                </div>
                                <div className="flex items-center justify-between pt-1 border-t border-terrazzo-200">
                                    <span className="text-terrazzo-600">Dominio:</span>
                                    <code className="text-cobalt-600 font-semibold">{appDomain}</code>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-terrazzo-600">
                                Módulos incluidos
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <ModulePill icon={<Users className="h-3.5 w-3.5 text-cobalt-600" />} label="Contacts JSONB" />
                                <ModulePill icon={<Kanban className="h-3.5 w-3.5 text-terracotta-600" />} label="Kanban Deals" />
                                <ModulePill icon={<GitBranch className="h-3.5 w-3.5 text-ochre-600" />} label="React Flow" />
                                <ModulePill icon={<KeyRound className="h-3.5 w-3.5 text-sage-600" />} label="AES Vault" />
                            </div>
                        </div>
                    </aside>
                </section>

                <section id="guia-uso" className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                        <div>
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta-600">
                                Guía Paso a Paso
                            </span>
                            <h2 className="text-2xl font-bold text-terrazzo-900 mt-1">
                                Cómo usar {appName} de principio a fin
                            </h2>
                        </div>
                        <span className="text-xs text-terrazzo-600">
                            Todo queda aislado por Workspace en PostgreSQL
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <UsageStepCard
                            step="01"
                            title="Configura tu Workspace y Contactos"
                            description="Crea contactos manualmente o vía automatización en /contacts. Guarda etiquetas, empresa y custom_fields dinámicos en PostgreSQL JSONB."
                            accent="border-t-cobalt-500"
                            icon={<Users className="h-5 w-5 text-cobalt-600" />}
                        />
                        <UsageStepCard
                            step="02"
                            title="Gestiona el Embudo Kanban"
                            description="En /deals arrastra oportunidades entre Lead, Contacted, Proposal, Won y Lost. La posición y fecha de cierre (closed_at) se persisten automáticamente."
                            accent="border-t-ochre-500"
                            icon={<Kanban className="h-5 w-5 text-ochre-600" />}
                        />
                        <UsageStepCard
                            step="03"
                            title="Diseña Flujos Visuales"
                            description="Abre el estudio en /workflows, añade nodos al lienzo de React Flow, conéctalos y mapea variables dinámicas como {{trigger.email}} o {{steps.node_1.id}}."
                            accent="border-t-terracotta-500"
                            icon={<GitBranch className="h-5 w-5 text-terracotta-600" />}
                        />
                        <UsageStepCard
                            step="04"
                            title="Ejecuta vía Webhook y Redis"
                            description="Activa el flujo y envía un POST a /api/webhooks/{token}. El worker en Redis ejecuta los nodos y guarda cada salida en step_logs."
                            accent="border-t-sage-500"
                            icon={<Activity className="h-5 w-5 text-sage-600" />}
                        />
                    </div>
                </section>

                <section id="nodos-motor" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    <div className="lg:col-span-2 rounded-2xl border border-terrazzo-200 bg-white/90 p-6 space-y-5 shadow-sm">
                        <div>
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta-600">
                                Motor Strategy Pattern
                            </span>
                            <h2 className="text-lg font-semibold text-terrazzo-900 mt-1">
                                Nodos Disponibles y Resolución de Variables
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <NodeDocCard
                                icon={<Webhook className="h-4 w-4 text-cobalt-600" />}
                                title="webhook_trigger"
                                summary="Punto de entrada público por UUID. Expone el payload entrante bajo {{trigger.*}}."
                            />
                            <NodeDocCard
                                icon={<UserPlus className="h-4 w-4 text-terracotta-600" />}
                                title="create_contact"
                                summary="Crea o actualiza contactos por email dentro del workspace y devuelve su ID en {{steps.<id>.id}}."
                            />
                            <NodeDocCard
                                icon={<Briefcase className="h-4 w-4 text-ochre-600" />}
                                title="create_deal"
                                summary="Inserta un trato en cualquier etapa del Kanban vinculándolo al contacto recién creado."
                            />
                            <NodeDocCard
                                icon={<GitFork className="h-4 w-4 text-terracotta-500" />}
                                title="condition"
                                summary="Evalúa reglas (equals, greater_than, contains, etc.) y enruta por salidas true o false."
                            />
                            <NodeDocCard
                                icon={<Globe className="h-4 w-4 text-sage-600" />}
                                title="http_request"
                                summary="Envía peticiones GET/POST/PUT/PATCH/DELETE a Slack, Discord o APIs con credenciales cifradas."
                            />
                            <NodeDocCard
                                icon={<Layers className="h-4 w-4 text-cobalt-600" />}
                                title="VariableResolver"
                                summary="Interpola {{trigger.amount}} o {{steps.node_1.email}} preservando tipos numéricos y JSON."
                            />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-terrazzo-200 bg-white/90 p-6 space-y-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Terminal className="h-4 w-4 text-terracotta-600" />
                                <h3 className="text-sm font-semibold text-terrazzo-900">
                                    Ejemplo Webhook (cURL)
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={handleCopyCurl}
                                className="inline-flex items-center gap-1 text-xs text-terrazzo-700 hover:text-terrazzo-900"
                            >
                                {copiedCurl ? (
                                    <>
                                        <Check className="h-3.5 w-3.5 text-sage-600" />
                                        Copiado
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copiar
                                    </>
                                )}
                            </button>
                        </div>

                        <pre className="rounded-xl bg-terrazzo-900 border border-terrazzo-800 p-3.5 text-[11px] font-mono text-terrazzo-100 overflow-x-auto leading-relaxed">
                            {sampleCurl}
                        </pre>

                        <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-50 p-3.5 space-y-2 text-xs">
                            <div className="flex items-center gap-2 font-medium text-terrazzo-900">
                                <Database className="h-4 w-4 text-sage-600" />
                                Infraestructura Cloud-Ready
                            </div>
                            <p className="text-terrazzo-700 leading-relaxed">
                                Listo para Render (<code className="text-terracotta-700">render.yaml</code>) y Railway (<code className="text-terracotta-700">railway.toml</code>) con dominio propio <code className="text-cobalt-700">{appDomain}</code>.
                            </p>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-terrazzo-200 bg-white/75 backdrop-blur-md px-6 py-6 text-xs text-terrazzo-600">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-semibold text-terrazzo-900">{appName}</span>
                        <span className="text-terrazzo-300">·</span>
                        <span className="font-mono text-terracotta-600">
                            https://{appDomain}
                        </span>
                        <span className="text-terrazzo-300">·</span>
                        <span>Laravel 11 · React · PostgreSQL JSONB · Redis</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link href="/login" className="hover:text-terrazzo-900 transition-colors">
                            Login
                        </Link>
                        <Link href="/register" className="hover:text-terrazzo-900 transition-colors">
                            Registro
                        </Link>
                        {isAuthenticated && (
                            <Link href="/dashboard" className="text-terracotta-600 hover:text-terracotta-700 font-medium transition-colors">
                                Dashboard
                            </Link>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
}

function ModulePill({ icon, label }: { icon: React.ReactNode; label: string }) {
    return (
        <div className="rounded-xl border border-terrazzo-200 bg-white px-3 py-2 flex items-center gap-2 text-terrazzo-800">
            {icon}
            <span className="truncate">{label}</span>
        </div>
    );
}

interface UsageStepCardProps {
    step: string;
    title: string;
    description: string;
    accent: string;
    icon: React.ReactNode;
}

function UsageStepCard({
    step,
    title,
    description,
    accent,
    icon,
}: UsageStepCardProps) {
    return (
        <div
            className={`rounded-2xl border border-terrazzo-200 border-t-4 ${accent} bg-white/95 p-5 space-y-3 shadow-sm`}
        >
            <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-terracotta-600">
                    PASO {step}
                </span>
                <div className="h-8 w-8 rounded-lg bg-terrazzo-100 flex items-center justify-center">
                    {icon}
                </div>
            </div>
            <h3 className="text-sm font-semibold text-terrazzo-900">{title}</h3>
            <p className="text-xs text-terrazzo-700 leading-relaxed">{description}</p>
        </div>
    );
}

function NodeDocCard({
    icon,
    title,
    summary,
}: {
    icon: React.ReactNode;
    title: string;
    summary: string;
}) {
    return (
        <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-50/70 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2">
                {icon}
                <code className="text-xs font-semibold text-terrazzo-900">{title}</code>
            </div>
            <p className="text-xs text-terrazzo-700 leading-relaxed">{summary}</p>
        </div>
    );
}
