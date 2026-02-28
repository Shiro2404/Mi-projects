import React, { useState, useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, CloudRain, Wrench, Navigation, Power } from 'lucide-react';
import { update, ref } from 'firebase/database';
import { db } from '../../config/firebase';

export const DriverConsole = () => {
    const { trips, fleet, createAlert } = useDatabase();
    const { userName } = useAuth();
    const [activeTrip, setActiveTrip] = useState(null);
    const [isDriving, setIsDriving] = useState(false);
    const [busId, setBusId] = useState(null);

    // Initial load: find if this driver has a bus or active trip
    useEffect(() => {
        const fetchState = () => {
            if (!fleet || !trips) return;
            const myBusEntry = Object.entries(fleet).find(([id, bus]) => bus.driverName === userName);

            if (myBusEntry) {
                setBusId(myBusEntry[0]);
                const myTripEntry = Object.entries(trips).find(([id, trip]) => trip.busId === myBusEntry[0] && trip.status === 'En Curso');

                if (myTripEntry) {
                    setActiveTrip({ id: myTripEntry[0], ...myTripEntry[1] });
                    setIsDriving(true);
                } else {
                    setActiveTrip(null);
                    setIsDriving(false);
                }
            }
        };
        fetchState();
    }, [fleet, trips, userName]);

    // Mock GPS Movement
    useEffect(() => {
        let interval;
        if (isDriving && busId && fleet && fleet[busId]) {
            interval = setInterval(() => {
                const busRef = ref(db, `fleet/${busId}`);
                update(busRef, {
                    lat: fleet[busId].lat + 0.0005, // move slowly northeast
                    lng: fleet[busId].lng + 0.0005,
                    status: 'activo'
                });
            }, 3000); // Update every 3 seconds for smooth movement
        }
        return () => clearInterval(interval);
    }, [isDriving, busId, fleet]);

    const handleStartTrip = async () => {
        if (!busId) {
            alert("No tienes un bus asignado en la flota con tu nombre exacto.");
            return;
        }

        const newTripId = Date.now().toString();
        const newTripRef = ref(db, `trips/${newTripId}`);
        const tripData = {
            busId,
            status: 'En Curso',
            startTime: Date.now(),
            route: "Terminal Central -> Ciudad Capital",
            estimatedArrival: Date.now() + (2 * 60 * 60 * 1000) // 2 hours
        };

        await update(newTripRef, tripData);
        setActiveTrip({ id: newTripId, ...tripData });
        setIsDriving(true);
    };

    const handleEndTrip = async () => {
        if (!activeTrip) return;
        const tripRef = ref(db, `trips/${activeTrip.id}`);
        await update(tripRef, { status: 'Finalizado' });

        const busRef = ref(db, `fleet/${busId}`);
        await update(busRef, { status: 'inactivo' });

        setIsDriving(false);
        setActiveTrip(null);
    };

    const handleIncident = async (type, delayMinutes) => {
        if (!activeTrip) return;

        await createAlert({
            tripId: activeTrip.id,
            busId,
            type,
            message: `Incidencia reportada: ${type}. Retraso estimado: +${delayMinutes} min.`
        });

        // The Delay Rule
        const tripRef = ref(db, `trips/${activeTrip.id}`);
        await update(tripRef, {
            estimatedArrival: activeTrip.estimatedArrival + (delayMinutes * 60 * 1000)
        });

        alert(`Alerta '${type}' enviada a los pasajeros.`);
    };

    if (!busId) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
                <AlertTriangle className="w-16 h-16 text-yellow-500" />
                <div>
                    <h2 className="text-xl font-bold text-white">Sin Bus Asignado</h2>
                    <p className="text-gray-400">Pide al Administrador que registre un bus a nombre de: {userName}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 mt-4">
            <div className={`glass-panel-dark rounded-3xl p-6 shadow-2xl transition-all duration-500 relative overflow-hidden ${isDriving ? 'border border-[#0AFFB7]/50 shadow-[0_0_30px_rgba(10,255,183,0.15)] bg-black/80' : 'border border-yellow-500/30 bg-black/60'}`}>
                {isDriving && <div className="absolute top-0 right-0 w-32 h-32 bg-[#0AFFB7]/10 rounded-full blur-2xl -mr-16 -mt-16 animate-pulse-slow"></div>}

                <h2 className="text-3xl font-black text-white uppercase tracking-wider mb-2 relative z-10">
                    {isDriving ? 'Viaje en Curso' : 'Consola Operativa'}
                </h2>
                <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                        {isDriving && (
                            <div className="relative flex h-4 w-4">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0AFFB7] opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-4 w-4 bg-[#0AFFB7]"></span>
                            </div>
                        )}
                        <p className={`font-bold tracking-wide ${isDriving ? 'text-[#0AFFB7]' : 'text-yellow-500'}`}>
                            {isDriving ? 'Transmitiendo GPS EN VIVO' : 'Esperando inicio de ruta'}
                        </p>
                    </div>
                    {fleet[busId] && (
                        <div className="bg-white/10 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/5">
                            <p className="text-white font-bold opacity-80 tracking-widest text-sm">UNIDAD: {fleet[busId].unit}</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                {!isDriving ? (
                    <button
                        onClick={handleStartTrip}
                        className="col-span-1 md:col-span-2 group bg-gradient-to-br from-green-400 to-[#0AFFB7] text-black font-black text-3xl py-14 rounded-3xl shadow-[0_10px_40px_rgba(10,255,183,0.3)] border-2 border-white/20 transition-all duration-300 hover:scale-[1.02] active:scale-95 flex flex-col items-center justify-center gap-4 hover:shadow-[0_15px_50px_rgba(10,255,183,0.5)]"
                    >
                        <div className="p-4 bg-black/10 rounded-full group-hover:scale-110 transition-transform duration-300">
                            <Navigation className="w-14 h-14" />
                        </div>
                        INICIAR RECORRIDO
                    </button>
                ) : (
                    <button
                        onClick={handleEndTrip}
                        className="col-span-1 md:col-span-2 group glass-panel-dark border border-gray-700 text-white hover:text-red-400 hover:bg-black/80 hover:border-red-500/50 font-black text-xl py-10 rounded-3xl shadow-xl transition-all duration-300 active:scale-95 flex flex-col items-center justify-center gap-3"
                    >
                        <div className="p-3 bg-red-500/10 rounded-full group-hover:bg-red-500/20 transition-colors">
                            <Power className="w-8 h-8 group-hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                        </div>
                        FINALIZAR VIAJE
                    </button>
                )}
            </div>

            {isDriving && (
                <div className="mt-8 animate-in fade-in zoom-in-95 duration-300">
                    <h3 className="text-white font-bold mb-4 uppercase tracking-wider text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        Reportar Incidencias Rápidas
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        <button
                            onClick={() => handleIncident('Tráfico Pesado', 15)}
                            className="glass-panel-dark border-2 border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/10 text-orange-500 p-8 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all duration-300 active:scale-95 group hover:shadow-[0_0_20px_rgba(249,115,22,0.2)]"
                        >
                            <AlertTriangle className="w-10 h-10 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-sm text-center tracking-widest text-white/90">TRÁFICO<br /><span className="text-orange-400 text-lg">+15 min</span></span>
                        </button>
                        <button
                            onClick={() => handleIncident('Clima Adverso', 30)}
                            className="glass-panel-dark border-2 border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/10 text-blue-500 p-8 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all duration-300 active:scale-95 group hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                        >
                            <CloudRain className="w-10 h-10 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-sm text-center tracking-widest text-white/90">CLIMA<br /><span className="text-blue-400 text-lg">+30 min</span></span>
                        </button>
                        <button
                            onClick={() => handleIncident('Falla Mecánica', 60)}
                            className="glass-panel-dark border-2 border-red-500/40 hover:border-red-500 hover:bg-red-500/10 text-red-500 p-8 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all duration-300 active:scale-95 group hover:shadow-[0_0_25px_rgba(239,68,68,0.3)] col-span-2 md:col-span-1"
                        >
                            <Wrench className="w-10 h-10 group-hover:scale-110 transition-transform drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                            <span className="font-bold text-sm text-center tracking-widest text-white text-lg">MECÁNICA<br /><span className="text-red-400 text-xl">+60 min</span></span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
