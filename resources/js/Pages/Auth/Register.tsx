import { FormEvent, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { GitBranch, UserPlus } from 'lucide-react';
import ThemeToggleButton from '@/Components/UI/ThemeToggleButton';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [workspaceName, setWorkspaceName] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        router.post(
            '/register',
            {
                name,
                email,
                workspace_name: workspaceName,
                password,
                password_confirmation: passwordConfirmation,
            },
            {
                onError: (validationErrors) => {
                    setErrors(validationErrors);
                    setProcessing(false);
                },
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <div className="min-h-screen text-terrazzo-900 flex items-center justify-center p-4 relative">
            <Head title="Crear Cuenta — FlowCRM" />
            <div className="fixed top-4 right-4 z-20">
                <ThemeToggleButton />
            </div>

            <div className="w-full max-w-md clay-card p-8 space-y-6">
                <div className="flex items-center gap-3.5">
                    <div className="h-11 w-11 clay-icon bg-terracotta-500 text-white flex items-center justify-center">
                        <GitBranch className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-terrazzo-900">
                            Crea tu cuenta en FlowCRM
                        </h1>
                        <p className="text-xs text-terrazzo-600">
                            Aprovisiona tu workspace (espacio de trabajo) privado en segundos
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Nombre completo *
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                        />
                        {errors.name && (
                            <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Correo electrónico *
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                        />
                        {errors.email && (
                            <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Nombre del Workspace (Espacio)
                        </label>
                        <input
                            type="text"
                            value={workspaceName}
                            onChange={(e) => setWorkspaceName(e.target.value)}
                            placeholder="Operaciones de Ventas"
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Contraseña *
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Confirmar *
                            </label>
                            <input
                                type="password"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                required
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="clay-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                    >
                        <UserPlus className="h-4 w-4" />
                        {processing ? 'Creando espacio...' : 'Crear Cuenta'}
                    </button>
                </form>

                <div className="text-center text-xs text-terrazzo-600">
                    ¿Ya tienes una cuenta?{' '}
                    <Link
                        href="/login"
                        className="text-terracotta-600 hover:text-terracotta-700 font-medium"
                    >
                        Iniciar sesión
                    </Link>
                </div>

                <div className="pt-3 border-t border-terrazzo-200 flex items-center justify-between text-[11px] text-terrazzo-600">
                    <Link href="/" className="hover:text-terrazzo-900 transition-colors">
                        ← Ver guía principal
                    </Link>
                    <span className="font-mono text-terracotta-600">app.flowcrm.io</span>
                </div>
            </div>
        </div>
    );
}
