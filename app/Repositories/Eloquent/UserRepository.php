<?php

namespace App\Repositories\Eloquent;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Support\Collection;

class UserRepository extends BaseRepository implements UserRepositoryInterface
{
    /**
     * UserRepository constructor.
     */
    public function __construct(User $model)
    {
        parent::__construct($model);
    }

    /**
     * Find a user by email.
     */
    public function findByEmail(string $email): ?User
    {
        return $this->model->where('email', $email)->first();
    }

    /**
     * Find a user by ID.
     */
    public function find(int $id): ?User
    {
        $user = parent::find($id);
        return $user instanceof User ? $user : null;
    }

    /**
     * Create a new user.
     */
    public function create(array $data): User
    {
        $user = parent::create($data);
        return $user instanceof User ? $user : new User();
    }

    /**
     * Get all users with the role 'member'.
     */
    public function getMembers(): Collection
    {
        return $this->model->where('role', 'member')->get();
    }
}
