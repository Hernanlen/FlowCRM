<?php

namespace App\Enums;

enum DealStage: string
{
    case Lead = 'lead';
    case Contacted = 'contacted';
    case Proposal = 'proposal';
    case Won = 'won';
    case Lost = 'lost';

    public function label(): string
    {
        return match ($this) {
            self::Lead => 'Lead (Prospecto)',
            self::Contacted => 'Contactado',
            self::Proposal => 'Propuesta',
            self::Won => 'Ganado',
            self::Lost => 'Perdido',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $case) => $case->value, self::cases());
    }
}
