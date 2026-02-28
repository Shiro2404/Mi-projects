import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { BusHeatmap } from '../../components/admin/BusHeatmap';
import { Plus, Bus, Route, AlertCircle, Activity, Navigation, ArrowRight } from 'lucide-react';

export const AdminDashboard = () => {
    const { trips, fleet, alerts, addBus, addTrip, seedData } = useDatabase();
    const [showAddBus, setShowAddBus] = useState(false);
    const [showAddTrip, setShowAddTrip] = useState(false);
    const [newBus, setNewBus] = useState({ unit: '', driverName: '' });
    const [newTrip, setNewTrip] = useState({ busId: '', route: '', startTime: '' });

    const busesArray = Object.keys(fleet).map(key => ({
        id: key,
        ...fleet[key]
    }));

    const handleCreateBus = async (e) => {
        e.preventDefault();
        if (!newBus.unit || !newBus.driverName) return;

        await addBus({
            unit: newBus.unit,
            driverName: newBus.driverName,
            status: 'inactivo',
            type: 'Pullman',
            lat: -16.5 + (Math.random() - 0.5) * 0.1, // Near La Paz
            lng: -68.15 + (Math.random() - 0.5) * 0.1
        });

        setNewBus({ unit: '', driverName: '' });
        setShowAddBus(false);
    };

    const handleCreateTrip = async (e) => {
        e.preventDefault();
        if (!newTrip.busId || !newTrip.route || !newTrip.startTime) return;

        await addTrip({
            busId: newTrip.busId,
            route: newTrip.route,
            status: 'Programado',
            startTime: new Date(newTrip.startTime).getTime(),
            estimatedArrival: new Date(newTrip.startTime).getTime() + (2 * 60 * 60 * 1000) // +2 hours default
        });

        setNewTrip({ busId: '', route: '', startTime: '' });
        setShowAddTrip(false);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Dashboard Estratégico</h2>
                    <p className="text-slate-500 font-medium tracking-wide">Panel de Control y Monitoreo de Flota</p>
                </div>
                <div className="flex gap-2 md:gap-3 flex-wrap justify-end">
                    <button
                        onClick={async () => {
                            if (window.confirm('¿Estás seguro de reiniciar toda la base de datos con las rutas de muestra de Bolivia? Esto borrará los datos actuales.')) {
                                await seedData();
                            }
                        }}
                        className="bg-slate-800 text-white px-4 md:px-5 py-2.5 rounded-lg font-bold hover:bg-slate-900 transition-colors shadow-sm text-sm md:text-base mr-2"
                    >
                        Cargar Demo (Bolivia)
                    </button>
                    <button
                        onClick={() => setShowAddBus(!showAddBus)}
                        className="bg-white text-slate-700 px-4 md:px-5 py-2.5 rounded-lg border border-slate-300 font-bold hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2 text-sm md:text-base"
                    >
                        <Plus className="w-4 h-4 md:w-5 md:h-5" /> Nueva Unidad
                    </button>
                    <button
                        onClick={() => setShowAddTrip(!showAddTrip)}
                        className="bg-blue-600 text-white px-4 md:px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-2 text-sm md:text-base"
                    >
                        <Route className="w-4 h-4 md:w-5 md:h-5" /> Programar Viaje
                    </button>
                </div>
            </div>

            {showAddBus && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
                    <h3 className="text-slate-800 font-bold mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                        <Bus className="w-5 h-5 text-blue-600" />
                        Registrar Unidad de Transporte
                    </h3>
                    <form onSubmit={handleCreateBus} className="flex flex-col md:flex-row gap-4">
                        <input
                            type="text"
                            placeholder="Identificador (Ej. V-B11R)"
                            value={newBus.unit}
                            onChange={(e) => setNewBus({ ...newBus, unit: e.target.value })}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                        />
                        <input
                            type="text"
                            placeholder="Nombre del Conductor Designado"
                            value={newBus.driverName}
                            onChange={(e) => setNewBus({ ...newBus, driverName: e.target.value })}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                        />
                        <button type="submit" className="bg-slate-800 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-slate-900 transition-colors shadow-sm">
                            Registrar
                        </button>
                    </form>
                </div>
            )}

            {showAddTrip && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
                    <h3 className="text-slate-800 font-bold mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                        <Route className="w-5 h-5 text-blue-600" />
                        Programación de Nuevo Viaje
                    </h3>
                    <form onSubmit={handleCreateTrip} className="flex flex-col md:flex-row gap-4">
                        <select
                            value={newTrip.busId}
                            onChange={(e) => setNewTrip({ ...newTrip, busId: e.target.value })}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                            required
                        >
                            <option value="">Seleccione Unidad Operativa</option>
                            {busesArray.map(b => (
                                <option key={b.id} value={b.id}>{b.unit} ({b.driverName})</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Ruta (Ej. La Paz -> Cochabamba)"
                            value={newTrip.route}
                            onChange={(e) => setNewTrip({ ...newTrip, route: e.target.value })}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                            required
                        />
                        <input
                            type="datetime-local"
                            value={newTrip.startTime}
                            onChange={(e) => setNewTrip({ ...newTrip, startTime: e.target.value })}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                            required
                        />
                        <button type="submit" className="bg-blue-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm">
                            Guardar Viaje
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {/* Metrics Cards - Clean Corporate Style */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex justify-between items-center group hover:border-blue-200 transition-colors">
                    <div>
                        <h3 className="text-slate-500 font-bold text-[11px] uppercase tracking-widest mb-1 group-hover:text-blue-600 transition-colors">Unidades Totales</h3>
                        <p className="text-3xl md:text-4xl text-slate-800 font-black">{busesArray.length}</p>
                    </div>
                    <div className="w-12 h-12 md:w-14 md:h-14 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 group-hover:bg-blue-50 group-hover:border-blue-100 transition-colors">
                        <Bus className="w-6 h-6 md:w-7 md:h-7 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                </div>

                <div className="bg-blue-600 rounded-2xl p-6 shadow-md shadow-blue-600/20 border border-blue-500 flex justify-between items-center text-white">
                    <div>
                        <h3 className="text-blue-100 font-bold text-[11px] uppercase tracking-widest mb-1">Viajes Activos</h3>
                        <p className="text-3xl md:text-4xl font-black">{Object.values(trips).filter(t => t.status === 'En Curso').length || 0}</p>
                    </div>
                    <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-500/50 rounded-xl flex items-center justify-center border border-blue-400">
                        <Route className="w-6 h-6 md:w-7 md:h-7 text-white" />
                    </div>
                </div>

                <div className="bg-emerald-600 rounded-2xl p-6 shadow-md shadow-emerald-600/20 border border-emerald-500 flex justify-between items-center text-white hidden sm:flex">
                    <div>
                        <h3 className="text-emerald-100 font-bold text-[11px] uppercase tracking-widest mb-1">Ocupación Prom.</h3>
                        <p className="text-3xl md:text-4xl font-black">78%</p>
                    </div>
                    <div className="w-12 h-12 md:w-14 md:h-14 bg-emerald-500/50 rounded-xl flex items-center justify-center border border-emerald-400">
                        <Activity className="w-6 h-6 md:w-7 md:h-7 text-white" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex justify-between items-center group hover:border-red-200 transition-colors">
                    <div>
                        <h3 className="text-slate-500 font-bold text-[11px] uppercase tracking-widest mb-1 group-hover:text-red-500 transition-colors">Alertas Operativas</h3>
                        <p className="text-3xl md:text-4xl text-slate-800 font-black group-hover:text-red-600 transition-colors">{Object.keys(alerts || {}).length}</p>
                    </div>
                    <div className="w-12 h-12 md:w-14 md:h-14 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 group-hover:bg-red-50 group-hover:border-red-100 transition-colors">
                        <AlertCircle className="w-6 h-6 md:w-7 md:h-7 text-slate-400 group-hover:text-red-500 transition-colors" />
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 h-auto lg:h-[600px]">
                {/* Map Area */}
                <div className="flex-[2] bg-white rounded-2xl p-2 shadow-sm border border-slate-200 h-[400px] lg:h-full relative z-10">
                    {busesArray.length > 0 ? (
                        <div className="w-full h-full rounded-xl overflow-hidden relative z-10">
                            <BusHeatmap buses={busesArray} />
                        </div>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                            <Bus className="w-16 h-16 text-slate-300 mb-6" />
                            <p className="font-semibold mb-6 text-lg text-slate-500">No hay unidades monitoreadas en el mapa satelital.</p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowAddBus(true)}
                                    className="px-6 py-2.5 bg-slate-100 rounded-lg text-slate-700 hover:bg-slate-200 transition-colors border border-slate-300 font-bold"
                                >
                                    Registrar Primera Unidad
                                </button>
                                <button
                                    onClick={seedData}
                                    className="px-6 py-2.5 bg-blue-600 rounded-lg text-white hover:bg-blue-700 transition-colors font-bold shadow-sm"
                                >
                                    Cargar Datos
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Info Area */}
                <div className="flex-1 flex flex-col gap-6 h-[400px] lg:h-full overflow-hidden">
                    {/* Active Trips List */}
                    <div className="bg-white flex-1 rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
                            <h3 className="font-black text-slate-800 flex items-center gap-2">
                                <Navigation className="w-5 h-5 text-blue-600" /> Viajes en Curso
                            </h3>
                            <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-lg">
                                {Object.values(trips).filter(t => t.status === 'En Curso').length} Activos
                            </span>
                        </div>
                        <div className="p-4 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                            {Object.entries(trips).filter(([_, t]) => t.status === 'En Curso').map(([id, trip]) => {
                                const bus = fleet[trip.busId];
                                return (
                                    <div key={id} className="p-4 rounded-xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-md transition-all group shrink-0">
                                        <div className="flex justify-between items-start mb-2 pt-1">
                                            <div className="font-bold text-slate-800 text-sm leading-tight max-w-[70%]">{trip.route}</div>
                                            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md shrink-0 uppercase tracking-wider">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                                En Ruta
                                            </div>
                                        </div>
                                        {bus && (
                                            <div className="text-xs text-slate-500 font-medium flex items-center gap-2 mb-3">
                                                <Bus size={14} /> Unidad {bus.unit} • Op: {bus.driverName}
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 pt-3 border-t border-slate-100 uppercase tracking-widest">
                                            <span>Salió: {new Date(trip.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            <span className="text-blue-600 flex items-center gap-1 hover:underline cursor-pointer group-hover:translate-x-1 transition-transform">Ver <ArrowRight size={12} /></span>
                                        </div>
                                    </div>
                                );
                            })}
                            {Object.values(trips).filter(t => t.status === 'En Curso').length === 0 && (
                                <div className="text-center p-6 text-slate-400 font-medium text-sm flex flex-col items-center justify-center h-full">
                                    <Route className="w-8 h-8 opacity-20 mb-2" />
                                    No hay viajes activos desplegados.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
