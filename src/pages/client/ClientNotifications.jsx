import React, { useMemo } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { Bell, CheckCircle2, Info, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ref, update } from 'firebase/database';
import { db } from '../../config/firebase';

export const ClientNotifications = () => {
    const { notifications } = useDatabase();
    const { userId } = useAuth();
    const navigate = useNavigate();

    const myNotifications = useMemo(() => {
        if (!notifications || !userId) return [];

        const notifs = [];
        Object.keys(notifications).forEach(key => {
            if (notifications[key].userId === userId) {
                notifs.push({ id: key, ...notifications[key] });
            }
        });

        return notifs.sort((a, b) => b.timestamp - a.timestamp);
    }, [notifications, userId]);

    const markAsRead = async (notifId, isRead) => {
        if (isRead) return;
        const notifRef = ref(db, `notifications/${notifId}`);
        await update(notifRef, { read: true });
    };

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle2 className="w-6 h-6 text-emerald-500" />;
            case 'warning': return <AlertTriangle className="w-6 h-6 text-amber-500" />;
            default: return <Info className="w-6 h-6 text-blue-500" />;
        }
    };

    if (!userId) return null;

    return (
        <div className="max-w-4xl mx-auto w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 pt-6 px-4">

            <button
                onClick={() => navigate('/client')}
                className="flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors group w-fit mb-2"
            >
                <div className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-200 group-hover:bg-blue-50 transition-colors">
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </div>
                Volver
            </button>

            <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-white border border-slate-200 shadow-sm rounded-xl flex items-center justify-center">
                    <Bell className="w-7 h-7 text-blue-600" />
                </div>
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Notificaciones</h2>
                    <p className="text-slate-500 font-medium">Mantente al tanto de tus viajes y reservas.</p>
                </div>
            </div>

            <div className="space-y-4">
                {myNotifications.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-3xl p-16 flex flex-col items-center justify-center text-center shadow-sm">
                        <Bell className="w-12 h-12 text-slate-300 mb-4" />
                        <h3 className="text-slate-800 font-black text-xl mb-2">No tienes notificaciones</h3>
                        <p className="text-slate-500 font-medium text-md">Aquí aparecerán las alertas sobre tus reservaciones y viajes en curso.</p>
                    </div>
                ) : (
                    myNotifications.map((notif) => (
                        <div
                            key={notif.id}
                            onClick={() => markAsRead(notif.id, notif.read)}
                            className={`bg-white rounded-2xl p-6 border transition-all cursor-pointer flex gap-4 ${notif.read ? 'border-slate-200 opacity-75 hover:opacity-100 hover:border-blue-200' : 'border-blue-200 shadow-md shadow-blue-500/5 hover:border-blue-300'}`}
                        >
                            <div className="shrink-0 mt-1">
                                {getIcon(notif.type)}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-lg font-black ${notif.read ? 'text-slate-700' : 'text-slate-900'}`}>
                                        {notif.title}
                                    </h4>
                                    {!notif.read && (
                                        <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse shrink-0"></span>
                                    )}
                                </div>
                                <p className="text-slate-600 font-medium mb-3">{notif.message}</p>
                                <div className="text-xs font-bold text-slate-400">
                                    {new Date(notif.timestamp).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
