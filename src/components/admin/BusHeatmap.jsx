import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet Default Icon Issue
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Bus Icon
const busIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const ghostBusIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Component to recenter map when bounds change
function ChangeView({ center, zoom }) {
    const map = useMap();
    map.setView(center, zoom);
    return null;
}

export const BusHeatmap = ({ buses = [] }) => {
    // Default center (can be adjusted)
    const defaultCenter = [-16.5000, -68.1193]; // La Paz, Bolivia as default center

    return (
        <div className="w-full h-full rounded-2xl overflow-hidden min-h-[400px]">
            <MapContainer
                center={defaultCenter}
                zoom={12}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {buses.map((bus) => (
                    bus.lat && bus.lng ? (
                        <Marker key={bus.id} position={[bus.lat, bus.lng]} icon={bus.status === 'activo' ? busIcon : ghostBusIcon}>
                            <Popup className="custom-popup">
                                <div className="font-sans p-1">
                                    <p className="font-black text-xl m-0 text-gray-900 tracking-tight">{bus.unit}</p>
                                    <p className="m-0 text-sm text-gray-500 font-medium mt-1">Op: {bus.driverName}</p>
                                    <div className={`mt-2 inline-block px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${bus.status === 'activo' ? 'bg-[#0AFFB7]/20 text-emerald-700 border border-[#0AFFB7]/30' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                                        {bus.status === 'activo' ? 'EN RUTA' : 'INACTIVO'}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    ) : null
                ))}
            </MapContainer>
        </div>
    );
};
