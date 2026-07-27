import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CreateTask = () => {
    const { isAdmin } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState({ project_id: '', title: '', description: '', assigned_to: '', due_date: '' });
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/projects').then(r => setProjects(r.data.data || [])).catch(() => {});
        api.get('/users').then(r => setMembers(r.data.data || [])).catch(() => {});
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await api.post('/tasks', form);
            navigate('/tasks');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to create task.');
        }
    };

    if (!isAdmin) {
        return <p className="text-slate-400">Only admins can create tasks.</p>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Create Task</h1>
                <p className="text-slate-400 mt-1">Add a new task to a project.</p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
                {error && <p className="text-sm text-red-400">{error}</p>}
                <div className="grid gap-4 md:grid-cols-2">
                    <select required value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })} className="rounded bg-slate-950 px-3 py-2">
                        <option value="">Select project</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded bg-slate-950 px-3 py-2" />
                </div>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="w-full rounded bg-slate-950 px-3 py-2" />
                <div className="grid gap-4 md:grid-cols-2">
                    <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} className="rounded bg-slate-950 px-3 py-2">
                        <option value="">Assign to (optional)</option>
                        {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
                    </select>
                    <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="rounded bg-slate-950 px-3 py-2" />
                </div>
                <div className="flex gap-2">
                    <button type="submit" className="rounded bg-cyan-600 px-4 py-2 text-white">Create</button>
                    <button type="button" onClick={() => navigate('/tasks')} className="rounded bg-slate-700 px-4 py-2 text-white">Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default CreateTask;
