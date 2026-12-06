<?php

namespace App\WorkflowEngine\Support;

use App\WorkflowEngine\Contracts\NodeHandlerInterface;
use Illuminate\Contracts\Container\Container;
use InvalidArgumentException;

class NodeRegistry
{
    /**
     * @var array<string, class-string<NodeHandlerInterface>>
     */
    private array $handlers = [];

    public function __construct(private readonly Container $container) {}

    /**
     * @param  class-string<NodeHandlerInterface>  $handlerClass
     */
    public function register(string $handlerClass): void
    {
        if (! is_subclass_of($handlerClass, NodeHandlerInterface::class)) {
            throw new InvalidArgumentException(
                sprintf('Class [%s] must implement %s.', $handlerClass, NodeHandlerInterface::class)
            );
        }

        $this->handlers[$handlerClass::type()] = $handlerClass;
    }

    public function has(string $type): bool
    {
        return isset($this->handlers[$type]);
    }

    public function resolve(string $type): NodeHandlerInterface
    {
        if (! $this->has($type)) {
            throw new InvalidArgumentException(sprintf('No node handler registered for type [%s].', $type));
        }

        return $this->container->make($this->handlers[$type]);
    }

    /**
     * @return list<string>
     */
    public function registeredTypes(): array
    {
        return array_keys($this->handlers);
    }
}
