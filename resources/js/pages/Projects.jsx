import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ManageMembersModal from '../components/ManageMembersModal';

const Projects = () => {
    const { isAdmin } = useAuth();
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ name: '', description: '', member_ids: [] });
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', description: '', member_ids: [] });
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [activeProject, setActiveProject] = useState(null);

    const loadProjects = async () => {
        try {
            const response = await api.get('/projects');
            setProjects(response.data.data || []);
        } catch (err) {
            setError('Unable to load projects.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProjects();
        api.get('/users').catch(() => {}).then((response) => {
            setMembers(response?.data?.data || []);
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await api.post('/projects', form);
            setForm({ name: '', description: '', member_ids: [] });
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to create project.');
        }
    };

    const handleDelete = async (projectId) => {
        if (!confirm('Delete this project? This action cannot be undone.')) return;
        try {
            await api.delete(`/projects/${projectId}`);
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to delete project.');
        }
    };

    const startEdit = (project) => {
        setEditingId(project.id);
        setEditForm({ name: project.name || '', description: project.description || '', member_ids: project.members ? project.members.map(m => m.id) : [] });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({ name: '', description: '', member_ids: [] });
    };

    const saveEdit = async (projectId) => {
        try {
            const payload = { name: editForm.name, description: editForm.description, member_ids: editForm.member_ids };
            const response = await api.put(`/projects/${projectId}`, payload);
            // server returns updated project in data
            setEditingId(null);
            setEditForm({ name: '', description: '', member_ids: [] });
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to update project.');
        }
    };

    const openMembersModal = (project) => {
        setActiveProject(project);
        setShowMembersModal(true);
    };

    const closeMembersModal = () => {
        setActiveProject(null);
        setShowMembersModal(false);
    };

    const saveMembersFromModal = async (projectId, memberIds) => {
        try {
            await api.put(`/projects/${projectId}`, { member_ids: memberIds });
            await loadProjects();
            closeMembersModal();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to update members.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
                    <p className="text-slate-400 mt-1">Manage and track your project boards.</p>
                </div>
            </div>

            {isAdmin && (
                <form onSubmit={handleSubmit} className="p-6 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
                    <h2 className="text-xl font-semibold">Create project</h2>
                    {error && <p className="text-sm text-red-400">{error}</p>}
                    <div className="grid gap-4 md:grid-cols-2">
                        <input
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                            placeholder="Project name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                        <input
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                            placeholder="Description"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="mb-2 block text-sm text-slate-400">Assign members</label>
                        <select
                            multiple
                            className="min-h-32 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                            value={form.member_ids}
                            onChange={(e) => {
                                const selected = Array.from(e.target.selectedOptions, (option) => Number(option.value));
                                setForm({ ...form, member_ids: selected });
                            }}
                        >
                            {members.map((member) => (
                                <option key={member.id} value={member.id}>{member.name} ({member.email})</option>
                            ))}
                        </select>
                    </div>
                    <button className="rounded-lg bg-cyan-600 px-4 py-2 font-medium text-white" type="submit">
                        Save project
                    </button>
                </form>
            )}

            <div className="grid gap-4">
                {loading ? (
                    <p className="text-slate-400">Loading projects...</p>
                ) : projects.length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-400">
                        No projects yet.
                    </div>
                ) : (
                    projects.map((project) => (
                        <div key={project.id} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                            {editingId === project.id ? (
                                <div className="space-y-3">
                                    <input
                                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                                        value={editForm.name}
                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    />
                                    <input
                                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2"
                                        value={editForm.description}
                                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={() => saveEdit(project.id)} className="rounded-lg bg-green-600 px-3 py-1 text-white">Save</button>
                                        <button onClick={cancelEdit} className="rounded-lg bg-slate-700 px-3 py-1 text-white">Cancel</button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold">{project.name}</h3>
                                            <p className="text-sm text-slate-400">{project.description || 'No description provided.'}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Link to={`/projects/${project.id}`} className="text-cyan-400 hover:text-cyan-300"><button className="rounded-lg bg-cyan-600 px-3 py-1 text-white">View details</button></Link>
                                            {isAdmin && (
                                                <>
                                                    <button onClick={() => startEdit(project)} className="text-sm text-slate-300 hover:text-white" title="Edit"><i class="fa-solid fa-pencil"></i></button>
                                                    <button onClick={() => openMembersModal(project)} className="text-sm text-slate-300 hover:text-white" title="Manage Members"><i class="fa-solid fa-users"></i></button>
                                                    <button onClick={() => handleDelete(project.id)} className="text-sm text-red-400 hover:text-red-300" title="Delete"><i class="fa-solid fa-trash"></i></button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mt-3 text-sm text-slate-500">Created by {project.created_by?.name || 'Unknown'}</div>
                                    {project.members?.length > 0 && (<div className="mt-3 text-sm text-slate-400">Members: {project.members.map((member) => member.name).join(', ')}</div>)}
                                </>
                            )}
                        </div>
                    ))
                )}
            </div>
            {showMembersModal && activeProject && (
                <ManageMembersModal
                    project={activeProject}
                    members={members}
                    onClose={closeMembersModal}
                    onSave={saveMembersFromModal}
                />
            )}
        </div>
    );
};

export default Projects;
