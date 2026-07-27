import React from 'react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
    const { user } = useAuth();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
                <p className="text-slate-400 mt-1">Manage your account details and view your role permissions.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden max-w-2xl shadow-xl">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-32 relative">
                    <div className="absolute -bottom-10 left-8">
                        <div className="h-20 w-20 rounded-full bg-slate-900 border-4 border-slate-900 flex items-center justify-center font-bold text-3xl text-indigo-400 ring-2 ring-indigo-500/50 shadow-lg">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>
                    </div>
                </div>
                <div className="pt-16 pb-8 px-8 space-y-6">
                    <div className="border-b border-slate-800 pb-4">
                        <h2 className="text-xl font-bold">{user?.name}</h2>
                        <span className={`mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${user?.role === 'admin' ? 'bg-indigo-950 border border-indigo-500/30 text-indigo-400' : 'bg-emerald-950 border border-emerald-500/30 text-emerald-400'}`}>
                            {user?.role}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase">Email Address</p>
                            <p className="mt-1 text-sm font-medium text-slate-200">{user?.email}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase">Account Created</p>
                            <p className="mt-1 text-sm font-medium text-slate-200">
                                {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'N/A'}
                            </p>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800 space-y-3">
                        <h3 className="text-sm font-semibold text-slate-400">Role Permissions</h3>
                        <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 text-xs text-slate-400 space-y-2">
                            {user?.role === 'admin' ? (
                                <>
                                    <p className="flex items-center text-indigo-400 font-semibold">✓ Admin Control Access Enabled</p>
                                    <ul className="list-disc pl-5 space-y-1 text-slate-400">
                                        <li>Create, update, and delete all Projects</li>
                                        <li>Create, update, assign, and delete all Tasks</li>
                                        <li>Change status of any tasks</li>
                                        <li>Access system statistics and monitor workspace overview</li>
                                    </ul>
                                </>
                            ) : (
                                <>
                                    <p className="flex items-center text-emerald-400 font-semibold">✓ Member Access Enabled</p>
                                    <ul className="list-disc pl-5 space-y-1 text-slate-400">
                                        <li>View projects that contain tasks assigned to you</li>
                                        <li>View details of your assigned tasks</li>
                                        <li>Update status of tasks assigned to you (Todo, In Progress, Done)</li>
                                        <li>Receive real-time database notifications on task assignments</li>
                                    </ul>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
