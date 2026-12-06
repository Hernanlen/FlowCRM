<?php

namespace App\Http\Controllers;

use App\Http\Requests\Credential\StoreCredentialRequest;
use App\Models\Credential;
use App\Services\WorkspaceContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CredentialController extends Controller
{
    public function __construct(private readonly WorkspaceContext $workspaceContext) {}

    public function index(Request $request): Response
    {
        $workspace = $this->workspaceContext->current($request);

        $credentials = Credential::query()
            ->where('workspace_id', $workspace->id)
            ->latest('id')
            ->get(['id', 'workspace_id', 'name', 'type', 'metadata', 'last_used_at', 'created_at']);

        return Inertia::render('Credentials/Index', [
            'credentials' => $credentials,
        ]);
    }

    public function store(StoreCredentialRequest $request): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        $validated = $request->validated();

        $metadata = match ($validated['type']) {
            'api_key' => ['header' => $validated['data']['header'] ?? 'X-API-Key'],
            'basic_auth' => ['username' => $validated['data']['username'] ?? ''],
            default => [],
        };

        Credential::create([
            'workspace_id' => $workspace->id,
            'name' => $validated['name'],
            'type' => $validated['type'],
            'data' => $validated['data'],
            'metadata' => $metadata,
        ]);

        return redirect()
            ->route('credentials.index')
            ->with('success', 'Credential stored securely.');
    }

    public function destroy(Request $request, Credential $credential): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($credential->workspace_id !== $workspace->id, 404);

        $credential->delete();

        return redirect()
            ->route('credentials.index')
            ->with('success', 'Credential deleted.');
    }
}
