<?php

namespace App\Http\Middleware;

use App\Enums\DealStage;
use App\Services\WorkspaceContext;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $currentWorkspace = null;
        $workspaces = [];

        if ($user !== null) {
            $workspaceContext = app(WorkspaceContext::class);
            try {
                $resolved = $workspaceContext->current($request);
                $currentWorkspace = $resolved->only(['id', 'name', 'slug']);
            } catch (\RuntimeException) {
                $currentWorkspace = null;
            }

            $workspaces = $user->workspaces()
                ->orderBy('workspaces.name')
                ->get(['workspaces.id', 'workspaces.name', 'workspaces.slug'])
                ->map(fn ($ws) => $ws->only(['id', 'name', 'slug']))
                ->values()
                ->all();
        }

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'FlowCRM'),
            'appDomain' => config('app.domain', 'app.flowcrm.io'),
            'appUrl' => config('app.url', 'http://localhost:8000'),
            'auth' => [
                'user' => $user?->only(['id', 'name', 'email', 'current_workspace_id']),
                'currentWorkspace' => $currentWorkspace,
                'workspaces' => $workspaces,
            ],
            'dealStages' => array_map(
                static fn (DealStage $stage): array => [
                    'value' => $stage->value,
                    'label' => $stage->label(),
                ],
                DealStage::cases()
            ),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
