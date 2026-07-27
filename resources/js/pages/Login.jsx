import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [role, setRole] = useState('member');
    
    const [errors, setErrors] = useState(null);
    const [generalError, setGeneralError] = useState('');
    
    const { login, register, loading } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors(null);
        setGeneralError('');

        if (isLogin) {
            const res = await login(email, password);
            if (res.success) {
                navigate('/dashboard');
            } else {
                setGeneralError(res.message);
                if (res.errors) setErrors(res.errors);
            }
        } else {
            const res = await register(name, email, password, passwordConfirmation, role);
            if (res.success) {
                navigate('/dashboard');
            } else {
                setGeneralError(res.message);
                if (res.errors) setErrors(res.errors);
            }
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>

            <div className="w-full max-w-md space-y-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl relative z-10">
                <div className="text-center">
                    <h2 className="text-4xl font-extrabold text-white tracking-tight">Taskly</h2>
                    <p className="mt-2 text-sm text-slate-400">
                        {isLogin ? 'Manage your team tasks effectively' : 'Create an account to start tracking'}
                    </p>
                </div>

                <div className="flex border-b border-slate-800">
                    <button
                        onClick={() => { setIsLogin(true); setErrors(null); setGeneralError(''); }}
                        className={`w-1/2 py-2.5 text-center text-sm font-semibold transition-all duration-300 cursor-pointer ${isLogin ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setErrors(null); setGeneralError(''); }}
                        className={`w-1/2 py-2.5 text-center text-sm font-semibold transition-all duration-300 cursor-pointer ${!isLogin ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Register
                    </button>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {generalError && (
                        <div className="bg-red-950/40 border border-red-800/60 text-red-400 text-sm rounded-lg p-3">
                            {generalError}
                        </div>
                    )}

                    <div className="space-y-4 rounded-md">
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                    placeholder="John Doe"
                                />
                                {errors?.name && <p className="mt-1 text-xs text-red-400">{errors.name[0]}</p>}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-300">Email Address</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                placeholder="john@example.com"
                            />
                            {errors?.email && <p className="mt-1 text-xs text-red-400">{errors.email[0]}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300">Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                placeholder="••••••••"
                            />
                            {errors?.password && <p className="mt-1 text-xs text-red-400">{errors.password[0]}</p>}
                        </div>

                        {!isLogin && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300">Confirm Password</label>
                                    <input
                                        type="password"
                                        required
                                        value={passwordConfirmation}
                                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                                        className="mt-1 block w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-md text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                        placeholder="••••••••"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-300">Register As</label>
                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        className="mt-1 block w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                    >
                                        <option value="member">Member (Regular User)</option>
                                        <option value="admin">Admin (Manager)</option>
                                    </select>
                                </div>
                            </>
                        )}
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? (
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                            ) : (
                                isLogin ? 'Sign In' : 'Create Account'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
