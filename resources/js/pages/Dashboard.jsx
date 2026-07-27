import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const questions = [
    "Today's assigned task",
    "What should I focus on today?",
    "Summarize my workload",
    "Which tasks are overdue?",
    "What are the most urgent tasks?",
];

const Dashboard = () => {
    const [selectedQuestion, setSelectedQuestion] = useState(questions[0]);
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const requestInsight = async (question) => {
        setLoading(true);
        setError('');
        setSelectedQuestion(question);

        try {
            const res = await api.post('/dashboard/insights', { question });
            setAnswer(res.data.answer || 'No answer generated.');
        } catch (err) {
            setError('Unable to get AI insight right now.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        requestInsight(questions[0]);
    }, []);

    const quickStats = useMemo(() => [
        // { label: 'Assigned to me', value: 'Live from your workspace' },
        // { label: 'AI mode', value: 'Gemini-powered' },
        // { label: 'Prompt style', value: 'Clickable smart questions' },
    ], []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-slate-400 mt-1">Get instant AI answers from your current task data.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                {quickStats.map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                        <p className="text-sm text-slate-400">{stat.label}</p>
                        <p className="mt-2 text-lg font-semibold text-white">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                <h2 className="text-lg font-semibold">Ask the AI</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                    {questions.map((q) => (
                        <button
                            key={q}
                            onClick={() => requestInsight(q)}
                            className={`rounded-full px-3 py-2 text-sm ${selectedQuestion === q ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'}`}
                        >
                            {q}
                        </button>
                    ))}
                </div>

                <div className="mt-6 rounded-lg border border-slate-800 bg-slate-950 p-4">
                    {loading ? (
                        <p className="text-slate-300">Generating answer...</p>
                    ) : (
                        <>
                            <p className="text-sm text-cyan-400">{selectedQuestion}</p>
                            <p className="mt-3 whitespace-pre-line text-slate-300">{answer}</p>
                            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
