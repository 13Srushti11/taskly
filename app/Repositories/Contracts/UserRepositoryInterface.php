<?php

namespace App\Repositories\Contracts;

use App\Models\User;
use Illuminate\Support\Collection;

interface UserRepositoryInterface
{
    /**
     * Get all users.
     */
    public function all(): Collection;

    /**
     * Find a user by ID.
     */
    public function find(int $id): ?User;

    /**
     * Find a user by email.
     */
    public function findByEmail(string $email): ?User;

    /**
     * Create a new user.
     */
    public function create(array $data): User;

    /**
     * Update a user.
     */
    public function update(int $id, array $data): bool;

    /**
     * Delete a user.
     */
    public function delete(int $id): bool;

    /**
     * Get all users with the role 'member'.
     */
    public function getMembers(): Collection;
}
