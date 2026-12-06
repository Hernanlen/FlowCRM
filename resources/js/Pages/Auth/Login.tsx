import { FormEvent, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { GitBranch, LogIn } from 'lucide-react';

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
        <div className="min-h-screen text-terrazzo-900 flex items-center justify-center p-4">
            <Head title="Sign In — FlowCRM" />

            <div className="w-full max-w-md rounded-2xl border border-terrazzo-200 bg-white/95 backdrop-blur-xl p-8 shadow-xl space-y-6">
                <div className="flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-xl bg-terracotta-500 text-white flex items-center justify-center shadow-sm">
                        <GitBranch className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-semibold text-terrazzo-900">
                            Sign in to FlowCRM
                        </h1>
                        <p className="text-xs text-terrazzo-600">
                            Terrazzo Edition · Pipeline & Workflow Studio
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Email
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
                            Password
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
                        Keep me signed in
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all"
                    >
                        <LogIn className="h-4 w-4" />
                        {processing ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="rounded-xl border border-terrazzo-200 bg-terrazzo-100/70 p-3 text-xs text-terrazzo-700">
                    Demo credentials:{' '}
                    <code className="text-terracotta-700 font-semibold">admin@flowcrm.local</code> /{' '}
                    <code className="text-terracotta-700 font-semibold">password</code>
                </div>

                <div className="text-center text-xs text-terrazzo-600">
                    Need a new workspace?{' '}
                    <Link
                        href="/register"
                        className="text-terracotta-600 hover:text-terracotta-700 font-medium"
                    >
                        Create an account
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
