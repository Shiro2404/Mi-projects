import React, { useState, useMemo } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { Search, MapPin, Clock, Bus as BusIcon, Wifi, Wind, Tv, Coffee, Calendar, Filter, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ClientInteractiveMap } from '../../components/client/ClientInteractiveMap';

const CITIES = ["La Paz", "Cochabamba", "Oruro", "Santa Cruz", "Sucre", "Potosí", "Tarija"];
const BUS_TYPES = ["Todos", "Bus Cama VIP", "Bus Cama", "Semicama", "Pullman"];

// Maps cities to beautiful images for a premium look (Bolivian locations)
const CITY_IMAGES = {
    "La Paz": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/La_Paz_city_center.jpg/800px-La_Paz_city_center.jpg", // Illimani / La Paz
    "Santa Cruz": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Catedral_Metropolitana_Bas%C3%ADlica_de_San_Lorenzo%2C_Santa_Cruz_de_la_Sierra.jpg/800px-Catedral_Metropolitana_Bas%C3%ADlica_de_San_Lorenzo%2C_Santa_Cruz_de_la_Sierra.jpg", // Santa Cruz
    "Cochabamba": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Cristo_de_la_Concordia_10.jpg/800px-Cristo_de_la_Concordia_10.jpg", // Cristo Cochabamba
    "Oruro": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Carnaval_Oruro_2012_-_Diablada.jpg/800px-Carnaval_Oruro_2012_-_Diablada.jpg", // Oruro
    "Sucre": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Catedral_de_Sucre%2C_Bolivia.jpg/800px-Catedral_de_Sucre%2C_Bolivia.jpg", // Sucre
    "Potosí": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Salar_de_Uyuni_2019-2.jpg/800px-Salar_de_Uyuni_2019-2.jpg", // Potosí
    "Tarija": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Tarija_City.jpg/800px-Tarija_City.jpg", // Tarija
    "DEFAULT": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Salar_de_Uyuni_2019-2.jpg/800px-Salar_de_Uyuni_2019-2.jpg" // Default
};

export const SearchTrips = () => {
    const { trips, fleet } = useDatabase();
    const navigate = useNavigate();

    // Advanced Filters State
    const [origin, setOrigin] = useState('');
    const [destination, setDestination] = useState('');
    const [date, setDate] = useState('');
    const [busType, setBusType] = useState('Todos');

    const activeTripsArray = Object.keys(trips || {}).map(key => ({
        id: key,
        ...trips[key]
    })).filter(t => t.status === 'En Curso' || t.status === 'Programado');

    const filteredTrips = useMemo(() => {
        return activeTripsArray.filter(trip => {
            let match = true;

            if (origin && destination) {
                const searchRoute = `${origin} -> ${destination}`.toLowerCase();
                const reverseSearch = `${origin} - ${destination}`.toLowerCase();
                if (!trip.route.toLowerCase().includes(searchRoute) && !trip.route.toLowerCase().includes(reverseSearch)) match = false;
            } else if (origin) {
                if (!trip.route.toLowerCase().includes(origin.toLowerCase())) match = false; // Simplified for demo
            } else if (destination) {
                if (!trip.route.toLowerCase().includes(destination.toLowerCase())) match = false;
            }

            if (date) {
                const tripDate = new Date(trip.startTime).toISOString().split('T')[0];
                if (tripDate !== date) match = false;
            }

            if (busType !== 'Todos') {
                const busInfo = fleet && fleet[trip.busId];
                if (!busInfo || !busInfo.type || !busInfo.type.toLowerCase().includes(busType.toLowerCase())) {
                    match = false;
                }
            }

            return match;
        });
    }, [activeTripsArray, origin, destination, date, busType, fleet]);

    const formatTime = (ms) => {
        return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (ms) => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(ms).toLocaleDateString('es-ES', options);
    };

    const getRouteDetails = (routeString) => {
        // Assume format "Origin - Destination" or "Origin -> Destination"
        const parts = routeString.split(/[-|>]/).map(s => s.trim());
        const orig = parts[0] || "Origen";
        const dest = parts[parts.length - 1] || "Destino";

        // Helper to remove accents and lowercase
        const normalizeStr = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

        // Match image based on destination
        let imageUrl = CITY_IMAGES.DEFAULT;
        const normalizedDest = normalizeStr(dest);

        for (const city of Object.keys(CITY_IMAGES)) {
            if (normalizedDest.includes(normalizeStr(city))) {
                imageUrl = CITY_IMAGES[city];
                break;
            }
        }
        return { origin: orig, destination: dest, image: imageUrl };
    };

    const getAmenityIcon = (amenity) => {
        switch (amenity) {
            case 'WiFi': return <Wifi className="w-4 h-4" />;
            case 'AC': return <Wind className="w-4 h-4" />;
            case 'TV': return <Tv className="w-4 h-4" />;
            case 'Cena': return <Coffee className="w-4 h-4" />;
            default: return null;
        }
    };

    const calculateDuration = (start, end) => {
        const MathAbs = Math.abs(end - start);
        const diffHrs = Math.floor(MathAbs / (1000 * 60 * 60));
        const diffMins = Math.floor((MathAbs % (1000 * 60 * 60)) / (1000 * 60));
        return `${diffHrs}h ${diffMins}m`;
    };

    return (
        <div className="max-w-6xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 pt-4">

            {/* Header Area */}
            <div className="bg-slate-900 rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 z-10">
                <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent"></div>

                <div className="relative z-10 max-w-2xl">
                    <span className="inline-block py-1 px-3 rounded-full bg-blue-500/20 text-blue-300 font-bold text-xs uppercase tracking-widest mb-4 border border-blue-500/30">
                        Viajes Corporativos Mi Flota
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4 leading-tight">
                        Explora Bolivia con <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Confort y Seguridad</span>
                    </h2>
                    <p className="text-slate-300 font-medium text-lg leading-relaxed max-w-xl">
                        Disfruta de la mejor flota de buses equipados con tecnología moderna, asientos ergonómicos y atención de primera clase.
                    </p>
                </div>
            </div>

            {/* Advanced Search Panel */}
            <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 relative z-20 -mt-16 mx-4 md:mx-12 box-border">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-5">
                    <div className="space-y-1.5 focus-within:text-blue-600 transition-colors">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-400" /> Origen
                        </label>
                        <select
                            value={origin}
                            onChange={(e) => setOrigin(e.target.value)}
                            className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white outline-none transition-all cursor-pointer"
                        >
                            <option value="">Cualquier Origen</option>
                            {CITIES.map(city => <option key={`orig-${city}`} value={city}>{city}</option>)}
                        </select>
                    </div>

                    <div className="space-y-1.5 focus-within:text-blue-600 transition-colors">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-slate-400" /> Destino
                        </label>
                        <select
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white outline-none transition-all cursor-pointer"
                        >
                            <option value="">Cualquier Destino</option>
                            {CITIES.map(city => <option key={`dest-${city}`} value={city}>{city}</option>)}
                        </select>
                    </div>

                    <div className="space-y-1.5 focus-within:text-blue-600 transition-colors">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-slate-400" /> Fecha
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white outline-none transition-all cursor-pointer"
                        />
                    </div>

                    <div className="space-y-1.5 focus-within:text-blue-600 transition-colors">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Filter className="w-4 h-4 text-slate-400" /> Clase de Asiento
                        </label>
                        <select
                            value={busType}
                            onChange={(e) => setBusType(e.target.value)}
                            className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white outline-none transition-all cursor-pointer"
                        >
                            {BUS_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex justify-between items-center border-t border-slate-100 pt-5">
                    <p className="text-sm font-semibold text-slate-500 hidden md:block">
                        Encontramos <strong className="text-slate-800">{filteredTrips.length}</strong> {filteredTrips.length === 1 ? 'viaje' : 'viajes'} disponibles
                    </p>
                    <div className="flex w-full md:w-auto gap-3">
                        <button
                            onClick={() => { setOrigin(''); setDestination(''); setDate(''); setBusType('Todos'); }}
                            className="text-slate-500 font-bold text-sm hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors px-6 py-3"
                        >
                            Limpiar
                        </button>
                        <button className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95">
                            <Search className="w-5 h-5" /> Buscar
                        </button>
                    </div>
                </div>
            </div>

            {/* Interactive Map Area */}
            <div className="mx-4 md:mx-12 flex flex-col lg:flex-row gap-6 lg:gap-8 mt-8 items-start">
                {/* 
                  To prevent the map from getting covered or scrolling away ("se tapa con los viajes")
                  we apply explicit sticky positioning to its container on large screens. 
                  This keeps the map visible alongside the trips list.
                */}
                <div className="flex-[3] w-full h-[400px] lg:h-[550px] relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100 lg:sticky lg:top-24">
                    <ClientInteractiveMap onSelectCity={(city, type) => {
                        if (type === 'origin') {
                            setOrigin(city);
                            // Scroll mostly to the search panel smoothly
                            window.scrollTo({ top: 400, behavior: 'smooth' });
                        } else {
                            setDestination(city);
                        }
                    }} />
                </div>

                <div className="flex-[4] w-full flex flex-col gap-6">
                    {filteredTrips.length === 0 ? (
                        <div className="bg-white border border-slate-200 rounded-3xl p-16 flex flex-col items-center justify-center text-center shadow-sm">
                            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100">
                                <Search className="w-12 h-12 text-slate-300" />
                            </div>
                            <h3 className="text-slate-800 font-black text-2xl mb-2">No se encontraron rutas</h3>
                            <p className="text-slate-500 font-medium text-lg max-w-md">No disponemos de viajes que coincidan con tus filtros. Intenta buscar en otras fechas o destinos.</p>
                        </div>
                    ) : (
                        filteredTrips.map((trip) => {
                            const busInfo = fleet && fleet[trip.busId];
                            const hasBusInfo = !!busInfo;
                            const { origin: tripOrigin, destination: tripDest, image: tripImage } = getRouteDetails(trip.route);
                            const duration = calculateDuration(trip.startTime, trip.estimatedArrival);

                            return (
                                <div key={trip.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col lg:flex-row overflow-hidden group">

                                    {/* Left Image Section */}
                                    <div className="lg:w-64 h-48 lg:h-auto relative overflow-hidden shrink-0">
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent z-10"></div>
                                        <img
                                            src={tripImage}
                                            alt={tripDest}
                                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                        />
                                        <div className="absolute bottom-4 left-4 z-20">
                                            <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-1">Destino</p>
                                            <h3 className="text-white font-black text-2xl drop-shadow-md">{tripDest}</h3>
                                        </div>
                                        <div className="absolute top-4 left-4 z-20">
                                            <span className={`text-xs font-black px-3 py-1.5 rounded-lg tracking-wide uppercase shadow-md ${trip.status === 'En Curso' ? 'bg-emerald-500 text-white' : 'bg-white text-blue-700'}`}>
                                                {trip.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Middle Content Section */}
                                    <div className="flex-1 p-6 flex flex-col justify-between relative bg-white">
                                        <div className="capitalize text-slate-500 font-bold text-sm mb-6 flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-blue-500" />
                                            {formatDate(trip.startTime)}
                                        </div>

                                        {/* Visual Timeline Route */}
                                        <div className="flex items-center gap-2 mb-8">
                                            {/* Origin */}
                                            <div className="text-center w-20">
                                                <p className="text-xl font-black text-slate-800">{formatTime(trip.startTime)}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{tripOrigin}</p>
                                            </div>

                                            {/* Line */}
                                            <div className="flex-1 flex flex-col items-center justify-center relative px-2">
                                                <div className="text-[10px] font-bold text-slate-400 mb-2">{duration}</div>
                                                <div className="w-full h-0.5 bg-slate-200 relative flex items-center justify-center">
                                                    <div className="absolute left-0 w-2.5 h-2.5 rounded-full border-2 border-blue-500 bg-white"></div>
                                                    <div className="px-1.5 bg-white text-slate-300 z-10">
                                                        <BusIcon className="w-4 h-4" />
                                                    </div>
                                                    <div className="absolute right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-300 bg-white"></div>
                                                </div>
                                            </div>

                                            {/* Destination */}
                                            <div className="text-center w-20">
                                                <p className="text-xl font-black text-slate-800">{formatTime(trip.estimatedArrival)}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{tripDest}</p>
                                            </div>
                                        </div>

                                        {/* Amenities */}
                                        {hasBusInfo && (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg uppercase tracking-wide">
                                                    <BusIcon className="w-3.5 h-3.5 text-blue-500" />
                                                    {busInfo.type || 'PULLMAN'}
                                                </div>

                                                {busInfo.amenities && busInfo.amenities.map(am => (
                                                    <span key={am} className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-help" title={am}>
                                                        <div className="w-6 h-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-200 transition-all shadow-sm">
                                                            {getAmenityIcon(am)}
                                                        </div>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Right CTA Section */}
                                    <div className="lg:w-48 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-100 p-5 flex flex-col items-center justify-center text-center gap-4 shrink-0 relative overflow-hidden">
                                        <div className="w-full relative z-10">
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Precio</p>
                                            <p className="text-3xl font-black text-slate-800">
                                                <span className="text-sm text-slate-400 font-bold mr-1">Bs.</span>{trip.price || 120}
                                            </p>
                                        </div>
                                        {trip.status === 'En Curso' ? (
                                            <button
                                                disabled
                                                className="w-full py-3 rounded-xl bg-slate-200 text-slate-500 font-black text-sm flex items-center justify-center gap-2 cursor-not-allowed border border-slate-300 relative z-10"
                                            >
                                                No Disponible
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => navigate(`/client/book/${trip.id}`)}
                                                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm transition-all shadow-md shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-2 group/btn relative z-10"
                                            >
                                                Comprar Boleto
                                                <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* SECCIÓN NUEVA: Destinos Populares (Bolivia) */}
            <div id="destinos" className="mx-4 md:mx-12 mt-20 mb-10 pt-8 scroll-mt-24">
                <div className="mb-8">
                    <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-blue-600 font-bold text-xs uppercase tracking-widest mb-3">Conoce Tu País</span>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Destinos Populares en Bolivia</h2>
                    <p className="text-slate-500 font-medium mt-2 max-w-2xl">Descubre los rincones más hermosos de nuestro país viajando con total seguridad y confort.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Tarjetas de Destinos */}
                    {[
                        { title: "Salar de Uyuni", desc: "El espejo natural más grande del mundo en Potosí.", img: CITY_IMAGES["Potosí"] },
                        { title: "Valle de la Luna", desc: "Formaciones rocosas místicas al sur de La Paz.", img: CITY_IMAGES["La Paz"] },
                        { title: "Ruta del Vino", desc: "Exquisitos viñedos y paisajes increíbles en Tarija.", img: CITY_IMAGES["Tarija"] },
                        { title: "Samaipata", desc: "Un refugio natural y arqueológico en Santa Cruz.", img: CITY_IMAGES["Santa Cruz"] },
                    ].map((dest, i) => (
                        <div key={i} className="group relative h-64 rounded-3xl overflow-hidden shadow-md cursor-pointer">
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent z-10"></div>
                            <img src={dest.img} alt={dest.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            <div className="absolute inset-x-5 bottom-5 z-20">
                                <h3 className="text-xl font-bold text-white drop-shadow-md">{dest.title}</h3>
                                <p className="text-[13px] text-white/80 mt-1 line-clamp-2">{dest.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SECCIÓN NUEVA: Nuestra Flota */}
            <div id="flota" className="bg-slate-50 border-t border-slate-200 mt-20 pt-20 pb-20 px-4 md:px-12 scroll-mt-24">
                <div className="max-w-6xl mx-auto w-full">
                    <div className="text-center mb-12">
                        <span className="inline-block py-1 px-3 rounded-full bg-emerald-100 text-emerald-600 font-bold text-xs uppercase tracking-widest mb-3">Comodidad Asegurada</span>
                        <h2 className="text-3xl lg:text-4xl font-black text-slate-800 tracking-tight">Viaja en Nuestra Flota de Lujo</h2>
                        <p className="text-slate-500 font-medium mt-4 max-w-2xl mx-auto text-lg">Contamos con las unidades más modernas de Bolivia para que tu viaje sea placentero y seguro.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Bus Cama VIP */}
                        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 hover:-translate-y-2 transition-transform duration-300">
                            <div className="h-48 rounded-2xl overflow-hidden mb-6 relative bg-slate-100 flex items-center justify-center">
                                {/* Sample Bus Interior/Exterior Image */}
                                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Bus_VIP_Asientos.jpg/800px-Bus_VIP_Asientos.jpg" alt="Bus VIP" className="w-full h-full object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=800&auto=format&fit=crop"; }} />
                                <div className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] uppercase font-bold px-2 py-1 rounded-md">180° Inclinación</div>
                            </div>
                            <h3 className="text-xl font-black text-slate-800 mb-2">Bus Leito Cama VIP 180°</h3>
                            <p className="text-sm text-slate-500 mb-6 font-medium">Experimenta el descanso total en butacas individuales de cuero puro reclinables por completo.</p>
                            <div className="flex flex-wrap gap-2">
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"><Tv className="w-3.5 h-3.5" /> Pantallas</span>
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"><Coffee className="w-3.5 h-3.5" /> Cena / Snack</span>
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5" /> WiFi Interno</span>
                            </div>
                        </div>

                        {/* Bus Cama */}
                        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 hover:-translate-y-2 transition-transform duration-300 relative">
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-400 to-amber-500 text-white font-bold text-[10px] uppercase tracking-wider px-4 py-1.5 rounded-full shadow-md z-20 whitespace-nowrap">
                                El más popular
                            </div>
                            <div className="h-48 rounded-2xl overflow-hidden mb-6 relative bg-slate-100 flex items-center justify-center">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Bus_Panoramico.jpg/800px-Bus_Panoramico.jpg" alt="Bus Cama" className="w-full h-full object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1464039397811-476f652a343b?q=80&w=800&auto=format&fit=crop"; }} />
                                <div className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] uppercase font-bold px-2 py-1 rounded-md">160° Inclinación</div>
                            </div>
                            <h3 className="text-xl font-black text-slate-800 mb-2">Bus Cama Panorámico</h3>
                            <p className="text-sm text-slate-500 mb-6 font-medium">Asientos confortables y amplios espacios, ideales para viajes de larga distancia durante la noche.</p>
                            <div className="flex flex-wrap gap-2">
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"><Wind className="w-3.5 h-3.5" /> Climatización AC</span>
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5">Conectores USB</span>
                            </div>
                        </div>

                        {/* Bus Semicama */}
                        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 hover:-translate-y-2 transition-transform duration-300">
                            <div className="h-48 rounded-2xl overflow-hidden mb-6 relative bg-slate-100 flex items-center justify-center">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Interior_de_un_bus.jpg/800px-Interior_de_un_bus.jpg" alt="Bus Semicama" className="w-full h-full object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=800&auto=format&fit=crop"; }} />
                                <div className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] uppercase font-bold px-2 py-1 rounded-md">140° Inclinación</div>
                            </div>
                            <h3 className="text-xl font-black text-slate-800 mb-2">Semicama / Pullman</h3>
                            <p className="text-sm text-slate-500 mb-6 font-medium">Nuestra opción económica e interprovincial, combinando puntualidad, seguridad y excelentes tarifas.</p>
                            <div className="flex flex-wrap gap-2">
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5">Música funcional</span>
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5">Asientos cómodos</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
