import { FormEvent, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { GitBranch, LogIn } from 'lucide-react';
import ThemeToggleButton from '@/Components/UI/ThemeToggleButton';

export default function Login() {
    const [email, setEmail] = useState('admin@flowcrm.local');
    const [password, setPassword] = useState('password');
    const [remember, setRemember] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        router.post(
            '/login',
            { email, password, remember },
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
            <Head title="Iniciar Sesión — FlowCRM" />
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
                            Iniciar sesión en FlowCRM
                        </h1>
                        <p className="text-xs text-terrazzo-600">
                            Edición Terrazzo Clay · Pipeline (Embudo) y Estudio de Flujos
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Correo electrónico
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2.5 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                        />
                        {errors.email && (
                            <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Contraseña
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3.5 py-2.5 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                        />
                    </div>

                    <label className="flex items-center gap-2 text-xs text-terrazzo-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className="rounded border-terrazzo-300 bg-white text-terracotta-500 focus:ring-terracotta-500"
                        />
                        Mantener sesión iniciada
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="clay-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                    >
                        <LogIn className="h-4 w-4" />
                        {processing ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                    </button>
                </form>

                <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-100/70 p-3 text-xs text-terrazzo-700">
                    Credenciales Demo:{' '}
                    <code className="text-terracotta-700 font-semibold">admin@flowcrm.local</code> /{' '}
                    <code className="text-terracotta-700 font-semibold">password</code>
                </div>

                <div className="text-center text-xs text-terrazzo-600">
                    ¿Necesitas un nuevo workspace (espacio de trabajo)?{' '}
                    <Link
                        href="/register"
                        className="text-terracotta-600 hover:text-terracotta-700 font-medium"
                    >
                        Crear cuenta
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
