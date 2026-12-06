<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Workflow extends Model
{
    use HasFactory;
    use SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'workspace_id',
        'name',
        'description',
        'webhook_token',
        'is_active',
        'trigger_type',
        'definition',
        'settings',
        'last_executed_at',
    ];

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'is_active' => false,
        'trigger_type' => 'webhook',
        'definition' => '{"nodes":[],"edges":[]}',
        'settings' => '{}',
    ];

    protected static function booted(): void
    {
        static::creating(function (Workflow $workflow): void {
            if (empty($workflow->webhook_token)) {
                $workflow->webhook_token = (string) Str::uuid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'definition' => 'array',
            'settings' => 'array',
            'last_executed_at' => 'datetime',
        ];
    }

    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    public function executions(): HasMany
    {
        return $this->hasMany(WorkflowExecution::class)->latest('id');
    }

    public function getWebhookUrlAttribute(): string
    {
        return url("/api/webhooks/{$this->webhook_token}");
    }
}
