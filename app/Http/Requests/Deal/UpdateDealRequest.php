<?php

namespace App\Http\Requests\Deal;

use App\Enums\DealStage;
use App\Services\WorkspaceContext;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDealRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(WorkspaceContext $workspaceContext): array
    {
        $workspaceId = $workspaceContext->current($this)->id;

        return [
            'title' => ['required', 'string', 'max:255'],
            'value' => ['required', 'numeric', 'min:0', 'max:999999999999.99'],
            'currency' => ['nullable', 'string', 'size:3'],
            'stage' => ['required', Rule::in(DealStage::values())],
            'contact_id' => [
                'nullable',
                'integer',
                Rule::exists('contacts', 'id')->where(fn ($query) => $query->where('workspace_id', $workspaceId)->whereNull('deleted_at')),
            ],
            'expected_close_date' => ['nullable', 'date'],
            'metadata' => ['nullable', 'array'],
        ];
    }
}
