<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkspaceController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        /** @var User $user */
        $user = $request->user();

        $workspace = DB::transaction(function () use ($user, $validated): Workspace {
            $workspace = Workspace::create([
                'owner_id' => $user->id,
                'name' => $validated['name'],
                'settings' => ['currency' => 'USD', 'timezone' => 'UTC'],
            ]);

            $workspace->members()->attach($user->id, ['role' => 'owner']);
            $user->forceFill(['current_workspace_id' => $workspace->id])->save();
            $user->setRelation('currentWorkspace', $workspace);

            return $workspace;
        });

        return redirect()
            ->route('dashboard')
            ->with('success', "Switched to workspace \"{$workspace->name}\".");
    }

    public function switch(Request $request, Workspace $workspace): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $hasAccess = $workspace->owner_id === $user->id
            || $workspace->members()->where('users.id', $user->id)->exists();

        abort_unless($hasAccess, 403);

        $user->forceFill(['current_workspace_id' => $workspace->id])->save();
        $user->setRelation('currentWorkspace', $workspace);

        return redirect()
            ->route('dashboard')
            ->with('success', "Switched to workspace \"{$workspace->name}\".");
    }
}
