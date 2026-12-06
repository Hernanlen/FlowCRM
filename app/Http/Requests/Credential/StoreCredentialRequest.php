<?php

namespace App\Http\Requests\Credential;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCredentialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $type = (string) $this->input('type');

        return [
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', Rule::in(['bearer_token', 'api_key', 'basic_auth'])],
            'data' => ['required', 'array'],
            'data.token' => [Rule::requiredIf($type === 'bearer_token'), 'nullable', 'string'],
            'data.header' => [Rule::requiredIf($type === 'api_key'), 'nullable', 'string', 'max:100'],
            'data.key' => [Rule::requiredIf($type === 'api_key'), 'nullable', 'string'],
            'data.username' => [Rule::requiredIf($type === 'basic_auth'), 'nullable', 'string'],
            'data.password' => [Rule::requiredIf($type === 'basic_auth'), 'nullable', 'string'],
        ];
    }
}
