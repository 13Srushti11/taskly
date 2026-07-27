<?php

namespace App\Repositories\Eloquent;

use App\Models\Task;
use App\Repositories\Contracts\TaskRepositoryInterface;
use Illuminate\Support\Collection;

class TaskRepository extends BaseRepository implements TaskRepositoryInterface
{
    public function __construct(Task $model)
    {
        parent::__construct($model);
    }

    public function all(): Collection
    {
        return $this->model->with(['project', 'assignee', 'creator'])->latest()->get();
    }

    public function find(int $id): ?Task
    {
        return $this->model->with(['project', 'assignee', 'creator'])->find($id);
    }

    public function create(array $data): Task
    {
        return $this->model->create($data);
    }

    public function forProject(int $projectId): Collection
    {
        return $this->model->where('project_id', $projectId)->with(['assignee', 'creator'])->get();
    }
}
