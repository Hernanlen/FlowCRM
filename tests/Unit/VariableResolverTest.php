<?php

namespace Tests\Unit;

use App\WorkflowEngine\Support\VariableResolver;
use PHPUnit\Framework\TestCase;

class VariableResolverTest extends TestCase
{
    public function test_it_resolves_exact_and_inline_expressions(): void
    {
        $resolver = new VariableResolver();

        $context = [
            'trigger' => [
                'email' => 'ada@lovelace.dev',
                'amount' => 2500,
                'meta' => ['plan' => 'enterprise'],
            ],
            'steps' => [
                'node_1' => ['id' => 42],
            ],
        ];

        $this->assertSame('ada@lovelace.dev', $resolver->resolve('{{trigger.email}}', $context));
        $this->assertSame(2500, $resolver->resolve('{{trigger.amount}}', $context));
        $this->assertSame(
            'Contact #42 (ada@lovelace.dev) on enterprise',
            $resolver->resolve('Contact #{{steps.node_1.id}} ({{trigger.email}}) on {{trigger.meta.plan}}', $context)
        );
    }

    public function test_it_resolves_nested_arrays(): void
    {
        $resolver = new VariableResolver();

        $resolved = $resolver->resolve(
            [
                'event' => 'lead',
                'payload' => [
                    'contact_id' => '{{steps.node_1.id}}',
                    'email' => '{{trigger.email}}',
                ],
            ],
            [
                'trigger' => ['email' => 'grace@hopper.dev'],
                'steps' => ['node_1' => ['id' => 99]],
            ]
        );

        $this->assertSame([
            'event' => 'lead',
            'payload' => [
                'contact_id' => 99,
                'email' => 'grace@hopper.dev',
            ],
        ], $resolved);
    }
}
