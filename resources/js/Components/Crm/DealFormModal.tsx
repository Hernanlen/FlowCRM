import { FormEvent, useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import {
    ContactSummary,
    Deal,
    DealStageValue,
    SharedPageProps,
} from '@/types';

interface DealFormModalProps {
    isOpen: boolean;
    deal: Deal | null;
    defaultStage: DealStageValue;
    contacts: ContactSummary[];
    onClose: () => void;
}

export default function DealFormModal({
    isOpen,
    deal,
    defaultStage,
    contacts,
    onClose,
}: DealFormModalProps) {
    const { dealStages } = usePage<SharedPageProps>().props;

    const [title, setTitle] = useState('');
    const [value, setValue] = useState('0');
    const [currency, setCurrency] = useState('USD');
    const [stage, setStage] = useState<DealStageValue>(defaultStage);
    const [contactId, setContactId] = useState<string>('');
    const [expectedCloseDate, setExpectedCloseDate] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        setErrors({});
        if (deal) {
            setTitle(deal.title);
            setValue(deal.value);
            setCurrency(deal.currency || 'USD');
            setStage(deal.stage);
            setContactId(deal.contact_id ? String(deal.contact_id) : '');
            setExpectedCloseDate(
                deal.expected_close_date ? deal.expected_close_date.slice(0, 10) : ''
            );
        } else {
            setTitle('');
            setValue('0');
            setCurrency('USD');
            setStage(defaultStage);
            setContactId('');
            setExpectedCloseDate('');
        }
    }, [isOpen, deal, defaultStage]);

    if (!isOpen) {
        return null;
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        const payload = {
            title,
            value: Number(value) || 0,
            currency,
            stage,
            contact_id: contactId ? Number(contactId) : null,
            expected_close_date: expectedCloseDate || null,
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

        if (deal) {
            router.put(`/deals/${deal.id}`, payload, options);
        } else {
            router.post('/deals', payload, options);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-terrazzo-950/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl border border-terrazzo-200 bg-white shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-terrazzo-200">
                    <h2 className="text-base font-semibold text-terrazzo-900">
                        {deal ? 'Editar Deal (Oportunidad)' : 'Nuevo Deal (Oportunidad)'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-terrazzo-500 hover:text-terrazzo-900 rounded-lg p-1"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Título del Deal (Oportunidad) *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Licencia Anual Acme"
                            required
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
                        />
                        {errors.title && (
                            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Valor *
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                                required
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            />
                            {errors.value && (
                                <p className="mt-1 text-xs text-rose-600">{errors.value}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Moneda
                            </label>
                            <select
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                                <option value="GBP">GBP</option>
                                <option value="MXN">MXN</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Etapa *
                            </label>
                            <select
                                value={stage}
                                onChange={(e) => setStage(e.target.value as DealStageValue)}
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            >
                                {dealStages.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            {errors.stage && (
                                <p className="mt-1 text-xs text-rose-600">{errors.stage}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                                Fecha Estimada de Cierre
                            </label>
                            <input
                                type="date"
                                value={expectedCloseDate}
                                onChange={(e) => setExpectedCloseDate(e.target.value)}
                                className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-terrazzo-700 mb-1.5">
                            Contacto Asociado
                        </label>
                        <select
                            value={contactId}
                            onChange={(e) => setContactId(e.target.value)}
                            className="w-full rounded-xl border border-terrazzo-300 bg-terrazzo-50 px-3 py-2 text-sm text-terrazzo-900 focus:border-terracotta-500 focus:outline-none"
                        >
                            <option value="">— Sin contacto —</option>
                            {contacts.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {`${c.first_name} ${c.last_name ?? ''}`.trim()}
                                    {c.company ? ` (${c.company})` : ''}
                                </option>
                            ))}
                        </select>
                        {errors.contact_id && (
                            <p className="mt-1 text-xs text-rose-600">{errors.contact_id}</p>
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
                            {processing ? 'Guardando...' : deal ? 'Guardar Cambios' : 'Crear Deal (Oportunidad)'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
