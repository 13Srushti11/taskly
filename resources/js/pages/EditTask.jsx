import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EditTask = () => {
    const { id } = useParams();
    const { isAdmin, user } = useAuth();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState({ title: '', description: '', assigned_to: '', status: 'todo', due_date: '' });
    const [error, setError] = useState('');

    useEffect(() => {
        api.get(`/tasks/${id}`).then(r => {
            setTask(r.data.data);
            const t = r.data.data;
            setForm({ title: t.title || '', description: t.description || '', assigned_to: t.assignee?.id || '', status: t.status || 'todo', due_date: t.due_date ? t.due_date.split('T')[0] : '' });
        }).catch(() => setTask(null));
        api.get('/projects').then(r => setProjects(r.data.data || [])).catch(() => {});
        api.get('/users').then(r => setMembers(r.data.data || [])).catch(() => {});
    }, [id]);

    if (!task) return <p className="text-slate-400">Loading...</p>;

    const canEdit = isAdmin || user?.id === task.assignee?.id;

    const handleSave = async () => {
        setError('');
        try {
            await api.put(`/tasks/${id}`, form);
            navigate('/tasks');
        } catch (err) {
            setError('Unable to update task.');
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Edit Task</h1>
                <p className="text-slate-400 mt-1">Modify task details or assignments.</p>
            </div>

            {!canEdit && <p className="text-red-400">You don't have permission to edit this task.</p>}

            {canEdit && (
                <form className="p-6 bg-slate-900 border border-slate-800 rounded-xl space-y-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    {error && <p className="text-sm text-red-400">{error}</p>}
                    <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="w-full rounded bg-slate-950 px-3 py-2" />
                    <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="w-full rounded bg-slate-950 px-3 py-2" />
                    <div className="grid gap-4 md:grid-cols-2">
                        <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} className="rounded bg-slate-950 px-3 py-2">
                            <option value="">Assignee (optional)</option>
                            {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded bg-slate-950 px-3 py-2">
                            <option value="todo">Todo</option>
                            <option value="in_progress">In Progress</option>
                            <option value="done">Done</option>
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-white">Save</button>
                        <button type="button" onClick={() => navigate('/tasks')} className="rounded bg-slate-700 px-4 py-2 text-white">Cancel</button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default EditTask;
