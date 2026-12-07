import { FormEvent, useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Plus, Trash2, X } from 'lucide-react';
import { Contact } from '@/types';

interface ContactFormModalProps {
    isOpen: boolean;
    contact: Contact | null;
    onClose: () => void;
}

interface CustomFieldRow {
    key: string;
    value: string;
}

export default function ContactFormModal({
    isOpen,
    contact,
    onClose,
}: ContactFormModalProps) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [jobTitle, setJobTitle] = useState('');
    const [source, setSource] = useState('manual');
    const [tagsInput, setTagsInput] = useState('');
    const [customFields, setCustomFields] = useState<CustomFieldRow[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        setErrors({});
        if (contact) {
            setFirstName(contact.first_name ?? '');
            setLastName(contact.last_name ?? '');
            setEmail(contact.email ?? '');
            setPhone(contact.phone ?? '');
            setCompany(contact.company ?? '');
            setJobTitle(contact.job_title ?? '');
            setSource(contact.source ?? 'manual');
            setTagsInput((contact.tags ?? []).join(', '));
            setCustomFields(
                Object.entries(contact.custom_fields ?? {}).map(([key, value]) => ({
                    key,
                    value: typeof value === 'string' ? value : JSON.stringify(value),
                }))
            );
        } else {
            setFirstName('');
            setLastName('');
            setEmail('');
            setPhone('');
            setCompany('');
            setJobTitle('');
            setSource('manual');
            setTagsInput('');
            setCustomFields([]);
        }
    }, [isOpen, contact]);

    if (!isOpen) {
        return null;
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        const tags = tagsInput
            .split(',')
            .map((t) => t.trim())
            .filter((t) => t.length > 0);

        const customFieldsObject: Record<string, string> = {};
        for (const row of customFields) {
            const k = row.key.trim();
            if (k !== '') {
                customFieldsObject[k] = row.value;
            }
        }

        const payload = {
            first_name: firstName,
            last_name: lastName || null,
            email: email || null,
            phone: phone || null,
            company: company || null,
            job_title: jobTitle || null,
            source: source || 'manual',
            tags,
            custom_fields: customFieldsObject,
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setProcessing(false);
                onClose();
            },
            onError: (validationErrors: Record<string, string>) => {
                setErrors(validationErrors);
                setProcessing(false);
            },
        };

        if (contact) {
            router.put(`/contacts/${contact.id}`, payload, options);
        } else {
            router.post('/contacts', payload, options);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-terrazzo-950/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-xl rounded-2xl border border-terrazzo-200 bg-white shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-terrazzo-200">
                    <h2 className="text-base font-semibold text-terrazzo-900">
                        {contact ? 'Editar Contacto' : 'Nuevo Contacto'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-terrazzo-500 hover:text-terrazzo-900 rounded-lg p-1"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                            label="Nombre *"
                            value={firstName}
                            onChange={setFirstName}
                            error={errors.first_name}
                            required
                        />
                        <Field
                            label="Apellido"
                            value={lastName}
                            onChange={setLastName}
                            error={errors.last_name}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                            label="Correo electrónico"
                            type="email"
                            value={email}
                            onChange={setEmail}
                            error={errors.email}
                        />
                        <Field
                            label="Teléfono"
                            value={phone}
                            onChange={setPhone}
                            error={errors.phone}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                            label="Empresa"
                            value={company}
                            onChange={setCompany}
                            error={errors.company}
                        />
                        <Field
                            label="Cargo"
                            value={jobTitle}
                            onChange={setJobTitle}
                            error={errors.job_title}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Origen
                            </label>
                            <select
                                value={source}
                                onChange={(e) => setSource(e.target.value)}
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                <option value="manual">Manual</option>
                                <option value="webhook">Webhook (Disparador web)</option>
                                <option value="workflow">Workflow (Flujo)</option>
                                <option value="import">Importación</option>
                            </select>
                        </div>

                        <Field
                            label="Tags (Etiquetas separadas por coma)"
                            value={tagsInput}
                            onChange={setTagsInput}
                            placeholder="empresa, vip, saas"
                            error={errors.tags}
                        />
                    </div>

                    <div className="pt-2 border-t border-terrazzo-200">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-terrazzo-700">
                                Atributos Personalizados (JSONB)
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    setCustomFields((prev) => [...prev, { key: '', value: '' }])
                                }
                                className="inline-flex items-center gap-1 text-xs text-terracotta-600 hover:text-terracotta-700 font-medium"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Agregar Campo
                            </button>
                        </div>

                        {customFields.length === 0 ? (
                            <p className="text-xs text-terrazzo-500">
                                Aún no se han agregado atributos personalizados.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {customFields.map((row, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            placeholder="Clave (ej. plan)"
                                            value={row.key}
                                            onChange={(e) =>
                                                setCustomFields((prev) =>
                                                    prev.map((item, i) =>
                                                        i === index
                                                            ? { ...item, key: e.target.value }
                                                            : item
                                                    )
                                                )
                                            }
                                            className="flex-1 rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Valor"
                                            value={row.value}
                                            onChange={(e) =>
                                                setCustomFields((prev) =>
                                                    prev.map((item, i) =>
                                                        i === index
                                                            ? { ...item, value: e.target.value }
                                                            : item
                                                    )
                                                )
                                            }
                                            className="flex-1 rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-1.5 text-xs text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCustomFields((prev) =>
                                                    prev.filter((_, i) => i !== index)
                                                )
                                            }
                                            className="p-1.5 text-terrazzo-500 hover:text-rose-600"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-terrazzo-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-terrazzo-300 text-sm text-terrazzo-700 hover:bg-terrazzo-100"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-50 text-sm font-medium text-white shadow-sm"
                        >
                            {processing
                                ? 'Guardando...'
                                : contact
                                  ? 'Guardar Cambios'
                                  : 'Crear Contacto'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

interface FieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    error?: string;
}

function Field({
    label,
    value,
    onChange,
    type = 'text',
    placeholder,
    required,
    error,
}: FieldProps) {
    return (
        <div>
            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                {label}
            </label>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                required={required}
                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
            />
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}
