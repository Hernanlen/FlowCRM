<?php

namespace App\Jobs;

use App\Enums\WorkflowExecutionStatus;
use App\Models\WorkflowExecution;
use App\WorkflowEngine\WorkflowRunner;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class ExecuteWorkflowJob implements ShouldQueue
{
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 3;

    public int $timeout = 120;

    /**
     * @var list<int>
     */
    public array $backoff = [10, 30, 60];

    public function __construct(public readonly int $executionId) {}

    public function handle(WorkflowRunner $runner): void
    {
        $execution = WorkflowExecution::query()
            ->with('workflow')
            ->find($this->executionId);

        if ($execution === null) {
            return;
        }

        if ($execution->status === WorkflowExecutionStatus::Cancelled) {
            return;
        }

        $runner->run($execution);
    }

    public function failed(?Throwable $exception): void
    {
        $execution = WorkflowExecution::query()->find($this->executionId);

        if ($execution === null) {
            return;
        }

        $execution->forceFill([
            'status' => WorkflowExecutionStatus::Failed,
            'error_message' => $exception?->getMessage() ?? 'Workflow execution job failed unexpectedly.',
            'finished_at' => now(),
        ])->save();
    }
}
