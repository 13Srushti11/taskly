<?php

namespace App\Listeners;

use App\Events\TaskAssigned;
use App\Models\Notification;
use Illuminate\Contracts\Events\Dispatcher;

class SendTaskAssignmentNotification
{
    public function handle(TaskAssigned $event): void
    {
        $task = $event->task;

        if (!$task->assignee) {
            return;
        }

        Notification::create([
            'user_id' => $task->assignee->id,
            'task_id' => $task->id,
            'message' => sprintf('You were assigned to task "%s".', $task->title),
        ]);
    }

    public function subscribe(Dispatcher $events): void
    {
        $events->listen(TaskAssigned::class, [self::class, 'handle']);
    }
}
