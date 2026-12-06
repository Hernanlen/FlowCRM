<?php

namespace App\Http\Requests\Workflow;

use App\WorkflowEngine\Support\NodeRegistry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWorkflowRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(NodeRegistry $registry): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'is_active' => ['sometimes', 'boolean'],
            'definition' => ['sometimes', 'array'],
            'definition.nodes' => ['required_with:definition', 'array'],
            'definition.nodes.*.id' => ['required', 'string', 'max:100'],
            'definition.nodes.*.type' => ['required', 'string', Rule::in($registry->registeredTypes())],
            'definition.nodes.*.position' => ['required', 'array'],
            'definition.nodes.*.position.x' => ['required', 'numeric'],
            'definition.nodes.*.position.y' => ['required', 'numeric'],
            'definition.nodes.*.data' => ['required', 'array'],
            'definition.edges' => ['present_with:definition', 'array'],
            'definition.edges.*.id' => ['required', 'string', 'max:150'],
            'definition.edges.*.source' => ['required', 'string', 'max:100'],
            'definition.edges.*.target' => ['required', 'string', 'max:100'],
            'definition.edges.*.sourceHandle' => ['nullable', 'string', 'max:50'],
            'definition.edges.*.targetHandle' => ['nullable', 'string', 'max:50'],
        ];
    }
}
