import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDatabase } from '../../context/DatabaseContext';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { LogOut, LayoutDashboard, Bus, Navigation, Home, User, Bell, Ticket } from 'lucide-react';

export const MainLayout = () => {
    const { userRole, userName, userId, logout } = useAuth();
    const { notifications } = useDatabase();
    const navigate = useNavigate();

    const unreadCount = Object.values(notifications || {}).filter(n => n.userId === userId && !n.read).length;

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Theming based on role
    // Admin: Dark / #0AFFB7
    // Employee: High Contrast
    // Client: Light / #0AFFB7
    const getThemeClasses = () => {
        switch (userRole) {
            case 'admin':
                return 'bg-gray-950 text-white selection:bg-[#0AFFB7]/30';
            case 'employee':
                return 'bg-gray-950 text-yellow-400 font-bold selection:bg-yellow-500/30';
            case 'client':
                return 'bg-gray-50 text-gray-900 selection:bg-[#0AFFB7]/30';
            default:
                return 'bg-gray-950 text-white'; // Unified dark base for unauthenticated
        }
    };

    const getHeaderClasses = () => {
        switch (userRole) {
            case 'admin':
                return 'bg-gray-900/70 border border-white/10 text-white backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)]';
            case 'employee':
                return 'bg-black/80 border border-yellow-500/20 text-yellow-400 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.8)]';
            case 'client':
                return 'bg-white/80 border border-white/50 text-gray-900 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.05)]';
            default:
                return 'bg-gray-900/70 border border-white/10 backdrop-blur-xl';
        }
    };

    return (
        <div className={`min-h-screen flex flex-col relative overflow-x-hidden ${getThemeClasses()}`}>

            {/* Global Ambient Background Effects based on role */}
            {userRole === 'admin' && (
                <>
                    <div className="absolute top-0 left-[-10%] w-[50%] h-[50%] bg-[#0AFFB7]/5 rounded-full blur-[150px] pointer-events-none fixed"></div>
                    <div className="absolute bottom-0 right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none fixed"></div>
                </>
            )}
            {userRole === 'employee' && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-yellow-500/5 rounded-full blur-[150px] pointer-events-none fixed"></div>
            )}
            {userRole === 'client' && (
                <>
                    <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#0AFFB7]/10 rounded-full blur-[120px] pointer-events-none fixed"></div>
                    <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none fixed"></div>
                </>
            )}

            {/* Top Navbar - Floating Glass */}
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 sticky top-0 z-50">
                <header className={`px-6 py-4 flex items-center justify-between rounded-2xl transition-all duration-500 ${getHeaderClasses()}`}>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl flex items-center justify-center ${userRole === 'client' ? 'bg-gradient-to-br from-blue-600 to-indigo-900 text-white shadow-lg shadow-blue-500/20' : 'bg-white/5'}`}>
                            <Bus className={`w-6 h-6 ${userRole === 'admin' || userRole === 'client' ? 'text-white' : 'text-yellow-400'}`} />
                        </div>
                        <h1 className="text-xl md:text-2xl font-black tracking-tighter">Mi <span className={userRole === 'admin' || userRole === 'client' ? 'text-blue-500' : 'text-yellow-400'}>Flota</span></h1>
                    </div>

                    {userRole && (
                        <div className="flex items-center gap-4 md:gap-6">
                            {userRole === 'client' && (
                                <div className="flex items-center gap-2 mr-2">
                                    {/* Desktop Submenus */}
                                    <div className="hidden md:flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-2xl mr-4 border border-slate-200/50">
                                        <button
                                            onClick={() => {
                                                navigate('/client');
                                                setTimeout(() => {
                                                    const el = document.getElementById('destinos');
                                                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                                                }, 100);
                                            }}
                                            className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-blue-600 hover:bg-white rounded-xl transition-all"
                                        >
                                            Destinos
                                        </button>
                                        <button
                                            onClick={() => {
                                                navigate('/client');
                                                setTimeout(() => {
                                                    const el = document.getElementById('flota');
                                                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                                                }, 100);
                                            }}
                                            className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-blue-600 hover:bg-white rounded-xl transition-all"
                                        >
                                            Flota
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => navigate('/client/reservations')}
                                        className="p-2 rounded-xl bg-white/50 hover:bg-white text-slate-600 hover:text-blue-600 transition-all shadow-sm border border-slate-200"
                                        title="Mis Reservas"
                                    >
                                        <Ticket className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => navigate('/client/notifications')}
                                        className="relative p-2 rounded-xl bg-white/50 hover:bg-white text-slate-600 hover:text-blue-600 transition-all shadow-sm border border-slate-200"
                                        title="Notificaciones"
                                    >
                                        <Bell className="w-5 h-5" />
                                        {unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] font-bold text-white items-center justify-center border-2 border-white">{unreadCount}</span>
                                            </span>
                                        )}
                                    </button>
                                </div>
                            )}

                            <div className="hidden md:flex flex-col items-end">
                                <span className={`text-sm font-bold ${userRole === 'client' ? 'text-gray-900' : 'text-white'}`}>{userName}</span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${userRole === 'admin' || userRole === 'client' ? 'bg-[#0AFFB7] shadow-[0_0_5px_#0AFFB7]' : 'bg-yellow-400 shadow-[0_0_5px_#fbbf24]'} animate-pulse`}></span>
                                    <span className={`text-[10px] font-bold uppercase tracking-widest ${userRole === 'admin' ? 'text-gray-400' : userRole === 'employee' ? 'text-yellow-600' : 'text-gray-500'}`}>{userRole}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleLogout}
                                className={`hidden md:flex p-2.5 rounded-xl transition-all duration-300 items-center justify-center group
                                    ${userRole === 'client' ? 'bg-gray-100 hover:bg-red-50 hover:text-red-500 text-gray-500' : 'bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-gray-400'}
                                `}
                                title="Cerrar Sesión"
                            >
                                <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                            </button>
                        </div>
                    )}
                </header>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8 flex flex-col pb-28 md:pb-8 relative z-10">
                <Outlet />
            </main>

            {/* Mobile Bottom Navigation - Floating Glass */}
            {userRole && (
                <div className="md:hidden fixed bottom-6 left-4 right-4 z-50 animate-in slide-in-from-bottom-8 duration-500">
                    <div className={`rounded-2xl mx-auto max-w-sm ${getHeaderClasses()}`}>
                        <div className="flex justify-around items-center p-2 relative">
                            {/* Active indicator bead */}
                            <div className={`absolute top-0 left-1/6 w-8 h-1 -mt-0.5 rounded-full ${userRole === 'admin' || userRole === 'client' ? 'bg-[#0AFFB7] shadow-[0_0_10px_#0AFFB7]' : 'bg-yellow-400 shadow-[0_0_10px_#fbbf24]'}`}></div>

                            <button
                                onClick={() => navigate(`/${userRole}`)}
                                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl w-16 transition-colors ${userRole === 'client' ? 'hover:bg-gray-100/50' : 'hover:bg-white/5'}`}
                            >
                                <Home className={`w-6 h-6 ${userRole === 'admin' || userRole === 'client' ? 'text-[#0AFFB7]' : 'text-yellow-400'}`} />
                                <span className={`text-[10px] font-black tracking-wide ${userRole === 'admin' || userRole === 'client' ? 'text-white' : 'text-yellow-400'} ${userRole === 'client' && 'text-gray-900'}`}>Inicio</span>
                            </button>

                            {userRole === 'client' ? (
                                <>
                                    <button
                                        onClick={() => navigate('/client/reservations')}
                                        className="flex flex-col items-center gap-1.5 p-2 rounded-xl w-16 transition-colors hover:bg-gray-100/50"
                                    >
                                        <Ticket className="w-6 h-6 text-slate-600" />
                                        <span className="text-[10px] font-bold text-slate-600">Reservas</span>
                                    </button>
                                    <button
                                        onClick={() => navigate('/client/notifications')}
                                        className="flex flex-col items-center gap-1.5 p-2 rounded-xl w-16 transition-colors hover:bg-gray-100/50 relative"
                                    >
                                        <div className="relative">
                                            <Bell className="w-6 h-6 text-slate-600" />
                                            {unreadCount > 0 && (
                                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-sm"></div>
                                            )}
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-600">Avisos</span>
                                    </button>
                                </>
                            ) : (
                                <div className="flex flex-col items-center gap-1.5 p-2 opacity-40 cursor-not-allowed w-16">
                                    <User className="w-6 h-6" />
                                    <span className="text-[10px] font-bold">Perfil</span>
                                </div>
                            )}

                            <button
                                onClick={handleLogout}
                                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl w-16 transition-all group ${userRole === 'client' ? 'hover:bg-red-50' : 'hover:bg-red-500/10'}`}
                            >
                                <LogOut className="w-6 h-6 text-gray-400 group-hover:text-red-500 transition-colors" />
                                <span className="text-[10px] font-bold text-gray-400 group-hover:text-red-500 transition-colors">Salir</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
