<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Query\Expression;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workflows', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->uuid('webhook_token')->unique();
            $table->boolean('is_active')->default(false)->index();
            $table->string('trigger_type', 50)->default('webhook');
            $table->jsonb('definition')->default(new Expression("'{\"nodes\":[],\"edges\":[]}'::jsonb"));
            $table->jsonb('settings')->default(new Expression("'{}'::jsonb"));
            $table->timestamp('last_executed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['workspace_id', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workflows');
    }
};
