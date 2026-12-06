import { FormEvent, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Building2,
    Mail,
    Pencil,
    Phone,
    Plus,
    Search,
    Trash2,
    UserPlus,
} from 'lucide-react';
import ContactFormModal from '@/Components/Crm/ContactFormModal';
import AppLayout from '@/Layouts/AppLayout';
import { Contact, Paginated } from '@/types';

interface ContactsIndexProps {
    contacts: Paginated<Contact>;
    filters: {
        search: string;
        source: string;
    };
    sources: string[];
}

export default function ContactsIndex({
    contacts,
    filters,
    sources,
}: ContactsIndexProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [source, setSource] = useState(filters.source ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingContact, setEditingContact] = useState<Contact | null>(null);

    const applyFilters = (nextSearch: string, nextSource: string) => {
        router.get(
            '/contacts',
            {
                ...(nextSearch ? { search: nextSearch } : {}),
                ...(nextSource ? { source: nextSource } : {}),
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilters(search, source);
    };

    const handleDelete = (contact: Contact) => {
        const fullName = `${contact.first_name} ${contact.last_name ?? ''}`.trim();
        if (!window.confirm(`Delete contact "${fullName}"?`)) {
            return;
        }

        router.delete(`/contacts/${contact.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout
            title="Contacts"
            actions={
                <button
                    type="button"
                    onClick={() => {
                        setEditingContact(null);
                        setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-all"
                >
                    <UserPlus className="h-4 w-4" />
                    New Contact
                </button>
            }
        >
            <Head title="Contacts — FlowCRM" />

            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <form
                        onSubmit={handleSearchSubmit}
                        className="flex flex-1 max-w-xl gap-2"
                    >
                        <div className="relative flex-1">
                            <Search className="h-4 w-4 text-terrazzo-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, email or company..."
                                className="w-full rounded-xl border border-terrazzo-300 bg-white pl-9 pr-3 py-2 text-sm text-terrazzo-900 placeholder-terrazzo-400 focus:border-terracotta-500 focus:outline-none"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-xl border border-terrazzo-300 bg-white hover:bg-terrazzo-100 text-sm text-terrazzo-800 transition-colors"
                        >
                            Search
                        </button>
                    </form>

                    <div className="flex items-center gap-3">
                        <select
                            value={source}
                            onChange={(e) => {
                                const next = e.target.value;
                                setSource(next);
                                applyFilters(search, next);
                            }}
                            className="rounded-xl border border-terrazzo-300 bg-white px-3 py-2 text-sm text-terrazzo-800 focus:border-terracotta-500 focus:outline-none"
                        >
                            <option value="">All Sources</option>
                            {sources.map((src) => (
                                <option key={src} value={src}>
                                    {src}
                                </option>
                            ))}
                        </select>

                        {(filters.search || filters.source) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setSource('');
                                    applyFilters('', '');
                                }}
                                className="text-xs text-terracotta-600 hover:text-terracotta-700 font-medium"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-terrazzo-200 bg-white/95 overflow-hidden shadow-sm">
                    {contacts.data.length === 0 ? (
                        <div className="p-12 text-center space-y-3">
                            <p className="text-sm text-terrazzo-600">
                                No contacts matched your criteria.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingContact(null);
                                    setModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 text-sm text-terracotta-600 hover:text-terracotta-700 font-medium"
                            >
                                <Plus className="h-4 w-4" />
                                Create your first contact
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-terrazzo-200 bg-terrazzo-100/70 text-xs uppercase tracking-wider text-terrazzo-600">
                                    <tr>
                                        <th className="px-6 py-3.5 font-medium">Contact</th>
                                        <th className="px-6 py-3.5 font-medium">Company</th>
                                        <th className="px-6 py-3.5 font-medium">Details</th>
                                        <th className="px-6 py-3.5 font-medium">Tags</th>
                                        <th className="px-6 py-3.5 font-medium">Source</th>
                                        <th className="px-6 py-3.5 font-medium text-right">
                                            Deals
                                        </th>
                                        <th className="px-6 py-3.5 font-medium text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-terrazzo-200/80">
                                    {contacts.data.map((contact) => {
                                        const fullName =
                                            `${contact.first_name} ${contact.last_name ?? ''}`.trim();
                                        const initials = `${contact.first_name?.[0] ?? ''}${contact.last_name?.[0] ?? ''}`.toUpperCase();

                                        return (
                                            <tr
                                                key={contact.id}
                                                className="hover:bg-terrazzo-50 transition-colors"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-9 w-9 rounded-full bg-terracotta-100 border border-terracotta-200 flex items-center justify-center text-xs font-semibold text-terracotta-700 shrink-0">
                                                            {initials || 'C'}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-terrazzo-900">
                                                                {fullName}
                                                            </div>
                                                            {contact.job_title && (
                                                                <div className="text-xs text-terrazzo-600">
                                                                    {contact.job_title}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-terrazzo-800">
                                                    {contact.company ? (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <Building2 className="h-3.5 w-3.5 text-terrazzo-500" />
                                                            {contact.company}
                                                        </span>
                                                    ) : (
                                                        <span className="text-terrazzo-400">—</span>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-xs text-terrazzo-700 space-y-1">
                                                    {contact.email && (
                                                        <div className="flex items-center gap-1.5">
                                                            <Mail className="h-3.5 w-3.5 text-terrazzo-500" />
                                                            <span>{contact.email}</span>
                                                        </div>
                                                    )}
                                                    {contact.phone && (
                                                        <div className="flex items-center gap-1.5 text-terrazzo-600">
                                                            <Phone className="h-3.5 w-3.5 text-terrazzo-500" />
                                                            <span>{contact.phone}</span>
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {(contact.tags ?? []).map((tag) => (
                                                            <span
                                                                key={tag}
                                                                className="px-2.5 py-0.5 rounded-full text-[11px] bg-ochre-50 text-ochre-700 border border-ochre-200"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="px-2.5 py-0.5 rounded-md text-xs bg-terrazzo-100 text-terrazzo-700 border border-terrazzo-200 capitalize">
                                                        {contact.source}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-right font-semibold text-terracotta-700">
                                                    {contact.deals_count ?? 0}
                                                </td>

                                                <td className="px-6 py-4 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setEditingContact(contact);
                                                                setModalOpen(true);
                                                            }}
                                                            className="p-1.5 rounded-lg text-terrazzo-600 hover:text-terrazzo-900 hover:bg-terrazzo-100"
                                                            title="Edit contact"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(contact)}
                                                            className="p-1.5 rounded-lg text-terrazzo-600 hover:text-rose-600 hover:bg-rose-50"
                                                            title="Delete contact"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {contacts.last_page > 1 && (
                        <div className="px-6 py-4 border-t border-terrazzo-200 flex items-center justify-between text-xs text-terrazzo-600">
                            <span>
                                Showing {contacts.from ?? 0} to {contacts.to ?? 0} of{' '}
                                {contacts.total} contacts
                            </span>
                            <div className="flex items-center gap-1">
                                {contacts.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            preserveScroll
                                            className={`px-2.5 py-1 rounded-lg border ${
                                                link.active
                                                    ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-700 font-semibold'
                                                    : 'border-terrazzo-200 text-terrazzo-700 hover:bg-terrazzo-100'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span
                                            key={index}
                                            className="px-2.5 py-1 rounded-lg border border-terrazzo-200/60 text-terrazzo-400"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ContactFormModal
                isOpen={modalOpen}
                contact={editingContact}
                onClose={() => setModalOpen(false)}
            />
        </AppLayout>
    );
}
