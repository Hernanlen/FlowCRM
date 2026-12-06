<?php

namespace App\Services;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\Request;
use RuntimeException;

class WorkspaceContext
{
    public function current(Request $request): Workspace
    {
        $user = $request->user();

        if ($user instanceof User) {
            if ($user->currentWorkspace !== null) {
                return $user->currentWorkspace;
            }

            $userWorkspace = $user->workspaces()->first() ?? $user->ownedWorkspaces()->first();
            if ($userWorkspace !== null) {
                return $userWorkspace;
            }
        }

        $fallbackWorkspace = Workspace::query()->orderBy('id')->first();

        if ($fallbackWorkspace === null) {
            throw new RuntimeException('No workspace exists. Run database seeders or create a workspace first.');
        }

        return $fallbackWorkspace;
    }
}
