import { FormEvent, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { KeyRound, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Credential } from '@/types';

interface CredentialsIndexProps {
    credentials: Credential[];
}

type CredentialType = 'bearer_token' | 'api_key' | 'basic_auth';

export default function CredentialsIndex({
    credentials,
}: CredentialsIndexProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [type, setType] = useState<CredentialType>('bearer_token');
    const [token, setToken] = useState('');
    const [header, setHeader] = useState('X-API-Key');
    const [apiKey, setApiKey] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [processing, setProcessing] = useState(false);

    const resetForm = () => {
        setName('');
        setType('bearer_token');
        setToken('');
        setHeader('X-API-Key');
        setApiKey('');
        setUsername('');
        setPassword('');
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        const data =
            type === 'bearer_token'
                ? { token }
                : type === 'api_key'
                  ? { header, key: apiKey }
                  : { username, password };

        router.post(
            '/credentials',
            { name, type, data },
            {
                onSuccess: () => {
                    setProcessing(false);
                    setModalOpen(false);
                    resetForm();
                },
                onError: () => setProcessing(false),
            }
        );
    };

    const handleDelete = (cred: Credential) => {
        if (!window.confirm(`¿Eliminar la credencial "${cred.name}"?`)) {
            return;
        }

        router.delete(`/credentials/${cred.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout
            title="Bóveda de Credenciales"
            actions={
                <button
                    type="button"
                    onClick={() => {
                        resetForm();
                        setModalOpen(true);
                    }}
                    className="clay-btn-primary inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold"
                >
                    <Plus className="h-4 w-4" />
                    Agregar Credencial
                </button>
            }
        >
            <Head title="Credenciales — FlowCRM" />

            <div className="clay-card clay-reveal clay-delay-1 overflow-hidden">
                {credentials.length === 0 ? (
                    <div className="p-12 text-center space-y-3">
                        <KeyRound className="h-8 w-8 text-terracotta-500 mx-auto" />
                        <p className="text-sm text-terrazzo-800">
                            Aún no hay credenciales cifradas guardadas.
                        </p>
                        <p className="text-xs text-terrazzo-600 max-w-md mx-auto">
                            Guarda tokens Bearer (Tokens de acceso), API Keys (Claves API) o
                            credenciales Basic Auth (Autenticación básica) para reutilizarlas
                            en nodos HTTP sin exponer secretos en el JSON del flujo.
                        </p>
                    </div>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-terrazzo-200 bg-terrazzo-100/70 text-xs uppercase tracking-wider text-terrazzo-600">
                            <tr>
                                <th className="px-6 py-3.5 font-medium">Nombre</th>
                                <th className="px-6 py-3.5 font-medium">Tipo</th>
                                <th className="px-6 py-3.5 font-medium">Cifrado</th>
                                <th className="px-6 py-3.5 font-medium">Último uso</th>
                                <th className="px-6 py-3.5 font-medium text-right">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-terrazzo-200/80">
                            {credentials.map((cred) => (
                                <tr key={cred.id} className="hover:bg-terrazzo-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-terrazzo-900">
                                        {cred.name}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2.5 py-0.5 rounded-lg bg-ochre-50 border border-ochre-200 text-ochre-700 font-mono text-xs">
                                            {cred.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center gap-1.5 text-xs text-sage-700">
                                            <ShieldCheck className="h-4 w-4 text-sage-600" />
                                            Cifrado AES-256
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-terrazzo-600">
                                        {cred.last_used_at
                                            ? cred.last_used_at.slice(0, 19).replace('T', ' ')
                                            : 'Nunca'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(cred)}
                                            className="p-1.5 rounded-lg text-terrazzo-500 hover:text-rose-600 hover:bg-rose-50"
                                            title="Eliminar credencial"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-terrazzo-950/40 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-2xl border border-terrazzo-200 bg-white shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-terrazzo-200">
                            <h2 className="text-base font-semibold text-terrazzo-900">
                                Nueva Credencial Cifrada
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="text-terrazzo-500 hover:text-terrazzo-900 rounded-lg p-1"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Token Bot Slack"
                                    required
                                    className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                    Tipo de Autenticación *
                                </label>
                                <select
                                    value={type}
                                    onChange={(e) =>
                                        setType(e.target.value as CredentialType)
                                    }
                                    className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                >
                                    <option value="bearer_token">Bearer Token (Token de acceso)</option>
                                    <option value="api_key">API Key Header (Encabezado clave API)</option>
                                    <option value="basic_auth">Basic Auth (Usuario y contraseña)</option>
                                </select>
                            </div>

                            {type === 'bearer_token' && (
                                <div>
                                    <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                        Token (Clave) *
                                    </label>
                                    <input
                                        type="password"
                                        value={token}
                                        onChange={(e) => setToken(e.target.value)}
                                        required
                                        className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                    />
                                </div>
                            )}

                            {type === 'api_key' && (
                                <>
                                    <div>
                                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                            Nombre del Header (Encabezado) *
                                        </label>
                                        <input
                                            type="text"
                                            value={header}
                                            onChange={(e) => setHeader(e.target.value)}
                                            required
                                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                            Valor de API Key (Clave API) *
                                        </label>
                                        <input
                                            type="password"
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            required
                                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                        />
                                    </div>
                                </>
                            )}

                            {type === 'basic_auth' && (
                                <>
                                    <div>
                                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                            Usuario *
                                        </label>
                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                            Contraseña *
                                        </label>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-terrazzo-200">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-terrazzo-300 text-sm text-terrazzo-700 hover:bg-terrazzo-100"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-sm font-medium text-white shadow-sm"
                                >
                                    {processing ? 'Cifrando...' : 'Guardar Credencial'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
