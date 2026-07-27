<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class DashboardController extends Controller
{
    public function insights(Request $request): JsonResponse
    {
        $user = $request->user();
        $question = $request->input('question', 'Today\'s assigned task');

        $tasks = Task::query()
            ->when($user?->role !== 'admin', function ($query) use ($user) {
                $query->where('assigned_to', $user->id);
            })
            ->with(['project', 'assignee'])
            ->get();

        $projects = Project::query()->withCount('tasks')->get();

        $payload = [
            'question' => $question,
            'user' => [
                'name' => $user?->name,
                'role' => $user?->role,
            ],
            'summary' => [
                'total_tasks' => $tasks->count(),
                'todo_tasks' => $tasks->where('status', 'todo')->count(),
                'in_progress_tasks' => $tasks->where('status', 'in_progress')->count(),
                'done_tasks' => $tasks->where('status', 'done')->count(),
                'overdue_tasks' => $tasks->filter(fn ($task) => $task->due_date && $task->due_date->isPast() && $task->status !== 'done')->count(),
            ],
            'tasks' => $tasks->map(function ($task) {
                return [
                    'title' => $task->title,
                    'status' => $task->status,
                    'due_date' => $task->due_date?->toDateString(),
                    'project' => $task->project?->name,
                    'assignee' => $task->assignee?->name,
                ];
            })->values(),
            'projects' => $projects->map(function ($project) {
                return [
                    'name' => $project->name,
                    'task_count' => $project->tasks_count,
                ];
            })->values(),
        ];

        $apiKey = env('GROQ_API_KEY');

        if (!$apiKey) {
            return response()->json([
                'answer' => 'Groq API key is not configured yet. Please add GROQ_API_KEY to your environment.',
                'fallback' => true,
                'payload' => $payload,
            ]);
        }

        $prompt = $this->buildPrompt($question, $payload);

        try {
            $response = Http::timeout(30)->withOptions([
                'verify' => false,
            ])->withHeaders([
                'Authorization' => 'Bearer ' . $apiKey,
                'Content-Type' => 'application/json',
            ])->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => 'llama-3.1-8b-instant',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are Taskly\'s AI assistant. Reply briefly, clearly, and professionally.',
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt,
                    ],
                ],
                'temperature' => 0.3,
            ]);

            if (!$response->successful()) {
                return response()->json([
                    'answer' => 'Groq returned an error: ' . $response->body(),
                    'fallback' => true,
                    'payload' => $payload,
                ], 502);
            }

            $data = $response->json();
            $text = $data['choices'][0]['message']['content'] ?? null;

            return response()->json([
                'answer' => $text ?: 'No answer generated.',
                'fallback' => false,
                'payload' => $payload,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'answer' => 'The AI service could not be reached right now. Please try again shortly. Details: ' . $e->getMessage(),
                'fallback' => true,
                'payload' => $payload,
            ], 500);
        }
    }

    private function buildPrompt(string $question, array $payload): string
    {
        $questionText = trim($question);
        $summary = $payload['summary'];
        $tasks = json_encode($payload['tasks'], JSON_PRETTY_PRINT);
        $projects = json_encode($payload['projects'], JSON_PRETTY_PRINT);
        $user = json_encode($payload['user'], JSON_PRETTY_PRINT);

        return <<<PROMPT
You are Taskly's AI assistant. Answer the user's question using the workspace data below.

User question: {$questionText}

User context:
{$user}

Workspace summary:
- Total tasks: {$summary['total_tasks']}
- Todo: {$summary['todo_tasks']}
- In progress: {$summary['in_progress_tasks']}
- Done: {$summary['done_tasks']}
- Overdue: {$summary['overdue_tasks']}

Tasks:
{$tasks}

Projects:
{$projects}

Instructions:
- Reply briefly, clearly, and professionally.
- If the user asks about today's assigned tasks, list the relevant tasks with status and due date.
- If there are no tasks, say so politely.
- Keep the answer short and useful.
PROMPT;
    }
}
