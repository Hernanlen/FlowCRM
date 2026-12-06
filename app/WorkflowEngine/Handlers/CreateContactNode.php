<?php

namespace App\WorkflowEngine\Handlers;

use App\Models\Contact;
use App\WorkflowEngine\Contracts\NodeHandlerInterface;
use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeResult;
use App\WorkflowEngine\Support\VariableResolver;
use Illuminate\Support\Facades\DB;
use Throwable;

class CreateContactNode implements NodeHandlerInterface
{
    public function __construct(private readonly VariableResolver $resolver) {}

    public static function type(): string
    {
        return 'create_contact';
    }

    public function execute(array $nodeConfig, ExecutionContext $context): NodeResult
    {
        $resolved = $this->resolver->resolve($nodeConfig, $context->toResolutionContext());

        $email = $this->normalizeNullableString($resolved['email'] ?? null);
        $firstName = $this->normalizeNullableString($resolved['first_name'] ?? null);

        if ($email === null && $firstName === null) {
            return NodeResult::failure('CreateContactNode requires at least an email or first_name.');
        }

        if ($firstName === null && $email !== null) {
            $firstName = strstr($email, '@', true) ?: 'Unknown';
        }

        $attributes = [
            'first_name' => $firstName,
            'last_name' => $this->normalizeNullableString($resolved['last_name'] ?? null),
            'phone' => $this->normalizeNullableString($resolved['phone'] ?? null),
            'company' => $this->normalizeNullableString($resolved['company'] ?? null),
            'job_title' => $this->normalizeNullableString($resolved['job_title'] ?? null),
            'source' => $this->normalizeNullableString($resolved['source'] ?? null) ?? 'workflow',
        ];

        $incomingTags = $this->normalizeTags($resolved['tags'] ?? []);
        $incomingCustomFields = is_array($resolved['custom_fields'] ?? null) ? $resolved['custom_fields'] : [];

        try {
            $contact = DB::transaction(function () use (
                $context,
                $email,
                $attributes,
                $incomingTags,
                $incomingCustomFields
            ): Contact {
                $workspaceId = $context->getWorkspaceId();

                if ($email !== null) {
                    $existing = Contact::withTrashed()
                        ->where('workspace_id', $workspaceId)
                        ->where('email', $email)
                        ->first();

                    if ($existing !== null) {
                        if ($existing->trashed()) {
                            $existing->restore();
                        }

                        $mergedTags = array_values(array_unique(array_merge(
                            is_array($existing->tags) ? $existing->tags : [],
                            $incomingTags
                        )));

                        $mergedCustomFields = array_merge(
                            is_array($existing->custom_fields) ? $existing->custom_fields : [],
                            $incomingCustomFields
                        );

                        $filteredAttributes = array_filter(
                            $attributes,
                            static fn (mixed $val): bool => $val !== null
                        );

                        $existing->fill($filteredAttributes);
                        $existing->tags = $mergedTags;
                        $existing->custom_fields = $mergedCustomFields;
                        $existing->save();

                        return $existing;
                    }
                }

                return Contact::create([
                    'workspace_id' => $workspaceId,
                    'email' => $email,
                    ...$attributes,
                    'tags' => $incomingTags,
                    'custom_fields' => $incomingCustomFields,
                ]);
            });
        } catch (Throwable $exception) {
            return NodeResult::failure($exception->getMessage());
        }

        return NodeResult::success([
            'id' => $contact->id,
            'workspace_id' => $contact->workspace_id,
            'first_name' => $contact->first_name,
            'last_name' => $contact->last_name,
            'email' => $contact->email,
            'phone' => $contact->phone,
            'company' => $contact->company,
            'job_title' => $contact->job_title,
            'source' => $contact->source,
            'tags' => $contact->tags,
            'custom_fields' => $contact->custom_fields,
            'was_recently_created' => $contact->wasRecentlyCreated,
        ]);
    }

    private function normalizeNullableString(mixed $value): ?string
    {
        if ($value === null || is_array($value) || is_object($value)) {
            return null;
        }

        $trimmed = trim((string) $value);

        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * @return list<string>
     */
    private function normalizeTags(mixed $rawTags): array
    {
        if (is_string($rawTags)) {
            $rawTags = explode(',', $rawTags);
        }

        if (! is_array($rawTags)) {
            return [];
        }

        $tags = [];
        foreach ($rawTags as $tag) {
            if (is_scalar($tag)) {
                $clean = trim((string) $tag);
                if ($clean !== '') {
                    $tags[] = $clean;
                }
            }
        }

        return array_values(array_unique($tags));
    }
}
