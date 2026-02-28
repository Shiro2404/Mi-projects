import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { ref, onValue, set, update, push, remove, get } from 'firebase/database';

const DatabaseContext = createContext();

export const useDatabase = () => useContext(DatabaseContext);

export const DatabaseProvider = ({ children }) => {
    const [trips, setTrips] = useState({});
    const [fleet, setFleet] = useState({});
    const [alerts, setAlerts] = useState({});
    const [notifications, setNotifications] = useState({});
    useEffect(() => {
        // Run a one-time check to see if DB is completely empty. If so, auto-seed.
        const checkAndSeed = async () => {
            const rootRef = ref(db, '/');
            const snapshot = await get(rootRef);
            if (!snapshot.exists() || snapshot.child('db_version').val() !== 'v10') {
                console.log("Database looks empty or outdated. Auto-seeding initial data...");
                await seedData();
            }
        };
        checkAndSeed();

        // Listen to Trips
        const tripsRef = ref(db, 'trips');
        const unsubscribeTrips = onValue(tripsRef, (snapshot) => {
            setTrips(snapshot.val() || {});
        });

        // Listen to Fleet
        const fleetRef = ref(db, 'fleet');
        const unsubscribeFleet = onValue(fleetRef, (snapshot) => {
            setFleet(snapshot.val() || {});
        });

        // Listen to Alerts
        const alertsRef = ref(db, 'alerts');
        const unsubscribeAlerts = onValue(alertsRef, (snapshot) => {
            setAlerts(snapshot.val() || {});
        });

        // Listen to Notifications
        const notificationsRef = ref(db, 'notifications');
        const unsubscribeNotifications = onValue(notificationsRef, (snapshot) => {
            setNotifications(snapshot.val() || {});
        });

        return () => {
            unsubscribeTrips();
            unsubscribeFleet();
            unsubscribeAlerts();
            unsubscribeNotifications();
        };
    }, []);

    // API Methods
    const addTrip = async (tripData) => {
        const newTripRef = push(ref(db, 'trips'));
        await set(newTripRef, tripData);
        return newTripRef.key;
    };

    const updateTrip = async (tripId, updates) => {
        const tripRef = ref(db, `trips/${tripId}`);
        await update(tripRef, updates);
    };

    const deleteTrip = async (tripId) => {
        const tripRef = ref(db, `trips/${tripId}`);
        await remove(tripRef);
    };

    const addBus = async (busData) => {
        const newBusRef = push(ref(db, 'fleet'));
        await set(newBusRef, busData);
    };

    const createAlert = async (alertData) => {
        const newAlertRef = push(ref(db, 'alerts'));
        await set(newAlertRef, { ...alertData, timestamp: Date.now() });
    };

    const createNotification = async (userId, title, message, type = 'info') => {
        if (!userId) return;
        const newNotifRef = push(ref(db, 'notifications'));
        await set(newNotifRef, {
            userId,
            title,
            message,
            type,
            read: false,
            timestamp: Date.now()
        });
    };

    const lockSeat = async (tripId, seatId, userId) => {
        // Basic optimistic locking for seats
        const seatRef = ref(db, `trips/${tripId}/seats/${seatId}`);
        await update(seatRef, {
            status: 'bloqueado_temporal',
            lockedBy: userId,
            lockedAt: Date.now()
        });
    };

    const unlockSeat = async (tripId, seatId) => {
        const seatRef = ref(db, `trips/${tripId}/seats/${seatId}`);
        await update(seatRef, {
            status: 'disponible',
            lockedBy: null,
            lockedAt: null
        });
    };

    const purchaseSeat = async (tripId, seatId, passengerInfo, userId = null) => {
        const seatRef = ref(db, `trips/${tripId}/seats/${seatId}`);
        await update(seatRef, {
            status: 'ocupado',
            passenger: passengerInfo,
            userId: userId
        });
    };

    async function seedData() {
        // Clear existing data for a clean demo state (optional, but good for "Generar Demo")
        await set(ref(db, 'fleet'), null);
        await set(ref(db, 'trips'), null);
        await set(ref(db, 'alerts'), null);
        await set(ref(db, 'notifications'), null);
        await set(ref(db, 'users'), null);
        await set(ref(db, 'db_version'), 'v10');

        // Seed Users
        const usersRef = ref(db, 'users');
        await update(usersRef, {
            'u_admin_default': { name: 'Admin Principal', username: 'admin', password: '123', role: 'admin' },
            'u_driver_default': { name: 'Adri (Demo)', username: 'chofer', password: '123', role: 'employee' },
            'u_client_default': { name: 'Pasajero (Demo)', username: 'cliente', password: '123', role: 'client' }
        });

        // Create 9 buses with professional corporate fleet IDs
        const bus1 = push(ref(db, 'fleet'));
        await set(bus1, { unit: 'VOLVO-B11R', driverName: 'Carlos M.', status: 'activo', type: 'Bus Cama', amenities: ['WiFi', 'AC', 'TV'], lat: -16.4897, lng: -68.1193 }); // La Paz

        const bus2 = push(ref(db, 'fleet'));
        await set(bus2, { unit: 'SCANIA-K440', driverName: 'Roberto A.', status: 'inactivo', type: 'Semicama', amenities: ['AC', 'Baño'], lat: -17.3895, lng: -66.1568 }); // Cochabamba

        const bus3 = push(ref(db, 'fleet'));
        await set(bus3, { unit: 'MERCEDES-O500', driverName: 'Luis F.', status: 'activo', type: 'Bus Cama VIP', amenities: ['WiFi', 'AC', 'TV', 'Cena'], lat: -17.9705, lng: -67.1123 }); // Oruro

        const bus4 = push(ref(db, 'fleet'));
        await set(bus4, { unit: 'VOLVO-B430', driverName: 'Mario G.', status: 'inactivo', type: 'Ejecutivo', amenities: ['WiFi', 'AC'], lat: -17.7833, lng: -63.1821 }); // Santa Cruz

        const bus5 = push(ref(db, 'fleet'));
        await set(bus5, { unit: 'SCANIA-K360', driverName: 'Jorge S.', status: 'inactivo', type: 'Semicama', amenities: ['AC'], lat: -16.5, lng: -68.15 });

        const bus6 = push(ref(db, 'fleet'));
        await set(bus6, { unit: 'VOLVO-B11R-II', driverName: 'Eduardo R.', status: 'activo', type: 'Bus Cama', amenities: ['WiFi', 'AC', 'TV'], lat: -19.0333, lng: -65.2627 }); // Sucre

        const bus7 = push(ref(db, 'fleet'));
        await set(bus7, { unit: 'MERCEDES-RSD', driverName: 'Raul P.', status: 'activo', type: 'Ejecutivo', amenities: ['AC'], lat: -16.4950, lng: -68.1250 });

        const bus8 = push(ref(db, 'fleet'));
        await set(bus8, { unit: 'SCANIA-K400', driverName: 'Adrian Q.', status: 'activo', type: 'Bus Cama VIP', amenities: ['WiFi', 'AC', 'TV', 'Cena'], lat: -17.4, lng: -66.16 });

        const bus9 = push(ref(db, 'fleet'));
        await set(bus9, { unit: 'VOLVO-B380', driverName: 'Pedro C.', status: 'inactivo', type: 'Semicama', amenities: ['AC', 'Baño'], lat: -17.8, lng: -63.2 });

        // Helper to generate some occupied seats
        const generateSeats = (occupancyRate) => {
            const seats = {};
            for (let i = 1; i <= 40; i++) {
                if (Math.random() < occupancyRate) {
                    seats[`s${i}`] = { status: 'ocupado', passenger: { name: `Pasajero ${i}` }, userId: 'demo_user_id' };
                }
            }
            return seats;
        };

        // Create Trips (Logical, fixed routes for testing and usage)

        // --- ROUTE: TRONCAL (La Paz - Cbba - Santa Cruz) ---
        const trip1 = push(ref(db, 'trips'));
        await set(trip1, {
            busId: bus1.key, // La Paz Bus
            route: 'La Paz - Cochabamba',
            status: 'Programado',
            startTime: Date.now() + (2 * 3600000), // In 2 hours
            estimatedArrival: Date.now() + (9 * 3600000), // 7 hour trip
            price: 120,
            seats: generateSeats(0.6) // 60% full
        });

        const trip2 = push(ref(db, 'trips'));
        await set(trip2, {
            busId: bus2.key, // Cbba Bus
            route: 'Cochabamba - Santa Cruz',
            status: 'En Curso',
            startTime: Date.now() - (3 * 3600000), // Started 3 hours ago
            estimatedArrival: Date.now() + (7 * 3600000), // Arrives in 7 hours (10h total)
            price: 160,
            seats: generateSeats(0.8) // 80% full
        });

        const trip3 = push(ref(db, 'trips'));
        await set(trip3, {
            busId: bus4.key, // SCZ Bus (Ejecutivo)
            route: 'Santa Cruz - La Paz',
            status: 'Programado',
            startTime: Date.now() + (12 * 3600000), // Tonight
            estimatedArrival: Date.now() + (29 * 3600000), // 17 hour trip approx
            price: 220,
            seats: generateSeats(0.2) // 20% full
        });

        // --- ROUTE: SUR (Sucre, Potosi, Tarija) ---
        const trip4 = push(ref(db, 'trips'));
        await set(trip4, {
            busId: bus6.key, // Sucre Bus
            route: 'Sucre - Potosí',
            status: 'En Curso',
            startTime: Date.now() - 1800000, // Started 30 mins ago
            estimatedArrival: Date.now() + (2.5 * 3600000), // 3 hour trip
            price: 50,
            seats: generateSeats(0.4)
        });

        const trip5 = push(ref(db, 'trips'));
        await set(trip5, {
            busId: bus8.key, // VIP Bus
            route: 'Tarija - Cochabamba',
            status: 'Programado',
            startTime: Date.now() + (24 * 3600000), // Tomorrow
            estimatedArrival: Date.now() + (36 * 3600000), // 12 hour trip
            price: 250,
            seats: generateSeats(0.1)
        });

        // --- ROUTE: OCCIDENTE (Oruro) ---
        const trip6 = push(ref(db, 'trips'));
        await set(trip6, {
            busId: bus3.key, // Oruro Bus
            route: 'Oruro - La Paz',
            status: 'Programado',
            startTime: Date.now() + 3600000, // In 1 hour
            estimatedArrival: Date.now() + (4 * 3600000), // 3 hour trip
            price: 60,
            seats: generateSeats(0.9) // Almost full
        });

        const trip7 = push(ref(db, 'trips'));
        await set(trip7, {
            busId: bus7.key,
            route: 'La Paz - Oruro',
            status: 'Finalizado',
            startTime: Date.now() - (6 * 3600000),
            estimatedArrival: Date.now() - (3 * 3600000),
            price: 60,
            seats: generateSeats(1.0) // Was full
        });

        // Add some realistic alerts
        const alert1 = push(ref(db, 'alerts'));
        await set(alert1, {
            tripId: trip2.key,
            busId: bus2.key,
            type: 'Tráfico',
            message: 'Tráfico intenso zona del Sillar. Precaución.',
            timestamp: Date.now() - 900000
        });

        const alert2 = push(ref(db, 'alerts'));
        await set(alert2, {
            tripId: trip4.key,
            busId: bus6.key,
            type: 'Clima',
            message: 'Neblina en la cumbre. Reduciendo velocidad por seguridad.',
            timestamp: Date.now() - 1800000
        });

        alert("¡Base de datos inicializada con rutas fijas y funcionales de Bolivia!");
    };

    return (
        <DatabaseContext.Provider value={{
            trips, fleet, alerts, notifications,
            addTrip, updateTrip, deleteTrip,
            addBus, createAlert, createNotification,
            lockSeat, unlockSeat, purchaseSeat,
            seedData
        }}>
            {children}
        </DatabaseContext.Provider>
    );
};
