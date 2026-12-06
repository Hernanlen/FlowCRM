<?php

namespace App\WorkflowEngine\Handlers;

use App\Models\Credential;
use App\WorkflowEngine\Contracts\NodeHandlerInterface;
use App\WorkflowEngine\Support\ExecutionContext;
use App\WorkflowEngine\Support\NodeResult;
use App\WorkflowEngine\Support\VariableResolver;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Throwable;

class HttpRequestNode implements NodeHandlerInterface
{
    private const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

    public function __construct(private readonly VariableResolver $resolver) {}

    public static function type(): string
    {
        return 'http_request';
    }

    public function execute(array $nodeConfig, ExecutionContext $context): NodeResult
    {
        $resolved = $this->resolver->resolve($nodeConfig, $context->toResolutionContext());

        $url = trim((string) ($resolved['url'] ?? ''));
        $method = strtoupper(trim((string) ($resolved['method'] ?? 'POST')));
        $timeout = max(1, min(60, (int) ($resolved['timeout'] ?? 15)));
        $failOnError = array_key_exists('fail_on_error', $resolved)
            ? (bool) $resolved['fail_on_error']
            : true;

        if (! $this->isValidHttpUrl($url)) {
            return NodeResult::failure('HttpRequestNode requires a valid http or https URL.');
        }

        if (! in_array($method, self::ALLOWED_METHODS, true)) {
            return NodeResult::failure(sprintf('Unsupported HTTP method [%s].', $method));
        }

        $headers = $this->normalizeStringMap($resolved['headers'] ?? []);
        $query = $this->normalizeQuery($resolved['query'] ?? []);
        $body = $resolved['body'] ?? null;

        try {
            $client = Http::timeout($timeout)->withHeaders($headers);

            if (! empty($resolved['credential_id'])) {
                $client = $this->applyCredential($client, (int) $resolved['credential_id'], $context->getWorkspaceId());
            }

            $options = [];
            if ($query !== []) {
                $options['query'] = $query;
            }

            if ($method !== 'GET' && $body !== null) {
                if (is_array($body)) {
                    $options['json'] = $body;
                } else {
                    $options['body'] = (string) $body;
                }
            }

            $response = $client->send($method, $url, $options);
            $decodedBody = $response->json();

            $output = [
                'status' => $response->status(),
                'successful' => $response->successful(),
                'headers' => $response->headers(),
                'body' => $decodedBody ?? $response->body(),
            ];

            if ($failOnError && $response->failed()) {
                return NodeResult::failure(
                    sprintf('HTTP request failed with status %d.', $response->status()),
                    $output
                );
            }

            return NodeResult::success($output);
        } catch (Throwable $exception) {
            return NodeResult::failure($exception->getMessage());
        }
    }

    private function isValidHttpUrl(string $url): bool
    {
        if (filter_var($url, FILTER_VALIDATE_URL) === false) {
            return false;
        }

        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));

        return in_array($scheme, ['http', 'https'], true);
    }

    /**
     * @return array<string, string>
     */
    private function normalizeStringMap(mixed $raw): array
    {
        if (! is_array($raw)) {
            return [];
        }

        $headers = [];
        foreach ($raw as $key => $value) {
            if (is_string($key) && is_scalar($value)) {
                $headers[$key] = (string) $value;
            }
        }

        return $headers;
    }

    /**
     * @return array<string, mixed>
     */
    private function normalizeQuery(mixed $raw): array
    {
        return is_array($raw) ? $raw : [];
    }

    private function applyCredential(PendingRequest $client, int $credentialId, int $workspaceId): PendingRequest
    {
        $credential = Credential::query()
            ->where('workspace_id', $workspaceId)
            ->find($credentialId);

        if ($credential === null) {
            return $client;
        }

        $data = is_array($credential->data) ? $credential->data : [];
        $credential->forceFill(['last_used_at' => now()])->save();

        return match ($credential->type) {
            'bearer_token' => ! empty($data['token'])
                ? $client->withToken((string) $data['token'])
                : $client,
            'api_key' => ! empty($data['header']) && ! empty($data['key'])
                ? $client->withHeader((string) $data['header'], (string) $data['key'])
                : $client,
            'basic_auth' => isset($data['username'], $data['password'])
                ? $client->withBasicAuth((string) $data['username'], (string) $data['password'])
                : $client,
            default => $client,
        };
    }
}
