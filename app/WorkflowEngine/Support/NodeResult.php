<?php

namespace App\WorkflowEngine\Support;

readonly class NodeResult
{
    public const STATUS_SUCCESS = 'success';

    public const STATUS_FAILED = 'failed';

    /**
     * @param  array<string, mixed>  $output
     */
    public function __construct(
        public string $status,
        public array $output = [],
        public ?string $nextHandle = null,
        public ?string $error = null,
    ) {}

    /**
     * @param  array<string, mixed>  $output
     */
    public static function success(array $output = [], ?string $nextHandle = null): self
    {
        return new self(
            status: self::STATUS_SUCCESS,
            output: $output,
            nextHandle: $nextHandle,
        );
    }

    /**
     * @param  array<string, mixed>  $output
     */
    public static function failure(string $error, array $output = []): self
    {
        return new self(
            status: self::STATUS_FAILED,
            output: $output,
            error: $error,
        );
    }

    public function isSuccess(): bool
    {
        return $this->status === self::STATUS_SUCCESS;
    }
}
