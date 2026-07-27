<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function __construct(protected ProjectService $projectService)
    {
    }

    public function index(): JsonResponse
    {
        $projects = $this->projectService->getAll();

        return response()->json([
            'data' => ProjectResource::collection($projects),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $project = $this->projectService->getById($id);

        if (!$project) {
            return response()->json(['message' => 'Project not found.'], 404);
        }

        return response()->json([
            'data' => new ProjectResource($project),
        ]);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = $this->projectService->create($request->validated());

        return response()->json([
            'data' => new ProjectResource($project),
            'message' => 'Project created successfully.',
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        if ($request->user()?->role !== 'admin') {
            return response()->json(['message' => 'Forbidden. Admin role required.'], 403);
        }

        $data = $request->only(['name', 'description', 'member_ids']);
        $updated = $this->projectService->update($id, $data);

        if (!$updated) {
            return response()->json(['message' => 'Project not found.'], 404);
        }

        $project = $this->projectService->getById($id);

        return response()->json([
            'data' => new ProjectResource($project->load('members')),
            'message' => 'Project updated successfully.',
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        if ($request->user()?->role !== 'admin') {
            return response()->json(['message' => 'Forbidden. Admin role required.'], 403);
        }

        $deleted = $this->projectService->delete($id);

        if (!$deleted) {
            return response()->json(['message' => 'Project not found.'], 404);
        }

        return response()->json(['message' => 'Project deleted successfully.']);
    }
}
