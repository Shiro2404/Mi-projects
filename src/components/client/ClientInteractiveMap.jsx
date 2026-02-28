import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, MapPin } from 'lucide-react';

// Fix Leaflet Default Icon Issue
delete L.Icon.Default.prototype._getIconUrl;

// Custom Marker HTML (Using a generic divIcon instead of image, for better styling)
const createCustomIcon = () => {
    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div class="relative flex items-center justify-center w-8 h-8 group cursor-pointer">
                <div class="absolute inset-0 bg-blue-500 rounded-full opacity-25 group-hover:opacity-40 animate-ping duration-1000"></div>
                <div class="absolute w-4 h-4 bg-blue-600 border-[2px] border-white rounded-full shadow-md z-10 transition-transform duration-300 group-hover:scale-125"></div>
            </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });
};

const boliviaCities = [
    {
        name: 'La Paz', lat: -16.5000, lng: -68.1193,
        description: 'La ciudad maravilla. Famosa por su teleférico, el místico Valle de la Luna y su impresionante nevado Illimani.',
        image: 'https://images.unsplash.com/photo-1589417478643-fc40875e5264?q=80&w=800&auto=format&fit=crop'
    },
    {
        name: 'Cochabamba', lat: -17.3895, lng: -66.1568,
        description: 'Capital gastronómica de Bolivia. Conocida por su clima primaveral, el imponente Cristo de la Concordia y rica cultura.',
        image: 'https://images.unsplash.com/photo-1627914434254-20d0f7bb0d29?q=80&w=800&auto=format&fit=crop'
    },
    {
        name: 'Santa Cruz', lat: -17.7833, lng: -63.1821,
        description: 'Motor económico del país. Disfruta de un clima tropical, misiones jesuíticas, parques nacionales y vibrante vida nocturna.',
        image: 'https://images.unsplash.com/photo-1695420188052-a6f95fddc8e9?q=80&w=800&auto=format&fit=crop'
    },
    {
        name: 'Oruro', lat: -17.9705, lng: -67.1123,
        description: 'Capital del folklore. Famosa mundialmente por su majestuoso Carnaval, monumentos mineros y el extenso lago Poopó.',
        image: 'https://images.unsplash.com/photo-1615822602738-1ee4e82dfd6a?q=80&w=800&auto=format&fit=crop'
    },
    {
        name: 'Sucre', lat: -19.0333, lng: -65.2627,
        description: 'La encantadora Ciudad Blanca y capital constitucional. Destaca por su invaluable arquitectura colonial y museos históricos.',
        image: 'https://images.unsplash.com/photo-1614742742918-ced23fbdf683?q=80&w=800&auto=format&fit=crop'
    },
    {
        name: 'Potosí', lat: -19.5836, lng: -65.7531,
        description: 'Patrimonio de la humanidad. Resguarda el histórico Cerro Rico, la majestuosa Casa de la Moneda y el Salar de Uyuni al sur.',
        image: 'https://images.unsplash.com/photo-1658330776100-3aa0ab32af2d?q=80&w=800&auto=format&fit=crop'
    },
    {
        name: 'Tarija', lat: -21.5355, lng: -64.7296,
        description: 'La capital del vino y la sonrisa. Ofrece hermosos viñedos de altura, un clima agradable y la famosa ruta del singani.',
        image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?q=80&w=800&auto=format&fit=crop'
    }
];

export const ClientInteractiveMap = ({ onSelectCity }) => {
    return (
        <div className="w-full h-full rounded-3xl overflow-hidden min-h-[450px] relative border border-slate-200/60 shadow-xl bg-slate-50">
            <MapContainer
                center={[-17.3895, -64.5]} // Centers roughly to show most of Bolivia
                zoom={6}
                scrollWheelZoom={false}
                zoomControl={false}
                style={{ height: '100%', width: '100%', zIndex: 10 }}
                className="z-10 font-sans"
            >
                <ZoomControl position="bottomright" />

                {/* CartoDB Voyager TileLayer for a clean, premium, light aesthetic */}
                <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                />

                {boliviaCities.map((city) => (
                    <Marker key={city.name} position={[city.lat, city.lng]} icon={createCustomIcon()}>
                        <Popup className="custom-popup" closeButton={false}>
                            <div className="w-[280px] font-sans flex flex-col overflow-hidden rounded-2xl">
                                {/* Header Image */}
                                <div className="h-32 w-full relative">
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent z-10"></div>
                                    <img src={city.image} alt={city.name} className="w-full h-full object-cover" />
                                    <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-white" />
                                        <h4 className="font-extrabold text-white text-[16px] drop-shadow-md">{city.name}</h4>
                                    </div>
                                </div>

                                {/* Content Area */}
                                <div className="p-4 bg-white flex flex-col gap-3">
                                    <p className="text-[12px] text-slate-600 leading-relaxed font-medium">
                                        {city.description}
                                    </p>

                                    <div className="w-full h-px bg-slate-100 mt-1"></div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onSelectCity(city.name, 'origin');
                                        }}
                                        className="mt-1 bg-blue-600 flex items-center justify-center gap-2 text-white text-[12px] uppercase tracking-wider px-4 py-3 rounded-xl font-bold hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 w-full"
                                    >
                                        Ver Viajes Disponibles
                                    </button>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Premium Floating Status Card */}
            <div className="absolute top-5 left-5 z-[400] bg-white/95 backdrop-blur-xl px-4 py-3.5 rounded-2xl border border-white max-w-sm shadow-[0_8px_30px_rgb(0,0,0,0.08)] pointer-events-none flex gap-4 items-center ring-1 ring-slate-100">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white shadow-inner flex-shrink-0">
                    <Navigation className="w-5 h-5 fill-white/20" />
                </div>
                <div className="flex flex-col">
                    <h3 className="text-[15px] font-extrabold text-slate-800 tracking-tight leading-tight">Rutas Inmediatas</h3>
                    <p className="text-[12px] text-slate-500 font-medium leading-snug mt-1">Selecciona una ciudad para ver pasajes y horarios al instante.</p>
                </div>
            </div>

            <style>{`
                /* Custom Leaflet overrides */
                .leaflet-popup-content-wrapper {
                    border-radius: 16px !important;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    padding: 0 !important;
                }
                .leaflet-popup-content {
                    margin: 0 !important;
                    width: auto !important;
                }
                .leaflet-popup-tip-container {
                    margin-top: -1px;
                }
                .leaflet-container {
                    font-family: inherit;
                }
            `}</style>
        </div>
    );
};
