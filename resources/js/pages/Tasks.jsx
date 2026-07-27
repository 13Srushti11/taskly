import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Tasks = () => {
    const { isAdmin, user } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [projectFilter, setProjectFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadTasks = async (projectId = null) => {
        setLoading(true);
        try {
            const url = projectId ? `/tasks?project_id=${projectId}` : '/tasks';
            const res = await api.get(url);
            setTasks(res.data.data || []);
        } catch (err) {
            setError('Unable to load tasks.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        api.get('/projects').then(r => setProjects(r.data.data || [])).catch(() => {});
        api.get('/users').then(r => setMembers(r.data.data || [])).catch(() => {});
        loadTasks();
    }, []);

    const applyFilter = (projectId) => {
        setProjectFilter(projectId);
        loadTasks(projectId || null);
    };

    const updateStatus = async (taskId, status) => {
        try {
            await api.put(`/tasks/${taskId}`, { status });
            await loadTasks(projectFilter || null);
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.errors?.status?.[0] || 'Unable to update status.');
        }
    };

    const handleDelete = async (taskId) => {
        if (!confirm('Delete this task?')) return;
        try {
            await api.delete(`/tasks/${taskId}`);
            await loadTasks(projectFilter || null);
        } catch (err) {
            setError('Unable to delete task.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
                    <p className="text-slate-400 mt-1">Review task assignments and update progress.</p>
                </div>
                <div className="flex items-center gap-3">
                    <select value={projectFilter} onChange={(e) => applyFilter(e.target.value)} className="rounded bg-slate-950 px-3 py-2 text-sm">
                        <option value="">All projects</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <button onClick={() => navigate('/tasks/create')} className="rounded bg-cyan-600 px-3 py-2 text-white">New Task</button>
                </div>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <div className="grid gap-4">
                {loading ? (
                    <p className="text-slate-400">Loading tasks...</p>
                ) : tasks.length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">No tasks found.</div>
                ) : (
                    tasks.map(task => (
                        <div key={task.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold">{task.title}</h3>
                                    <p className="text-sm text-slate-400">{task.description || 'No description'}</p>
                                    <div className="mt-2 text-xs text-slate-500">Project: {task.project?.name || task.project_id} • Created by: {task.created_by?.name || 'Unknown'}</div>
                                    <div className="mt-2 text-sm text-slate-400">Assignee: {task.assignee?.name || 'Unassigned'}</div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <select value={task.status} onChange={(e) => updateStatus(task.id, e.target.value)} className="rounded bg-slate-950 px-2 py-1 text-sm">
                                        <option value="todo">Todo</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="done">Done</option>
                                    </select>
                                    <div className="flex gap-2">
                                        <Link to={`/tasks/${task.id}/edit`} className="text-cyan-400" title="Edit">
                                            <i class="fa-solid fa-pencil"></i>
                                        </Link>
                                        {isAdmin && (
                                            <button onClick={() => handleDelete(task.id)} className="text-red-400" title="Delete">
                                                <i class="fa-solid fa-trash"></i>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Tasks;
