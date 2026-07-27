<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_list_projects(): void
    {
        $user = User::factory()->create(['role' => 'member']);
        $project = Project::create([
            'name' => 'Alpha Project',
            'description' => 'First sprint',
            'created_by' => $user->id,
        ]);

        $response = $this->actingAs($user, 'sanctum')->getJson('/api/projects');

        $response->assertOk()
            ->assertJsonPath('data.0.name', $project->name)
            ->assertJsonPath('data.0.created_by.id', $user->id);
    }

    public function test_admin_can_create_project(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/projects', [
            'name' => 'Beta Project',
            'description' => 'Second sprint',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'Beta Project');

        $this->assertDatabaseHas('projects', [
            'name' => 'Beta Project',
            'created_by' => $admin->id,
        ]);
    }

    public function test_member_cannot_create_project(): void
    {
        $member = User::factory()->create(['role' => 'member']);

        $response = $this->actingAs($member, 'sanctum')->postJson('/api/projects', [
            'name' => 'Forbidden Project',
            'description' => 'Should not be created',
        ]);

        $response->assertForbidden();
    }

    public function test_admin_can_assign_members_to_project(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $memberOne = User::factory()->create(['role' => 'member']);
        $memberTwo = User::factory()->create(['role' => 'member']);
        $project = Project::create([
            'name' => 'Shared Project',
            'description' => 'Team work',
            'created_by' => $admin->id,
        ]);

        $response = $this->actingAs($admin, 'sanctum')->putJson('/api/projects/' . $project->id, [
            'name' => 'Shared Project',
            'description' => 'Team work',
            'member_ids' => [$memberOne->id, $memberTwo->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.members.0.id', $memberOne->id)
            ->assertJsonPath('data.members.1.id', $memberTwo->id);

        $this->assertDatabaseHas('project_to_user', [
            'project_id' => $project->id,
            'user_id' => $memberOne->id,
        ]);
        $this->assertDatabaseHas('project_to_user', [
            'project_id' => $project->id,
            'user_id' => $memberTwo->id,
        ]);
    }
}
