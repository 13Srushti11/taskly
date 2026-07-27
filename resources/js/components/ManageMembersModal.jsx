import React, { useState } from 'react';

const ManageMembersModal = ({ project, members, onClose, onSave }) => {
    const [selected, setSelected] = useState(project.members ? project.members.map(m => m.id) : []);

    const toggle = (id) => {
        if (selected.includes(id)) {
            setSelected(selected.filter(s => s !== id));
        } else {
            setSelected([...selected, id]);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-xl rounded-lg bg-slate-900 p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Manage Members - {project.name}</h2>
                    <button onClick={onClose} className="text-slate-400">Close</button>
                </div>

                <div className="mt-4 space-y-3 max-h-72 overflow-auto">
                    {members.map((m) => (
                        <label key={m.id} className="flex items-center gap-3">
                            <input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} />
                            <span className="text-sm">{m.name} <span className="text-xs text-slate-500">({m.email})</span></span>
                        </label>
                    ))}
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="rounded-lg bg-slate-700 px-3 py-1 text-white">Cancel</button>
                    <button onClick={() => onSave(project.id, selected)} className="rounded-lg bg-cyan-600 px-3 py-1 text-white">Save</button>
                </div>
            </div>
        </div>
    );
};

export default ManageMembersModal;
