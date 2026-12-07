import { FormEvent, PropsWithChildren, ReactNode, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    Building,
    CheckCircle2,
    GitBranch,
    Globe,
    Kanban,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Plus,
    Sparkles,
    Users,
    X,
} from 'lucide-react';
import { SharedPageProps } from '@/types';
import ThemeToggleButton from '@/Components/UI/ThemeToggleButton';

interface AppLayoutProps extends PropsWithChildren {
    title?: string;
    actions?: ReactNode;
    fullBleed?: boolean;
}

export default function AppLayout({
    title,
    actions,
    fullBleed = false,
    children,
}: AppLayoutProps) {
    const { props, url } = usePage<SharedPageProps>();
    const { appName, appDomain, auth, flash } = props;

    const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
    const [newWorkspaceName, setNewWorkspaceName] = useState('');
    const [creatingWorkspace, setCreatingWorkspace] = useState(false);

    const isActive = (path: string) => {
        if (path === '/') {
            return url === '/';
        }
        return url.startsWith(path);
    };

    const navItemClass = (active: boolean) =>
        active
            ? 'clay-card-soft flex items-center gap-3 px-3.5 py-2.5 text-terracotta-700 font-semibold border-terracotta-200'
            : 'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-terrazzo-700 hover:text-terrazzo-900 hover:bg-white/70 border border-transparent transition-all';

    const handleSwitchWorkspace = (workspaceId: number) => {
        if (workspaceId === auth.currentWorkspace?.id) {
            return;
        }
        router.post(`/workspaces/${workspaceId}/switch`);
    };

    const handleCreateWorkspace = (e: FormEvent) => {
        e.preventDefault();
        setCreatingWorkspace(true);
        router.post(
            '/workspaces',
            { name: newWorkspaceName },
            {
                onSuccess: () => {
                    setCreatingWorkspace(false);
                    setWorkspaceModalOpen(false);
                    setNewWorkspaceName('');
                },
                onError: () => setCreatingWorkspace(false),
            }
        );
    };

    return (
        <div className="min-h-screen text-terrazzo-900 flex">
            <main className="flex-1 flex flex-col min-w-0">
                <header className="h-16 px-6 lg:px-8 border-b border-terrazzo-200 flex items-center justify-between bg-white/80 backdrop-blur-md gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <h1 className="text-lg font-semibold text-terrazzo-900 truncate">
                            {title ?? 'Resumen'}
                        </h1>
                        <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono text-terrazzo-700 bg-terrazzo-100 border border-terrazzo-200 px-2.5 py-1 rounded-full">
                            <Globe className="h-3 w-3 text-terracotta-500" />
                            {appDomain}
                        </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                        {actions}
                        <div className="hidden sm:flex items-center gap-2 text-xs text-sage-700 bg-sage-50 border border-sage-200 px-3 py-1.5 rounded-full">
                            <Sparkles className="h-3.5 w-3.5 text-sage-600" />
                            Engine Ready (Motor listo)
                        </div>
                        <ThemeToggleButton />
                        {auth.user && (
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="clay-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-terrazzo-800 hover:border-rose-300 hover:text-rose-700"
                                title="Desvincular sesión actual"
                            >
                                <LogOut className="h-3.5 w-3.5 text-terracotta-500" />
                                <span className="hidden md:inline">Desvincular sesión</span>
                            </button>
                        )}
                    </div>
                </header>

                <div
                    className={
                        fullBleed
                            ? 'flex-1 flex flex-col min-h-0 overflow-hidden'
                            : 'p-6 lg:p-8 flex-1 overflow-y-auto space-y-6'
                    }
                >
                    {(flash.success || flash.error) && (
                        <div className={fullBleed ? 'px-6 pt-4 space-y-2' : 'space-y-2'}>
                            {flash.success && (
                                <div className="flex items-center gap-2 rounded-xl border border-sage-200 bg-sage-50 px-4 py-2.5 text-sm text-sage-700">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600" />
                                    <span>{flash.success}</span>
                                </div>
                            )}
                            {flash.error && (
                                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                                    <span>{flash.error}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {children}
                </div>

                {!fullBleed && (
                    <footer className="border-t border-terrazzo-200 bg-white/75 backdrop-blur-md px-6 lg:px-8 py-4 text-xs text-terrazzo-600">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <span className="font-semibold text-terrazzo-900">{appName}</span>
                                <span className="text-terrazzo-300">·</span>
                                <span className="font-mono text-terracotta-600">
                                    https://{appDomain}
                                </span>
                                <span className="text-terrazzo-300 hidden md:inline">·</span>
                                <span className="hidden md:inline text-terrazzo-500">
                                    Edición Terrazzo
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                <Link href="/" className="hover:text-terrazzo-900 transition-colors">
                                    Guía Principal
                                </Link>
                                <Link href="/dashboard" className="hover:text-terrazzo-900 transition-colors">
                                    Dashboard (Panel)
                                </Link>
                                <Link href="/contacts" className="hover:text-terrazzo-900 transition-colors">
                                    Contactos
                                </Link>
                                <Link href="/deals" className="hover:text-terrazzo-900 transition-colors">
                                    Pipeline (Embudo)
                                </Link>
                                <Link href="/workflows" className="hover:text-terrazzo-900 transition-colors">
                                    Workflows (Flujos)
                                </Link>
                                <Link href="/credentials" className="hover:text-terrazzo-900 transition-colors">
                                    Credenciales
                                </Link>
                            </div>
                        </div>
                    </footer>
                )}
            </main>

            <aside className="w-64 shrink-0 border-l border-terrazzo-200 bg-terrazzo-100/75 backdrop-blur-xl flex flex-col">
                <Link
                    href="/"
                    className="h-16 px-5 flex items-center gap-3 border-b border-terrazzo-200 hover:bg-terrazzo-200/40 transition-colors"
                >
                    <div className="h-9 w-9 rounded-xl bg-terracotta-500 text-white flex items-center justify-center shadow-sm">
                        <GitBranch className="h-4 w-4" />
                    </div>
                    <div>
                        <span className="font-semibold tracking-tight text-terrazzo-900 block leading-none">
                            {appName}
                        </span>
                        <span className="text-[10px] tracking-widest uppercase text-terracotta-600">
                            {appDomain}
                        </span>
                    </div>
                </Link>

                <div className="p-3.5 border-b border-terrazzo-200 space-y-2">
                    <div className="flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-wider text-terrazzo-600">
                        <span className="inline-flex items-center gap-1.5">
                            <Building className="h-3 w-3 text-terracotta-500" />
                            Workspace (Espacio)
                        </span>
                        <button
                            type="button"
                            onClick={() => setWorkspaceModalOpen(true)}
                            className="text-terracotta-600 hover:text-terracotta-700 inline-flex items-center gap-0.5 font-semibold transition-colors"
                            title="Nuevo espacio de trabajo"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Nuevo
                        </button>
                    </div>
                    <select
                        aria-label="Cambiar espacio de trabajo"
                        value={auth.currentWorkspace?.id ?? ''}
                        onChange={(e) => handleSwitchWorkspace(Number(e.target.value))}
                        className="w-full rounded-xl border border-terrazzo-300 bg-white px-3 py-2 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                    >
                        {auth.workspaces.map((ws) => (
                            <option key={ws.id} value={ws.id}>
                                {ws.name}
                            </option>
                        ))}
                    </select>
                </div>

                <nav className="flex-1 p-3.5 space-y-1.5 text-sm">
                    <Link href="/dashboard" className={navItemClass(isActive('/dashboard'))}>
                        <LayoutDashboard
                            className={`h-4 w-4 ${isActive('/dashboard') ? 'text-terracotta-600' : 'text-terrazzo-500'}`}
                        />
                        Dashboard (Panel)
                    </Link>

                    <Link href="/" className={navItemClass(isActive('/'))}>
                        <Sparkles
                            className={`h-4 w-4 ${isActive('/') ? 'text-terracotta-600' : 'text-terrazzo-500'}`}
                        />
                        Guía de Uso
                    </Link>

                    <Link href="/contacts" className={navItemClass(isActive('/contacts'))}>
                        <Users
                            className={`h-4 w-4 ${isActive('/contacts') ? 'text-terracotta-600' : 'text-terrazzo-500'}`}
                        />
                        Contactos
                    </Link>

                    <Link href="/deals" className={navItemClass(isActive('/deals'))}>
                        <Kanban
                            className={`h-4 w-4 ${isActive('/deals') ? 'text-terracotta-600' : 'text-terrazzo-500'}`}
                        />
                        Pipeline (Embudo)
                    </Link>

                    <Link
                        href="/workflows"
                        className={navItemClass(isActive('/workflows'))}
                    >
                        <Activity
                            className={`h-4 w-4 ${isActive('/workflows') ? 'text-terracotta-600' : 'text-terrazzo-500'}`}
                        />
                        Workflows (Flujos)
                    </Link>

                    <Link
                        href="/credentials"
                        className={navItemClass(isActive('/credentials'))}
                    >
                        <KeyRound
                            className={`h-4 w-4 ${isActive('/credentials') ? 'text-terracotta-600' : 'text-terrazzo-500'}`}
                        />
                        Credenciales
                    </Link>
                </nav>

                {auth.user && (
                    <div className="p-3.5 border-t border-terrazzo-200 bg-white/60 space-y-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-8 w-8 rounded-full bg-ochre-100 border border-ochre-200 flex items-center justify-center text-xs font-semibold text-ochre-700 shrink-0">
                                {auth.user.name?.[0]?.toUpperCase() ?? 'U'}
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs font-semibold text-terrazzo-900 truncate">
                                    {auth.user.name}
                                </div>
                                <div className="text-[11px] text-terrazzo-600 truncate">
                                    {auth.user.email}
                                </div>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-terrazzo-300 bg-white/90 px-3 py-1.5 text-xs font-semibold text-terrazzo-800 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                            title="Desvincular sesión"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            Desvincular sesión
                        </button>
                    </div>
                )}
            </aside>

            {workspaceModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-terrazzo-950/40 backdrop-blur-sm p-4">
                    <div className="w-full max-w-sm rounded-2xl border border-terrazzo-200 bg-white shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-terrazzo-200">
                            <h2 className="text-sm font-semibold text-terrazzo-900">
                                Crear Nuevo Workspace (Espacio de trabajo)
                            </h2>
                            <button
                                type="button"
                                onClick={() => setWorkspaceModalOpen(false)}
                                className="text-terrazzo-500 hover:text-terrazzo-900 rounded-lg p-1"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateWorkspace} className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                    Nombre del Workspace (Espacio) *
                                </label>
                                <input
                                    type="text"
                                    value={newWorkspaceName}
                                    onChange={(e) => setNewWorkspaceName(e.target.value)}
                                    placeholder="Ventas LATAM"
                                    required
                                    className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
                                />
                            </div>
                            <div className="flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setWorkspaceModalOpen(false)}
                                    className="px-3.5 py-1.5 rounded-xl border border-terrazzo-300 text-xs text-terrazzo-700 hover:bg-terrazzo-100"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={creatingWorkspace}
                                    className="px-4 py-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-xs font-medium text-white shadow-sm"
                                >
                                    {creatingWorkspace ? 'Creando...' : 'Crear Workspace'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
