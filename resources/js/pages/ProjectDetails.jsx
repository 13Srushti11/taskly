import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const ProjectDetails = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProject = async () => {
            try {
                const response = await api.get(`/projects/${id}`);
                setProject(response.data.data);
            } catch (error) {
                setProject(null);
            } finally {
                setLoading(false);
            }
        };

        loadProject();
    }, [id]);

    if (loading) {
        return <p className="text-slate-400">Loading project...</p>;
    }

    if (!project) {
        return (
            <div className="space-y-4">
                <p className="text-red-400">Project not found.</p>
                <Link to="/projects" className="text-cyan-400">Back to projects</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
                <p className="text-slate-400 mt-1">View project description and associated tasks.</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-slate-300">{project.description || 'No description provided.'}</p>
                <div className="mt-4 text-sm text-slate-500">
                    Created by {project.created_by?.name || 'Unknown'}
                </div>
            </div>

            <Link to="/projects" className="text-cyan-400 hover:text-cyan-300">
                Back to projects
            </Link>
        </div>
    );
};

export default ProjectDetails;
