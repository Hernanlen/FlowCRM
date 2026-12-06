import { DragEvent, useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    Building2,
    Calendar,
    GripVertical,
    Pencil,
    Plus,
    Trash2,
    User as UserIcon,
} from 'lucide-react';
import { Deal, DealStageValue, SharedPageProps } from '@/types';

interface KanbanBoardProps {
    deals: Deal[];
    onAddDeal: (stage: DealStageValue) => void;
    onEditDeal: (deal: Deal) => void;
    onDeleteDeal: (deal: Deal) => void;
}

const STAGE_STYLES: Record<
    DealStageValue,
    { accent: string; badge: string; dropRing: string }
> = {
    lead: {
        accent: 'border-t-cobalt-500',
        badge: 'bg-cobalt-50 text-cobalt-700 border-cobalt-200',
        dropRing: 'ring-2 ring-cobalt-400 bg-cobalt-50/40',
    },
    contacted: {
        accent: 'border-t-terracotta-400',
        badge: 'bg-terracotta-50 text-terracotta-700 border-terracotta-200',
        dropRing: 'ring-2 ring-terracotta-400 bg-terracotta-50/40',
    },
    proposal: {
        accent: 'border-t-ochre-500',
        badge: 'bg-ochre-50 text-ochre-700 border-ochre-200',
        dropRing: 'ring-2 ring-ochre-400 bg-ochre-50/40',
    },
    won: {
        accent: 'border-t-sage-500',
        badge: 'bg-sage-50 text-sage-700 border-sage-200',
        dropRing: 'ring-2 ring-sage-400 bg-sage-50/40',
    },
    lost: {
        accent: 'border-t-rose-500',
        badge: 'bg-rose-50 text-rose-700 border-rose-200',
        dropRing: 'ring-2 ring-rose-400 bg-rose-50/40',
    },
};

export default function KanbanBoard({
    deals,
    onAddDeal,
    onEditDeal,
    onDeleteDeal,
}: KanbanBoardProps) {
    const { dealStages } = usePage<SharedPageProps>().props;
    const [localDeals, setLocalDeals] = useState<Deal[]>(deals);
    const [draggedDealId, setDraggedDealId] = useState<number | null>(null);
    const [activeDropStage, setActiveDropStage] = useState<DealStageValue | null>(null);

    useEffect(() => {
        setLocalDeals(deals);
    }, [deals]);

    const moveDealOptimistically = (
        dealId: number,
        targetStage: DealStageValue,
        targetPosition?: number
    ) => {
        const moving = localDeals.find((d) => d.id === dealId);
        if (!moving) {
            return;
        }

        const withoutMoved = localDeals.filter((d) => d.id !== dealId);
        const targetStageDeals = withoutMoved
            .filter((d) => d.stage === targetStage)
            .sort((a, b) => a.position - b.position);

        const insertAt =
            targetPosition === undefined
                ? targetStageDeals.length
                : Math.max(0, Math.min(targetPosition, targetStageDeals.length));

        const updatedMoved: Deal = {
            ...moving,
            stage: targetStage,
            position: insertAt,
        };

        targetStageDeals.splice(insertAt, 0, updatedMoved);
        const reindexedTarget = targetStageDeals.map((d, idx) => ({
            ...d,
            position: idx,
        }));

        const otherStageDeals = withoutMoved.filter((d) => d.stage !== targetStage);
        setLocalDeals([...otherStageDeals, ...reindexedTarget]);

        router.patch(
            `/deals/${dealId}/move`,
            { stage: targetStage, position: insertAt },
            {
                preserveScroll: true,
                onError: () => {
                    setLocalDeals(deals);
                },
            }
        );
    };

    const handleDragStart = (e: DragEvent<HTMLDivElement>, dealId: number) => {
        setDraggedDealId(dealId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dealId));
    };

    const handleDragOverColumn = (e: DragEvent<HTMLDivElement>, stage: DealStageValue) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (activeDropStage !== stage) {
            setActiveDropStage(stage);
        }
    };

    const handleDropOnColumn = (e: DragEvent<HTMLDivElement>, stage: DealStageValue) => {
        e.preventDefault();
        const rawId = e.dataTransfer.getData('text/plain');
        const dealId = draggedDealId ?? (rawId ? Number(rawId) : null);

        setDraggedDealId(null);
        setActiveDropStage(null);

        if (dealId !== null && !Number.isNaN(dealId)) {
            moveDealOptimistically(dealId, stage);
        }
    };

    const handleDropOnCard = (
        e: DragEvent<HTMLDivElement>,
        targetStage: DealStageValue,
        targetPosition: number
    ) => {
        e.preventDefault();
        e.stopPropagation();

        const rawId = e.dataTransfer.getData('text/plain');
        const dealId = draggedDealId ?? (rawId ? Number(rawId) : null);

        setDraggedDealId(null);
        setActiveDropStage(null);

        if (
            dealId !== null &&
            !Number.isNaN(dealId) &&
            dealId !==
                localDeals.find(
                    (d) => d.stage === targetStage && d.position === targetPosition
                )?.id
        ) {
            moveDealOptimistically(dealId, targetStage, targetPosition);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
            {dealStages.map((stageOption) => {
                const stage = stageOption.value;
                const style = STAGE_STYLES[stage];
                const columnDeals = localDeals
                    .filter((d) => d.stage === stage)
                    .sort((a, b) => a.position - b.position || a.id - b.id);

                const columnTotal = columnDeals.reduce(
                    (sum, d) => sum + Number(d.value || 0),
                    0
                );

                return (
                    <div
                        key={stage}
                        onDragOver={(e) => handleDragOverColumn(e, stage)}
                        onDragLeave={() => {
                            if (activeDropStage === stage) {
                                setActiveDropStage(null);
                            }
                        }}
                        onDrop={(e) => handleDropOnColumn(e, stage)}
                        className={`rounded-2xl border border-terrazzo-200 border-t-4 ${style.accent} bg-terrazzo-100/75 flex flex-col min-h-[460px] transition-all ${
                            activeDropStage === stage ? style.dropRing : ''
                        }`}
                    >
                        <div className="p-4 border-b border-terrazzo-200 flex items-center justify-between gap-2">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-semibold text-terrazzo-900">
                                        {stageOption.label}
                                    </h3>
                                    <span
                                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${style.badge}`}
                                    >
                                        {columnDeals.length}
                                    </span>
                                </div>
                                <p className="text-xs text-terrazzo-700 font-medium mt-1">
                                    ${columnTotal.toLocaleString(undefined, {
                                        minimumFractionDigits: 0,
                                        maximumFractionDigits: 2,
                                    })}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => onAddDeal(stage)}
                                title={`Add deal to ${stageOption.label}`}
                                className="p-1.5 rounded-lg text-terrazzo-600 hover:text-terrazzo-900 hover:bg-white transition-colors"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-3 space-y-3 flex-1">
                            {columnDeals.length === 0 ? (
                                <div className="h-28 rounded-xl border border-dashed border-terrazzo-300 flex items-center justify-center text-xs text-terrazzo-500">
                                    Drop deal here
                                </div>
                            ) : (
                                columnDeals.map((deal, index) => (
                                    <div
                                        key={deal.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, deal.id)}
                                        onDragEnd={() => {
                                            setDraggedDealId(null);
                                            setActiveDropStage(null);
                                        }}
                                        onDragOver={(e) => handleDragOverColumn(e, stage)}
                                        onDrop={(e) => handleDropOnCard(e, stage, index)}
                                        className={`group rounded-xl border border-terrazzo-200 bg-white p-3.5 cursor-grab active:cursor-grabbing hover:border-terracotta-300 hover:shadow-md transition-all ${
                                            draggedDealId === deal.id
                                                ? 'opacity-40 scale-[0.98]'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-start gap-1.5 min-w-0">
                                                <GripVertical className="h-4 w-4 text-terrazzo-400 shrink-0 mt-0.5" />
                                                <h4 className="text-sm font-medium text-terrazzo-900 leading-snug break-words">
                                                    {deal.title}
                                                </h4>
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => onEditDeal(deal)}
                                                    className="p-1 rounded text-terrazzo-500 hover:text-terrazzo-900 hover:bg-terrazzo-100"
                                                    title="Edit deal"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteDeal(deal)}
                                                    className="p-1 rounded text-terrazzo-500 hover:text-rose-600 hover:bg-rose-50"
                                                    title="Delete deal"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-2.5 text-base font-bold text-terracotta-700">
                                            {deal.currency}{' '}
                                            {Number(deal.value).toLocaleString(undefined, {
                                                minimumFractionDigits: 0,
                                                maximumFractionDigits: 2,
                                            })}
                                        </div>

                                        <div className="mt-3 space-y-1.5 text-xs text-terrazzo-600">
                                            {deal.contact && (
                                                <div className="flex items-center gap-1.5 truncate">
                                                    <UserIcon className="h-3.5 w-3.5 text-terrazzo-500 shrink-0" />
                                                    <span className="truncate">
                                                        {`${deal.contact.first_name} ${deal.contact.last_name ?? ''}`.trim()}
                                                    </span>
                                                </div>
                                            )}
                                            {deal.contact?.company && (
                                                <div className="flex items-center gap-1.5 truncate">
                                                    <Building2 className="h-3.5 w-3.5 text-terrazzo-500 shrink-0" />
                                                    <span className="truncate">
                                                        {deal.contact.company}
                                                    </span>
                                                </div>
                                            )}
                                            {deal.expected_close_date && (
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5 text-terrazzo-500 shrink-0" />
                                                    <span>
                                                        {deal.expected_close_date.slice(0, 10)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-3 pt-2.5 border-t border-terrazzo-200/80">
                                            <select
                                                aria-label={`Move ${deal.title} stage`}
                                                value={deal.stage}
                                                onChange={(e) =>
                                                    moveDealOptimistically(
                                                        deal.id,
                                                        e.target.value as DealStageValue
                                                    )
                                                }
                                                className="w-full rounded-lg border border-terrazzo-200 bg-terrazzo-50 px-2.5 py-1 text-[11px] text-terrazzo-800 focus:border-terracotta-500 focus:outline-none"
                                            >
                                                {dealStages.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        Stage: {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
