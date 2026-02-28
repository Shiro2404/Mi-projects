import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bus, User, Lock, ArrowRight, Loader2 } from 'lucide-react';

export const Login = () => {
    const { login, register } = useAuth();
    const navigate = useNavigate();

    const [mode, setMode] = useState('login'); // 'login' or 'register'
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    // Role is strictly set to 'client' for public registration
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim() || (mode === 'register' && !name.trim())) {
            setError('Todos los campos son obligatorios.');
            return;
        }

        setIsLoading(true);

        try {
            if (mode === 'login') {
                const res = await login(username, password);
                if (res.success) {
                    redirectBasedOnRole(res.role);
                } else {
                    setError(res.message);
                }
            } else {
                // Force role 'client'
                const res = await register(name, username, password, 'client');
                if (res.success) {
                    redirectBasedOnRole(res.role);
                } else {
                    setError(res.message);
                }
            }
        } catch (err) {
            setError('Ocurrió un error inesperado al conectar con el servidor.');
        } finally {
            setIsLoading(false);
        }
    };

    const redirectBasedOnRole = (r) => {
        if (r === 'admin') navigate('/admin');
        else if (r === 'employee') navigate('/employee');
        else navigate('/client');
    };

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 bg-[url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center overflow-hidden">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"></div>

            <div className="relative z-10 w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl shadow-2xl border border-slate-200">
                <div className="text-center mb-8 mt-2">
                    <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl flex items-center justify-center mb-6 shadow-2xl shadow-blue-600/40 border-[3px] border-white ring-4 ring-slate-100 transform hover:scale-105 transition-transform duration-300">
                        <Bus className="w-10 h-10 text-white" />
                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-slate-800 mb-2">
                        Mi <span className="text-blue-600">Flota</span>
                    </h1>
                    <p className="text-slate-500 font-medium">
                        {mode === 'login' ? 'Acceso Corporativo & Pasajeros' : 'Registro de Pasajero Nuevo'}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-semibold flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {mode === 'register' && (
                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700">Nombre Completo</label>
                            <div className="relative flex items-center group">
                                <User className="w-5 h-5 absolute left-3 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Ej. Juan Pérez"
                                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800"
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-slate-700">Usuario</label>
                        <div className="relative flex items-center group">
                            <User className="w-5 h-5 absolute left-3 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="usuario123"
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-slate-700">Contraseña</label>
                        <div className="relative flex items-center group">
                            <Lock className="w-5 h-5 absolute left-3 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3.5 mt-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-600/10"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta')}
                        {!isLoading && <ArrowRight className="w-4 h-4" />}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setMode(mode === 'login' ? 'register' : 'login');
                            setError('');
                        }}
                        className="text-slate-500 hover:text-blue-600 font-semibold text-sm transition-colors"
                    >
                        {mode === 'login' ? '¿No eres cliente? Solicita tu cuenta' : 'Volver al inicio de sesión'}
                    </button>
                </div>
            </div>

            <p className="relative z-10 text-slate-400 text-xs mt-8 font-medium tracking-wide text-center">
                Sistema Operativo de Transporte v6.0 © 2026
            </p>
        </div>
    );
};
