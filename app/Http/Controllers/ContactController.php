<?php

namespace App\Http\Controllers;

use App\Http\Requests\Contact\StoreContactRequest;
use App\Http\Requests\Contact\UpdateContactRequest;
use App\Models\Contact;
use App\Services\WorkspaceContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function __construct(private readonly WorkspaceContext $workspaceContext) {}

    public function index(Request $request): Response
    {
        $workspace = $this->workspaceContext->current($request);
        $search = trim((string) $request->query('search', ''));
        $source = trim((string) $request->query('source', ''));

        $contacts = Contact::query()
            ->where('workspace_id', $workspace->id)
            ->withCount('deals')
            ->when($search !== '', function ($query) use ($search): void {
                $pattern = '%'.$search.'%';
                $query->where(function ($subQuery) use ($pattern): void {
                    $subQuery->where('first_name', 'ilike', $pattern)
                        ->orWhere('last_name', 'ilike', $pattern)
                        ->orWhere('email', 'ilike', $pattern)
                        ->orWhere('company', 'ilike', $pattern);
                });
            })
            ->when($source !== '', fn ($query) => $query->where('source', $source))
            ->latest('id')
            ->paginate(12)
            ->withQueryString();

        $sources = Contact::query()
            ->where('workspace_id', $workspace->id)
            ->distinct()
            ->pluck('source')
            ->filter()
            ->values();

        return Inertia::render('Contacts/Index', [
            'contacts' => $contacts,
            'filters' => [
                'search' => $search,
                'source' => $source,
            ],
            'sources' => $sources,
        ]);
    }

    public function store(StoreContactRequest $request): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        $validated = $request->validated();

        Contact::create([
            'workspace_id' => $workspace->id,
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'] ?? null,
            'email' => $validated['email'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'company' => $validated['company'] ?? null,
            'job_title' => $validated['job_title'] ?? null,
            'source' => $validated['source'] ?? 'manual',
            'tags' => array_values(array_unique($validated['tags'] ?? [])),
            'custom_fields' => $validated['custom_fields'] ?? [],
        ]);

        return redirect()
            ->route('contacts.index')
            ->with('success', 'Contact created successfully.');
    }

    public function update(UpdateContactRequest $request, Contact $contact): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($contact->workspace_id !== $workspace->id, 404);

        $validated = $request->validated();

        $contact->update([
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'] ?? null,
            'email' => $validated['email'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'company' => $validated['company'] ?? null,
            'job_title' => $validated['job_title'] ?? null,
            'source' => $validated['source'] ?? $contact->source,
            'tags' => array_values(array_unique($validated['tags'] ?? [])),
            'custom_fields' => $validated['custom_fields'] ?? [],
        ]);

        return redirect()
            ->route('contacts.index')
            ->with('success', 'Contact updated successfully.');
    }

    public function destroy(Request $request, Contact $contact): RedirectResponse
    {
        $workspace = $this->workspaceContext->current($request);
        abort_if($contact->workspace_id !== $workspace->id, 404);

        $contact->delete();

        return redirect()
            ->route('contacts.index')
            ->with('success', 'Contact deleted successfully.');
    }
}
