import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, MapPin, ShieldCheck, Clock, ArrowRight, UserPlus, LogIn } from 'lucide-react';

export const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-500/30">
            {/* Minimalist Top Nav */}
            <nav className="absolute top-0 w-full z-50 px-6 py-6 lg:px-12 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-900 text-white shadow-lg shadow-blue-500/20">
                        <Bus className="w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-black tracking-tighter text-white drop-shadow-md">
                        Mi <span className="text-blue-400">Flota</span>
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/login')}
                        className="text-white font-bold hover:text-blue-300 transition-colors drop-shadow-md hidden sm:block"
                    >
                        Ingresar
                    </button>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-white/10 hover:bg-white text-white hover:text-blue-900 backdrop-blur-md border border-white/20 font-bold px-5 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2"
                    >
                        Comprar Boletos
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
                {/* Background Image & Overlay */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-slate-900/40"></div>

                <div className="relative z-10 max-w-5xl mx-auto px-6 text-center mt-20">
                    <span className="inline-block py-1.5 px-4 rounded-full bg-blue-500/20 text-blue-300 font-bold text-xs md:text-sm uppercase tracking-widest mb-6 border border-blue-500/30 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
                        La mejor forma de viajar por Bolivia
                    </span>
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tighter leading-tight mb-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                        Conecta tu destino <br /> con <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Mi Flota</span>
                    </h1>
                    <p className="text-lg md:text-2xl text-slate-300 font-medium max-w-3xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                        Viaja con seguridad, confort y puntualidad. Nuestra moderna flota de buses está lista para llevarte a los rincones más hermosos de Bolivia.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
                        <button
                            onClick={() => navigate('/login')}
                            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3 hover:-translate-y-1"
                        >
                            <LogIn className="w-5 h-5" />
                            Iniciar Sesión
                        </button>
                        <button
                            onClick={() => navigate('/login')}
                            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3 hover:-translate-y-1"
                        >
                            <UserPlus className="w-5 h-5" />
                            Crear Cuenta
                        </button>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto relative z-20 -mt-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center text-center group hover:-translate-y-2 transition-transform duration-300">
                        <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="w-8 h-8 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3">Seguridad Garantizada</h3>
                        <p className="text-slate-500 font-medium">Buses con mantenimiento de primer nivel y monitoreo GPS las 24 horas del día durante todo el trayecto.</p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center text-center group hover:-translate-y-2 transition-transform duration-300">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Bus className="w-8 h-8 text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3">Flota VIP 180°</h3>
                        <p className="text-slate-500 font-medium">Experimenta el descanso total con nuestros buses cama de 180 grados, equipados con WiFi y Cena.</p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center text-center group hover:-translate-y-2 transition-transform duration-300">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Clock className="w-8 h-8 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-3">Puntualidad Absoluta</h3>
                        <p className="text-slate-500 font-medium">Respetamos tu tiempo. Nuestras salidas y llegadas están rigurosamente programadas al minuto.</p>
                    </div>
                </div>
            </section>

            {/* Teaser Section */}
            <section className="py-20 px-6 lg:px-12 bg-slate-900 mt-10 text-center flex flex-col items-center justify-center">
                <span className="p-3 rounded-2xl bg-white/10 text-white mb-6 backdrop-blur-sm border border-white/20">
                    <MapPin className="w-8 h-8 text-blue-400" />
                </span>
                <h2 className="text-3xl md:text-5xl font-black text-white mb-6">¿Listo para viajar?</h2>
                <p className="text-xl text-slate-400 max-w-2xl font-medium mb-10">
                    Nuestra plataforma te permite elegir tu asiento en tiempo real, comprar en línea y asegurar tu viaje a La Paz, Cochabamba, Santa Cruz y más destinos.
                </p>
                <button
                    onClick={() => navigate('/login')}
                    className="px-10 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-lg transition-all shadow-lg flex items-center gap-3"
                >
                    Comienza Ahora
                    <ArrowRight className="w-5 h-5" />
                </button>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 py-8 text-center border-t border-slate-800">
                <p className="text-slate-500 font-medium text-sm">© 2026 Mi Flota S.R.L. - Sistema Operativo de Transporte v6.0</p>
            </footer>
        </div>
    );
};
