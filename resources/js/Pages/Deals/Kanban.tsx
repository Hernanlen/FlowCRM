import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { DollarSign, Kanban, Plus, Trophy } from 'lucide-react';
import DealFormModal from '@/Components/Crm/DealFormModal';
import KanbanBoard from '@/Components/Crm/KanbanBoard';
import AppLayout from '@/Layouts/AppLayout';
import { ContactSummary, Deal, DealStageValue, StageTotals } from '@/types';

interface DealsKanbanProps {
    deals: Deal[];
    contacts: ContactSummary[];
    stageTotals: StageTotals;
    summary: {
        totalDeals: number;
        pipelineValue: number;
        wonValue: number;
    };
}

export default function DealsKanban({
    deals,
    contacts,
    summary,
}: DealsKanbanProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
    const [defaultStage, setDefaultStage] = useState<DealStageValue>('lead');

    const handleAddDeal = (stage: DealStageValue = 'lead') => {
        setEditingDeal(null);
        setDefaultStage(stage);
        setModalOpen(true);
    };

    const handleEditDeal = (deal: Deal) => {
        setEditingDeal(deal);
        setDefaultStage(deal.stage);
        setModalOpen(true);
    };

    const handleDeleteDeal = (deal: Deal) => {
        if (!window.confirm(`Delete deal "${deal.title}"?`)) {
            return;
        }

        router.delete(`/deals/${deal.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout
            title="Deals Pipeline"
            actions={
                <button
                    type="button"
                    onClick={() => handleAddDeal('lead')}
                    className="clay-btn-primary inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold"
                >
                    <Plus className="h-4 w-4" />
                    New Deal
                </button>
            }
        >
            <Head title="Deals Pipeline — FlowCRM" />

            <div className="space-y-6">
                <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="clay-card clay-hover clay-reveal clay-delay-1 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-terrazzo-600 font-semibold">
                                Total Deals
                            </p>
                            <p className="mt-1 text-2xl font-bold text-terrazzo-900">
                                {summary.totalDeals}
                            </p>
                        </div>
                        <div className="h-10 w-10 clay-icon bg-cobalt-50 border border-cobalt-200 flex items-center justify-center text-cobalt-600">
                            <Kanban className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="clay-card clay-hover clay-reveal clay-delay-2 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-terrazzo-600 font-semibold">
                                Total Pipeline
                            </p>
                            <p className="mt-1 text-2xl font-bold text-ochre-700">
                                ${summary.pipelineValue.toLocaleString()}
                            </p>
                        </div>
                        <div className="h-10 w-10 clay-icon bg-ochre-50 border border-ochre-200 flex items-center justify-center text-ochre-600">
                            <DollarSign className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="clay-card clay-hover clay-reveal clay-delay-3 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-terrazzo-600 font-semibold">
                                Won Revenue
                            </p>
                            <p className="mt-1 text-2xl font-bold text-sage-700">
                                ${summary.wonValue.toLocaleString()}
                            </p>
                        </div>
                        <div className="h-10 w-10 clay-icon bg-sage-50 border border-sage-200 flex items-center justify-center text-sage-600">
                            <Trophy className="h-5 w-5" />
                        </div>
                    </div>
                </section>

                <KanbanBoard
                    deals={deals}
                    onAddDeal={handleAddDeal}
                    onEditDeal={handleEditDeal}
                    onDeleteDeal={handleDeleteDeal}
                />
            </div>

            <DealFormModal
                isOpen={modalOpen}
                deal={editingDeal}
                defaultStage={defaultStage}
                contacts={contacts}
                onClose={() => setModalOpen(false)}
            />
        </AppLayout>
    );
}
