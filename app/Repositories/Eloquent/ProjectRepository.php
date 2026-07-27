<?php

namespace App\Repositories\Eloquent;

use App\Models\Project;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Illuminate\Support\Collection;

class ProjectRepository extends BaseRepository implements ProjectRepositoryInterface
{
    public function __construct(Project $model)
    {
        parent::__construct($model);
    }

    public function all(): Collection
    {
        return $this->model->with(['creator', 'members'])->latest()->get();
    }

    public function find(int $id): ?Project
    {
        return $this->model->with(['creator', 'members'])->find($id);
    }

    public function create(array $data): Project
    {
        return $this->model->create($data);
    }
}
