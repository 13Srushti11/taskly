<?php

namespace App\Services;

use App\Models\Project;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Illuminate\Support\Collection;

class ProjectService
{
    public function __construct(protected ProjectRepositoryInterface $projectRepository)
    {
    }

    public function getAll(): Collection
    {
        return $this->projectRepository->all();
    }

    public function getById(int $id): ?Project
    {
        return $this->projectRepository->find($id);
    }

    public function create(array $data): Project
    {
        $data['created_by'] = $data['created_by'] ?? auth()->id();

        return $this->projectRepository->create($data);
    }

    public function update(int $id, array $data): bool
    {
        $updated = $this->projectRepository->update($id, $data);

        if ($updated && isset($data['member_ids'])) {
            $project = $this->projectRepository->find($id);
            if ($project) {
                $project->members()->sync($data['member_ids']);
            }
        }

        return $updated;
    }

    public function delete(int $id): bool
    {
        return $this->projectRepository->delete($id);
    }
}
