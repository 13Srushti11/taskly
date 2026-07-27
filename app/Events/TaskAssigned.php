<?php

namespace App\Events;

use App\Models\Task;

class TaskAssigned
{
    public Task $task;
    public ?int $previousAssigneeId;

    public function __construct(Task $task, ?int $previousAssigneeId = null)
    {
        $this->task = $task;
        $this->previousAssigneeId = $previousAssigneeId;
    }
}
