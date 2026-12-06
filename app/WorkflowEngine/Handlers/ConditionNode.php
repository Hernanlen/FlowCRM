<?php

namespace App\WorkflowEngine\Handlers;

use App\WorkflowEngine\Contracts\NodeHandlerInterface;
use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeResult;
use App\WorkflowEngine\Support\VariableResolver;

class ConditionNode implements NodeHandlerInterface
{
    public function __construct(private readonly VariableResolver $resolver) {}

    public static function type(): string
    {
        return 'condition';
    }

    public function execute(array $nodeConfig, ExecutionContext $context): NodeResult
    {
        $resolved = $this->resolver->resolve($nodeConfig, $context->toResolutionContext());

        $left = $resolved['left'] ?? ($resolved['field'] ?? null);
        $operator = strtolower(trim((string) ($resolved['operator'] ?? 'equals')));
        $right = $resolved['right'] ?? ($resolved['value'] ?? null);

        $matched = $this->evaluate($left, $operator, $right);

        return NodeResult::success(
            output: [
                'matched' => $matched,
                'branch' => $matched ? 'true' : 'false',
                'left' => $left,
                'operator' => $operator,
                'right' => $right,
            ],
            nextHandle: $matched ? 'true' : 'false',
        );
    }

    private function evaluate(mixed $left, string $operator, mixed $right): bool
    {
        return match ($operator) {
            'equals', '==' => $this->compareEquals($left, $right),
            'not_equals', '!=' => ! $this->compareEquals($left, $right),
            'strict_equals', '===' => $left === $right,
            'greater_than', '>' => is_numeric($left) && is_numeric($right) && (float) $left > (float) $right,
            'greater_than_or_equal', '>=' => is_numeric($left) && is_numeric($right) && (float) $left >= (float) $right,
            'less_than', '<' => is_numeric($left) && is_numeric($right) && (float) $left < (float) $right,
            'less_than_or_equal', '<=' => is_numeric($left) && is_numeric($right) && (float) $left <= (float) $right,
            'contains' => $this->contains($left, $right),
            'not_contains' => ! $this->contains($left, $right),
            'starts_with' => is_scalar($left) && is_scalar($right) && str_starts_with((string) $left, (string) $right),
            'ends_with' => is_scalar($left) && is_scalar($right) && str_ends_with((string) $left, (string) $right),
            'is_empty' => $this->isEmpty($left),
            'is_not_empty' => ! $this->isEmpty($left),
            'in' => $this->inList($left, $right),
            default => false,
        };
    }

    private function compareEquals(mixed $left, mixed $right): bool
    {
        if (is_numeric($left) && is_numeric($right)) {
            return (float) $left === (float) $right;
        }

        if (is_bool($left) || is_bool($right)) {
            return filter_var($left, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE)
                === filter_var($right, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        }

        return $left == $right;
    }

    private function contains(mixed $haystack, mixed $needle): bool
    {
        if (is_array($haystack)) {
            return in_array($needle, $haystack, false);
        }

        if ($haystack === null || $needle === null || is_array($needle)) {
            return false;
        }

        return str_contains(mb_strtolower((string) $haystack), mb_strtolower((string) $needle));
    }

    private function isEmpty(mixed $value): bool
    {
        if ($value === null) {
            return true;
        }

        if (is_string($value)) {
            return trim($value) === '';
        }

        if (is_array($value)) {
            return $value === [];
        }

        return false;
    }

    private function inList(mixed $left, mixed $right): bool
    {
        if (is_string($right)) {
            $right = array_map('trim', explode(',', $right));
        }

        if (! is_array($right)) {
            return false;
        }

        return in_array($left, $right, false);
    }
}
