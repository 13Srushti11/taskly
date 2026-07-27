<?php

namespace Tests\Feature;

use App\Models\Notification;
use App\Models\Task;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_task_and_assign_to_member(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);
        $project = Project::create(['name' => 'Proj', 'created_by' => $admin->id]);

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Task One',
            'description' => 'Do stuff',
            'assigned_to' => $member->id,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.title', 'Task One')
            ->assertJsonPath('data.assignee.id', $member->id);

        $this->assertDatabaseHas('tasks', ['title' => 'Task One', 'assigned_to' => $member->id]);
    }

    public function test_member_sees_only_assigned_tasks(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);
        $anotherMember = User::factory()->create(['role' => 'member']);
        $project = Project::create(['name' => 'Proj', 'created_by' => $admin->id]);

        Task::create([
            'project_id' => $project->id,
            'created_by' => $admin->id,
            'assigned_to' => $member->id,
            'title' => 'Assigned Task',
        ]);

        Task::create([
            'project_id' => $project->id,
            'created_by' => $admin->id,
            'assigned_to' => $anotherMember->id,
            'title' => 'Other Task',
        ]);

        $response = $this->actingAs($member, 'sanctum')->getJson('/api/tasks');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Assigned Task');
    }

    public function test_member_can_update_task_status(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);
        $project = Project::create(['name' => 'Proj', 'created_by' => $admin->id]);

        $task = Task::create([
            'project_id' => $project->id,
            'created_by' => $admin->id,
            'assigned_to' => $member->id,
            'title' => 'Task Two',
        ]);

        $response = $this->actingAs($member, 'sanctum')->putJson('/api/tasks/' . $task->id, [
            'status' => 'in_progress',
        ]);

        $response->assertOk()->assertJsonPath('data.status', 'in_progress');
        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'status' => 'in_progress']);
    }

    public function test_task_assignment_creates_notification(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);
        $project = Project::create(['name' => 'Proj', 'created_by' => $admin->id]);

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Task Notify',
            'assigned_to' => $member->id,
        ]);

        $response->assertStatus(201);

        $this->assertDatabaseHas('notifications', [
            'user_id' => $member->id,
            'message' => 'You were assigned to task "Task Notify".',
        ]);
    }

    public function test_member_can_update_task_status_to_done(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $member = User::factory()->create(['role' => 'member']);
        $project = Project::create(['name' => 'Proj', 'created_by' => $admin->id]);

        $task = Task::create([
            'project_id' => $project->id,
            'created_by' => $admin->id,
            'assigned_to' => $member->id,
            'title' => 'Task Done',
        ]);

        $response = $this->actingAs($member, 'sanctum')->putJson('/api/tasks/' . $task->id, [
            'status' => 'done',
        ]);

        $response->assertOk()->assertJsonPath('data.status', 'done');
        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'status' => 'done']);
    }
}
