import React, { useMemo } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { Bus, Calendar, Clock, MapPin, Search, Ticket, CheckCircle2, ChevronRight, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MyReservations = () => {
    const { trips, fleet } = useDatabase();
    const { userId } = useAuth();
    const navigate = useNavigate();

    const myTickets = useMemo(() => {
        if (!trips || !userId) return [];

        const tickets = [];
        Object.keys(trips).forEach(tripId => {
            const trip = trips[tripId];
            if (trip.seats) {
                Object.keys(trip.seats).forEach(seatId => {
                    if (trip.seats[seatId].userId === userId) {
                        tickets.push({
                            tripId,
                            seatId,
                            trip,
                            seat: trip.seats[seatId]
                        });
                    }
                });
            }
        });

        // Sort by trip start time descending
        return tickets.sort((a, b) => b.trip.startTime - a.trip.startTime);
    }, [trips, userId]);

    if (!userId) return null;

    const formatTime = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const formatDate = (ms) => new Date(ms).toLocaleDateString();

    const getRouteDetails = (routeString) => {
        const parts = routeString.split(/[-|>]/).map(s => s.trim());
        const orig = parts[0] || "Origen";
        const dest = parts[parts.length - 1] || "Destino";
        return { origin: orig, destination: dest };
    };

    return (
        <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 pt-4">
            <div className="text-center pt-8 pb-4 relative z-10">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-sm">
                    <Ticket className="w-8 h-8" />
                </div>
                <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-3">
                    Mis <span className="text-blue-600">Reservas</span>
                </h2>
                <p className="text-slate-500 font-medium text-lg max-w-lg mx-auto">
                    Administra tus boletos, revisa el estado de tus viajes y accede a tu Ticket Digital.
                </p>
            </div>

            <div className="pt-2 relative z-10">
                {myTickets.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-3xl p-16 flex flex-col items-center justify-center text-center shadow-sm">
                        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100">
                            <Search className="w-12 h-12 text-slate-300" />
                        </div>
                        <h3 className="text-slate-800 font-black text-2xl mb-2">Aún no tienes reservas</h3>
                        <p className="text-slate-500 font-medium text-lg max-w-md mb-8">Parece que no has comprado ningún boleto todavía. Explora nuestros viajes disponibles.</p>
                        <button
                            onClick={() => navigate('/client')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center gap-2"
                        >
                            <Search className="w-5 h-5" /> Buscar Viajes
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {myTickets.map((ticket, index) => {
                            const { origin, destination } = getRouteDetails(ticket.trip.route);
                            const busInfo = fleet && fleet[ticket.trip.busId];
                            const isPast = ticket.trip.status === 'Finalizado';

                            return (
                                <div key={`${ticket.tripId}-${ticket.seatId}-${index}`} className={`bg-white rounded-3xl p-0 border shadow-sm flex flex-col md:flex-row overflow-hidden group ${isPast ? 'border-slate-200 opacity-70' : 'border-blue-100 hover:border-blue-300 hover:shadow-md transition-all'}`}>
                                    {/* Left Status Strip */}
                                    <div className={`hidden md:block w-3 ${isPast ? 'bg-slate-300' : 'bg-blue-500'}`}></div>

                                    <div className="flex-1 p-6 flex flex-col md:flex-row justify-between items-center gap-6">

                                        <div className="flex-1 w-full">
                                            <div className="flex items-center gap-3 mb-4">
                                                <span className={`text-xs font-black px-3 py-1 rounded-lg tracking-wide uppercase ${isPast ? 'bg-slate-100 text-slate-500' : ticket.trip.status === 'En Curso' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                                                    {ticket.trip.status}
                                                </span>
                                                <span className="text-slate-500 font-bold text-sm bg-slate-50 px-3 py-1 rounded-lg border border-slate-100 flex items-center gap-2">
                                                    <Calendar className="w-4 h-4 text-slate-400" /> {formatDate(ticket.trip.startTime)}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="text-center w-20">
                                                    <p className="text-2xl font-black text-slate-800">{formatTime(ticket.trip.startTime)}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{origin}</p>
                                                </div>
                                                <div className="flex-1 border-t-2 border-dashed border-slate-200 relative">
                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-slate-300">
                                                        <Bus className="w-4 h-4" />
                                                    </div>
                                                </div>
                                                <div className="text-center w-20">
                                                    <p className="text-2xl font-black text-slate-800">{formatTime(ticket.trip.estimatedArrival)}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{destination}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-4">
                                                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                                                    <User className="w-4 h-4 text-slate-400" />
                                                    <span className="text-sm font-bold text-slate-700">{ticket.seat.passenger?.name || 'Pasajero'}</span>
                                                </div>
                                                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                                                    <Ticket className="w-4 h-4 text-blue-500" />
                                                    <span className="text-sm font-bold text-slate-700">Asiento {ticket.seatId.replace('s', '')}</span>
                                                </div>
                                                {busInfo && (
                                                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                                                        <Bus className="w-4 h-4 text-slate-400" />
                                                        <span className="text-sm font-bold text-slate-700">{busInfo.type || 'Standard'}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-center justify-center gap-4 w-full md:w-auto md:min-w-[200px] border-t md:border-t-0 md:border-l pt-6 md:pt-0 pl-0 md:pl-6 border-slate-200">
                                            <div className="w-24 h-24 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center text-center p-2 mb-2">
                                                <Ticket className="w-8 h-8 text-slate-300 mb-1" />
                                                <span className="text-[10px] font-bold text-slate-400 leading-tight">CÓDIGO QR<br />(Simulado)</span>
                                            </div>
                                            {!isPast && (
                                                <button className="w-full py-3 rounded-xl bg-slate-100 hover:bg-blue-50 text-blue-600 font-bold text-sm transition-all flex items-center justify-center gap-2 border border-slate-200 hover:border-blue-200">
                                                    Ver Ticket Digital
                                                </button>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
