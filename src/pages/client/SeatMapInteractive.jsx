import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDatabase } from '../../context/DatabaseContext';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, CheckCircle, ArrowLeft, ArrowRight, Loader2, Bus as BusIcon, Wifi, Wind, Tv, Coffee, UserCircle, CreditCard, QrCode, Banknote, X } from 'lucide-react';

const TOTAL_SEATS = 40;

export const SeatMapInteractive = () => {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const { trips, fleet, lockSeat, purchaseSeat, createNotification } = useDatabase();
    const { userName, userId } = useAuth();

    const [selectedSeat, setSelectedSeat] = useState(null);
    const [isPurchasing, setIsPurchasing] = useState(false);

    // Passenger Details
    const [passengerName, setPassengerName] = useState(userName || '');
    const [passengerCI, setPassengerCI] = useState('');

    // Payment Logic
    const [paymentMethod, setPaymentMethod] = useState('efectivo'); // 'efectivo' or 'qr'
    const [showQRModal, setShowQRModal] = useState(false);

    const trip = trips?.[tripId];
    const seats = trip?.seats || {};
    const busInfo = trip ? fleet?.[trip.busId] : null;

    if (!trip) {
        return <div className="p-8 text-center text-red-600 font-bold bg-white rounded-lg shadow-sm m-4">El viaje seleccionado no está disponible o ya finalizó.</div>;
    }

    const handleSeatClick = async (seatNum) => {
        const seatId = `s${seatNum}`;
        const seatStatus = seats[seatId]?.status || 'disponible';
        const lockedBy = seats[seatId]?.lockedBy;

        if (seatStatus === 'disponible') {
            await lockSeat(tripId, seatId, userName);
            setSelectedSeat(seatId);
        } else if (seatStatus === 'bloqueado_temporal' && lockedBy === userName) {
            setSelectedSeat(null);
        } else {
            alert("Este asiento ya no está disponible.");
        }
    };

    const handleCheckoutPress = (e) => {
        e.preventDefault();
        if (!selectedSeat || !passengerName || !passengerCI) return;

        if (paymentMethod === 'qr') {
            setShowQRModal(true);
        } else {
            processFinalPurchase();
        }
    };

    const processFinalPurchase = async () => {
        setIsPurchasing(true);
        setTimeout(async () => {
            await purchaseSeat(tripId, selectedSeat, { name: passengerName, ci: passengerCI, payment: paymentMethod }, userId);
            await createNotification(userId, '¡Reserva Confirmada!', `Has asegurado el asiento ${selectedSeat.replace('s', '')} para el viaje ${trip.route} (Pago: ${paymentMethod}).`, 'success');
            setIsPurchasing(false);
            if (showQRModal) setShowQRModal(false);
            alert(`¡Reserva confirmada! Asiento ${selectedSeat.replace('s', '')} asegurado para ${passengerName}.`);
            navigate('/client/reservations');
        }, 1500);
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

    return (
        <div className="max-w-6xl mx-auto w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 pt-6">

            <button
                onClick={() => navigate('/client')}
                className="flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 transition-colors group w-fit mb-2"
            >
                <div className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-200 group-hover:bg-blue-50 transition-colors">
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </div>
                Volver a Resultados
            </button>

            {/* Header info about the Bus */}
            {busInfo && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                            {trip.route}
                        </h2>
                        <p className="text-slate-500 font-semibold mt-1">
                            Salida: {new Date(trip.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5 text-sm font-black text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg uppercase tracking-wide border border-blue-100">
                            <BusIcon className="w-5 h-5 text-blue-600" />
                            {busInfo.type || 'PULLMAN'}
                        </div>
                        {busInfo.amenities && busInfo.amenities.map(am => (
                            <span key={am} className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200" title={am}>
                                {getAmenityIcon(am)} <span className="hidden sm:inline">{am}</span>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                {/* Seat Map Area */}
                <div className="flex-[2] bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 flex flex-col items-center">

                    <div className="w-full flex justify-between items-center mb-6">
                        <h3 className="text-lg font-black text-slate-800">Selección de Asientos</h3>
                        {/* Legend */}
                        <div className="flex gap-4 text-xs font-bold text-slate-500">
                            <div className="flex items-center gap-1.5"><div className="w-4 h-4 bg-white border border-slate-300 rounded-md"></div> Libre</div>
                            <div className="flex items-center gap-1.5"><div className="w-4 h-4 bg-blue-600 rounded-md"></div> Tu Selección</div>
                            <div className="flex items-center gap-1.5"><div className="w-4 h-4 bg-slate-200 border border-slate-300 rounded-md flex items-center justify-center"><User className="w-3 h-3 text-slate-400" /></div> Ocupado</div>
                        </div>
                    </div>

                    <div className="w-full max-w-sm relative z-10 bg-slate-50 p-6 rounded-3xl border border-slate-200 shadow-inner">
                        {/* Bus Driver Area UI */}
                        <div className="w-full h-16 bg-white rounded-2xl border border-slate-300 mb-8 flex justify-between items-center p-4">
                            <div className="text-slate-400 font-bold text-xs uppercase tracking-widest pl-2">Puerta</div>
                            <div className="w-12 h-12 rounded-full border-2 border-slate-300 bg-slate-50 flex items-center justify-center">
                                <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
                                    <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                                </span>
                            </div>
                        </div>

                        {/* Seats Grid */}
                        <div className="grid grid-cols-4 gap-3 md:gap-4 px-2 w-full">
                            {Array.from({ length: TOTAL_SEATS }).map((_, i) => {
                                const seatNum = i + 1;
                                const seatId = `s${seatNum}`;
                                const seatData = seats[seatId];
                                const status = seatData?.status || 'disponible';
                                const isMyLock = status === 'bloqueado_temporal' && seatData?.lockedBy === userName;

                                const isAisleSide = (i % 4) === 1;

                                return (
                                    <React.Fragment key={seatId}>
                                        <button
                                            disabled={status === 'ocupado' || (status === 'bloqueado_temporal' && !isMyLock)}
                                            onClick={() => handleSeatClick(seatNum)}
                                            className={`
                                                relative w-full aspect-square rounded-xl border-2 transition-all duration-200 
                                                flex items-center justify-center font-bold text-base md:text-lg
                                                ${status === 'disponible' ? 'bg-white border-slate-300 text-slate-600 hover:border-blue-500 hover:text-blue-600 hover:shadow-sm hover:-translate-y-0.5' : ''}
                                                ${status === 'ocupado' ? 'bg-slate-200 border-slate-300 text-slate-400 opacity-80 cursor-not-allowed' : ''}
                                                ${isMyLock ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/30 scale-105 z-10' : ''}
                                                ${status === 'bloqueado_temporal' && !isMyLock ? 'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed' : ''}
                                            `}
                                        >
                                            {status === 'disponible' && <span>{seatNum}</span>}
                                            {status === 'ocupado' && <User className="w-5 h-5 opacity-50" />}
                                            {isMyLock && <span className="drop-shadow-sm font-black text-xl animate-in zoom-in duration-200">{seatNum}</span>}
                                            {status === 'bloqueado_temporal' && !isMyLock && <Lock className="w-4 h-4 text-slate-400" />}
                                        </button>

                                        {/* Aisle Spacer */}
                                        {isAisleSide && <div className="w-6 md:w-8 flex items-center justify-center text-slate-300 font-bold text-[10px] md:text-xs"></div>}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Checkout & Passenger Form Area */}
                <div className="flex-1 space-y-6">
                    <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 sticky top-24">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-xl">
                                <CheckCircle className="w-6 h-6 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">
                                Datos del Pasajero
                            </h3>
                        </div>

                        <form onSubmit={handleCheckout} className="space-y-6">
                            {/* Form Fields */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nombre Completo</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <UserCircle className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={passengerName}
                                            onChange={(e) => setPassengerName(e.target.value)}
                                            placeholder="Ej. Juan Pérez"
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Documento de Identidad (CI)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <CreditCard className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={passengerCI}
                                            onChange={(e) => setPassengerCI(e.target.value)}
                                            placeholder="Ej. 1234567 L.P."
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method Selection */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Método de Pago</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('efectivo')}
                                        className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'efectivo' ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold shadow-sm' : 'border-slate-200 bg-white text-slate-500 font-medium hover:bg-slate-50'}`}
                                    >
                                        <Banknote className={`w-6 h-6 ${paymentMethod === 'efectivo' ? 'text-blue-600' : 'text-slate-400'}`} />
                                        <span className="text-sm">Efectivo / Boletería</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('qr')}
                                        className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'qr' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold shadow-sm' : 'border-slate-200 bg-white text-slate-500 font-medium hover:bg-emerald-50'}`}
                                    >
                                        <QrCode className={`w-6 h-6 ${paymentMethod === 'qr' ? 'text-emerald-500' : 'text-slate-400'}`} />
                                        <span className="text-sm">Pago Simple QR</span>
                                    </button>
                                </div>
                            </div>

                            <div className="pt-2">
                                <div className="space-y-3 mb-6 bg-slate-50 p-5 rounded-xl border border-slate-100">
                                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                                        <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Asiento</span>
                                        <span className={`font-black text-lg ${selectedSeat ? 'text-blue-600' : 'text-slate-400'}`}>
                                            {selectedSeat ? `#${selectedSeat.replace('s', '')}` : 'No seleccionado'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center pt-1">
                                        <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">Total a Pagar</span>
                                        <span className="font-black text-3xl text-slate-800">
                                            <span className="text-lg text-slate-400 mr-1">Bs.</span>{trip.price || 120}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCheckoutPress}
                                    disabled={!selectedSeat || isPurchasing || !passengerName || !passengerCI}
                                    className={`w-full py-4 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2
                                        ${(selectedSeat && passengerName && passengerCI)
                                            ? (paymentMethod === 'qr' ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 active:scale-95' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 active:scale-95')
                                            : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                        }
                                    `}
                                >
                                    {isPurchasing ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                        <>
                                            {paymentMethod === 'qr' ? <QrCode className="w-5 h-5" /> : null}
                                            <span>{paymentMethod === 'qr' ? 'PAGAR CON QR Y RESERVAR' : 'RESERVAR ASIENTO'}</span>
                                            {paymentMethod !== 'qr' && <ArrowRight className="w-5 h-5" />}
                                        </>
                                    )}
                                </button>

                                {selectedSeat && (
                                    <p className="text-center text-xs text-slate-500 mt-4 font-bold animate-pulse">
                                        <Lock className="w-3 h-3 inline mr-1 mb-0.5" /> Asiento reservado temporalmente: 05:00
                                    </p>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            {/* QR Payment Modal */}
            {showQRModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="bg-emerald-500 p-5 flex justify-between items-center text-white">
                            <div className="flex items-center gap-2 font-bold">
                                <QrCode className="w-5 h-5" />
                                Pago Simple QR
                            </div>
                            <button onClick={() => setShowQRModal(false)} className="p-1 hover:bg-emerald-600 rounded-full transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 flex flex-col items-center text-center">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight mb-2">Escanea para Pagar</h3>
                            <p className="text-slate-500 text-sm mb-6">Monto exacto transaccional</p>

                            <div className="bg-white p-3 rounded-2xl border-4 border-slate-100 shadow-sm mb-6">
                                {/* Dummy QR API Image for Prototype */}
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=MiFlota-Pago-Bs${trip.price || 120}-Viaje-${tripId}`}
                                    alt="QR de Pago"
                                    className="w-48 h-48 object-contain"
                                />
                            </div>

                            <div className="bg-emerald-50 w-full p-4 rounded-xl border border-emerald-100 mb-6">
                                <p className="text-emerald-800 font-black text-3xl">Bs. {trip.price || 120}</p>
                                <p className="text-emerald-600 text-xs font-bold uppercase tracking-wider mt-1">A nombre de Flota Reyna SRL</p>
                            </div>

                            <button
                                onClick={processFinalPurchase}
                                disabled={isPurchasing}
                                className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isPurchasing ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Ya realicé el pago
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

