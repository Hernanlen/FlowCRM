<?php

namespace App\WorkflowEngine\Support;

use Illuminate\Support\Arr;

class VariableResolver
{
    private const EXACT_EXPRESSION_PATTERN = '/^\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}$/';

    private const INLINE_EXPRESSION_PATTERN = '/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/';

    /**
     * Recursively resolve template expressions like {{trigger.email}} or {{steps.node_1.id}}.
     *
     * @param  array<string, mixed>  $context
     */
    public function resolve(mixed $value, array $context): mixed
    {
        if (is_array($value)) {
            $resolved = [];

            foreach ($value as $key => $item) {
                $resolvedKey = is_string($key) ? (string) $this->resolveString($key, $context) : $key;
                $resolved[$resolvedKey] = $this->resolve($item, $context);
            }

            return $resolved;
        }

        if (is_string($value)) {
            return $this->resolveString($value, $context);
        }

        return $value;
    }

    /**
     * Resolve a single string, preserving the underlying type when the entire string
     * consists of a single template placeholder.
     *
     * @param  array<string, mixed>  $context
     */
    public function resolveString(string $input, array $context): mixed
    {
        if (preg_match(self::EXACT_EXPRESSION_PATTERN, $input, $matches) === 1) {
            return Arr::get($context, $matches[1]);
        }

        if (! str_contains($input, '{{')) {
            return $input;
        }

        return preg_replace_callback(
            self::INLINE_EXPRESSION_PATTERN,
            function (array $matches) use ($context): string {
                $resolved = Arr::get($context, $matches[1]);

                return $this->stringifyValue($resolved);
            },
            $input
        ) ?? $input;
    }

    private function stringifyValue(mixed $value): string
    {
        if ($value === null) {
            return '';
        }

        if (is_bool($value)) {
            return $value ? 'true' : 'false';
        }

        if (is_scalar($value)) {
            return (string) $value;
        }

        $encoded = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return $encoded === false ? '' : $encoded;
    }
}
