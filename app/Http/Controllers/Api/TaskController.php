<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Services\TaskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function __construct(protected TaskService $taskService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $projectId = $request->query('project_id');

        if ($projectId) {
            $tasks = $this->taskService->getForProject((int)$projectId);
        } else {
            $tasks = $this->taskService->getAll();
        }

        return response()->json(['data' => TaskResource::collection($tasks)]);
    }

    public function show(int $id): JsonResponse
    {
        $task = $this->taskService->getById($id);

        if (!$task) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        return response()->json(['data' => new TaskResource($task)]);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = $this->taskService->create($request->validated());

        // Ensure relations are loaded for response
        $task = $this->taskService->getById($task->id);

        return response()->json(['data' => new TaskResource($task), 'message' => 'Task created.'], 201);
    }

    public function update(UpdateTaskRequest $request, int $id): JsonResponse
    {
        $task = $this->taskService->getById($id);

        if (!$task) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        if (auth()->user()?->role !== 'admin' && $task->assigned_to !== auth()->id()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $updated = $this->taskService->update($id, $request->validated());

        if (!$updated) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        $task = $this->taskService->getById($id);

        return response()->json(['data' => new TaskResource($task), 'message' => 'Task updated.']);
    }

    public function destroy(int $id): JsonResponse
    {
        $deleted = $this->taskService->delete($id);

        if (!$deleted) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        return response()->json(['message' => 'Task deleted.']);
    }
}
