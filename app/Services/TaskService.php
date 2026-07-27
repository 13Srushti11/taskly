<?php

namespace App\Services;

use App\Events\TaskAssigned;
use App\Models\Task;
use App\Repositories\Contracts\TaskRepositoryInterface;
use Illuminate\Support\Collection;

class TaskService
{
    public function __construct(protected TaskRepositoryInterface $taskRepository)
    {
    }

    public function getAll(): Collection
    {
        $user = auth()->user();

        if ($user?->role !== 'admin') {
            return $this->taskRepository->all()->filter(fn ($task) => $task->assigned_to === $user?->id);
        }

        return $this->taskRepository->all();
    }

    public function getById(int $id): ?Task
    {
        $task = $this->taskRepository->find($id);
        $user = auth()->user();

        if ($task && $user?->role !== 'admin' && $task->assigned_to !== $user?->id) {
            return null;
        }

        return $task;
    }

    public function getForProject(int $projectId): Collection
    {
        $user = auth()->user();

        if ($user?->role !== 'admin') {
            return $this->taskRepository->forProject($projectId)->filter(fn ($task) => $task->assigned_to === $user?->id);
        }

        return $this->taskRepository->forProject($projectId);
    }

    public function create(array $data): Task
    {
        $data['created_by'] = $data['created_by'] ?? auth()->id();

        $task = $this->taskRepository->create($data);
        $task->load('assignee');

        if ($task->assigned_to) {
            event(new TaskAssigned($task));
        }

        return $task;
    }

    public function update(int $id, array $data): bool
    {
        $task = $this->taskRepository->find($id);
        if (!$task) {
            return false;
        }

        $previousAssigneeId = $task->assigned_to;
        $updated = $this->taskRepository->update($id, $data);

        if ($updated) {
            $task = $this->taskRepository->find($id);
            if ($task) {
                $task->load('assignee');
                if (isset($data['assigned_to']) && $task->assigned_to && $task->assigned_to !== $previousAssigneeId) {
                    event(new TaskAssigned($task, $previousAssigneeId));
                }
            }
        }

        return $updated;
    }

    public function delete(int $id): bool
    {
        return $this->taskRepository->delete($id);
    }
}
