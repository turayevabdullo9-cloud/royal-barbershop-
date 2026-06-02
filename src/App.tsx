import React, { useState, useEffect } from 'react';
import { Barber, Booking, ServiceItem } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ServicesSection from './components/ServicesSection';
import AboutContact from './components/AboutContact';
import BookingWizard from './components/BookingWizard';
import AdminPanel from './components/AdminPanel';
import { SERVICES, TESTIMONIALS } from './data';
import { 
  Scissors, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldAlert, 
  ThumbsUp, 
  Star, 
  ChevronRight, 
  FileCheck,
  CheckCircle,
  HelpCircle,
  ChevronLeft,
  X,
  Lock,
  CalendarDays,
  Menu,
  Award
} from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>(() => {
    const saved = localStorage.getItem('current_page');
    return saved || 'home';
  });
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  
  // Wizard state triggers
  const [showBookingWizard, setShowBookingWizard] = useState<boolean>(false);
  const [wizardPreselectedService, setWizardPreselectedService] = useState<string | null>(null);
  
  // Dynamic selected barber details modal
  const [inspectedBarber, setInspectedBarber] = useState<Barber | null>(null);

  // Success summary screen state
  const [successBooking, setSuccessBooking] = useState<Booking | null>(null);

  // Admin auth state
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(
    localStorage.getItem('admin_authenticated_token') === 'true'
  );
  const [loginError, setLoginError] = useState<string | null>(null);

  // Custom Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');

  // Theme control state: dark or light mode
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Sync page changes with localStorage to survive reload
  useEffect(() => {
    localStorage.setItem('current_page', currentPage);
  }, [currentPage]);

  // Auth guard: if not authenticated, kick out of admin panel
  useEffect(() => {
    const isAuthedInStorage = localStorage.getItem('admin_authenticated_token') === 'true';
    if (!isAdminAuthenticated && !isAuthedInStorage && currentPage === 'admin-dashboard') {
      setCurrentPage('home');
    }
  }, [isAdminAuthenticated, currentPage]);

  // Trigger custom themed notify toast
  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMsg(null);
    }, 4000);
  };

  // Fetch barbers, bookings and services data on startup
  useEffect(() => {
    fetchBarbers();
    fetchBookings();
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services');
      if (response.ok) {
        const data = await response.json();
        setServices(data || []);
      }
    } catch (e) {
      console.error('Error fetching services', e);
    }
  };

  const fetchBarbers = async () => {
    try {
      const response = await fetch('/api/barbers');
      if (response.ok) {
        const data = await response.json();
        setBarbers(data);
      }
    } catch (e) {
      console.error('Error fetching barbers', e);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await fetch('/api/bookings');
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      }
    } catch (e) {
      console.error('Error fetching bookings', e);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
      });

      const res = await response.json();

      if (response.ok && res.success) {
        setIsAdminAuthenticated(true);
        localStorage.setItem('admin_authenticated_token', 'true');
        setCurrentPage('admin-dashboard');
        setAdminPassword('');
        showToast('Xush kelibsiz, Master Administrator!', 'success');
        fetchBookings();
      } else {
        setLoginError('Xato parol kiritilgan. Iltimos, qayta urunib ko‘ring.');
        showToast('Xato parol kiritildi!', 'error');
      }
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setLoginError(`Serverga tayanib modul bo’sh bormoqda. (Xatolik: ${errMsg})`);
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem('admin_authenticated_token');
    setCurrentPage('home');
    showToast('Tizimdan muvaffaqiyatli chiqildi.', 'info');
  };

  // Quick helper to initiate booking with a preloaded service item
  const startBookingWithService = (serviceId: string) => {
    setWizardPreselectedService(serviceId);
    setShowBookingWizard(true);
  };

  // Quick helper to book straight with a specific barber
  const startBookingWithBarber = (barberId: string) => {
    setWizardPreselectedService(null);
    setShowBookingWizard(true);
    // Directly pre-set selected state if needed
  };

  const handleBookingSuccess = (newBooking: Booking) => {
    setShowBookingWizard(false);
    setSuccessBooking(newBooking);
    fetchBookings(); // Reload list to update occupied slots
    showToast('Sizning joyingiz band qilindi! Tasdiq kuting.', 'success');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#030303] text-slate-100 selection:bg-gold-400 selection:text-black font-sans antialiased">
      
      {/* Toast popup */}
      {toastMsg && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl border shadow-xl flex items-center space-x-3 transition-all duration-300 transform translate-y-0 scale-100 ${
          toastType === 'success' ? 'bg-[#0a1e0f] border-green-500/20 text-green-300' :
          toastType === 'error' ? 'bg-[#290c0c] border-red-500/20 text-red-300' :
          'bg-slate-950 border-gold-400/20 text-slate-200'
        }`}>
          <div className="p-1 rounded-full bg-slate-950">
            {toastType === 'success' ? <CheckCircle className="h-5 w-5 text-green-400" /> : <ShieldAlert className="h-5 w-5 text-red-400" />}
          </div>
          <span className="text-xs sm:text-sm font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Persistent Animated Floating Booking Trigger */}
      {!currentPage.startsWith('admin') && (
        <button
          onClick={() => {
            setWizardPreselectedService(null);
            setShowBookingWizard(true);
          }}
          className="fixed bottom-6 left-6 z-40 p-4 bg-gold-400 hover:bg-gold-300 hover:scale-105 active:scale-95 text-black rounded-full shadow-2xl shadow-gold-400/30 font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer border border-gold-400/10 group"
          title="Tezkor navbat band qilish"
          id="btn-floating-appointment"
        >
          <CalendarDays className="h-5 w-5 animate-pulse" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-serif tracking-wider uppercase inline-block whitespace-nowrap">
            Band Qilish
          </span>
        </button>
      )}

      {/* Top navbar */}
      <Navbar 
        currentPage={currentPage}
        onNavigate={(page) => {
          if (page === 'admin-login' && isAdminAuthenticated) {
            setCurrentPage('admin-dashboard');
          } else {
            setCurrentPage(page);
          }
        }}
        onOpenBooking={() => startBookingWithService('')}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container Views switcher */}
      <main className="flex-grow">
        
        {currentPage === 'home' && (
          <div>
            <Hero theme={theme} 
              onOpenBooking={() => startBookingWithService('')} 
              onNavigate={(page) => setCurrentPage(page)}
            />

            <ServicesSection onSelectServiceAndBook={startBookingWithService} services={services} />

            {/* === CUSTOM DECORATIVE BARBER TEAM SECTION === */}
            <section id="barbers" className="py-24 bg-black relative border-b border-gold-400/5">
              <div className="absolute top-1/2 left-0 w-80 h-80 bg-gold-400/5 rounded-full filter blur-[100px] pointer-events-none" />
              
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Section Header */}
                <div className="text-center mb-16">
                  <span className="block text-xs font-mono font-bold text-gold-400 tracking-[0.2em] uppercase mb-3">ROYAL USTALAR</span>
                  <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-4">SARTAROSHLAR JAMOHASI</h2>
                  <div className="w-16 h-1 bg-gold-400 mx-auto rounded-full" />
                  <p className="max-w-2xl mx-auto text-slate-400 text-sm sm:text-base font-light font-sans mt-3">
                    Har bir sartarosh o‘z sohasining haqiqiy san’atkori. Tajriba, qat’iy sterillik darsligi va nozik did uchrashadigan makon.
                  </p>
                </div>

                {/* Team Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {barbers.map((barber) => (
                    <div 
                      key={barber.id} 
                      className="glass-card rounded-2xl overflow-hidden group cursor-pointer border border-gold-400/15"
                    >
                      <div className="relative h-64 overflow-hidden bg-slate-900 border-b border-slate-900">
                        <img 
                          src={barber.image || 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80'} 
                          alt={barber.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 bg-slate-950"
                          referrerPolicy="no-referrer"
                        />
                        {barber.isMainBarber && (
                          <div className="absolute top-4 right-4 bg-gold-400 text-black px-3 py-1 text-[9px] font-mono font-bold uppercase rounded-md shadow-lg border border-gold-400/10">
                            Master Owner
                          </div>
                        )}
                        {!barber.isActive && (
                          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center">
                            <span className="text-xs font-mono tracking-widest text-red-400 font-bold uppercase border border-red-400/20 px-4 py-2 rounded-lg bg-black/85">
                              Ta’tilda
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-6 text-left">
                        <h3 className="text-lg font-serif font-bold text-white group-hover:text-gold-300 transition-colors">
                          {barber.name}
                        </h3>
                        <span className="text-gold-400 font-mono text-xs block mt-1">
                          {barber.experience}
                        </span>

                        <div className="flex flex-wrap gap-1.5 mt-4">
                          {barber.specialties.slice(0, 3).map((spec, i) => (
                            <span 
                              key={i} 
                              className="text-[9px] px-2 py-0.5 bg-slate-950/80 text-slate-400 border border-slate-900 rounded font-mono"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>

                        {/* Action pathways */}
                        <div className="mt-6 pt-5 border-t border-slate-900 flex justify-between items-center text-xs">
                          <button
                            onClick={() => setInspectedBarber(barber)}
                            className="text-slate-400 hover:text-white font-medium transition-colors"
                          >
                            Batafsil ma‘lumot
                          </button>

                          {barber.isActive && (
                            <button
                              onClick={() => {
                                setWizardPreselectedService(null);
                                setShowBookingWizard(true);
                              }}
                              className="px-3.5 py-1.5 bg-gold-400/10 hover:bg-gold-400 text-gold-400 hover:text-black border border-gold-400/30 rounded duration-300 font-serif font-bold text-[10px]"
                            >
                              Joy Band Qilish
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </section>

            <AboutContact />

            {/* === TESTIMONIALS REVIEWS SECTION === */}
            <section className="py-24 bg-[#050505] relative border-b border-gold-400/5">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="text-center mb-16">
                  <span className="block text-xs font-mono font-bold text-gold-400 tracking-[0.15em] uppercase mb-3">MIJOZLAR FIKRI</span>
                  <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-4">HAQIQIY BAHOLAR</h2>
                  <div className="w-16 h-1 bg-gold-400 mx-auto rounded-full" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                  {TESTIMONIALS.map((t) => (
                    <div key={t.id} className="glass-card p-8 rounded-2xl relative">
                      <div className="flex items-center space-x-1 mb-4">
                        {[...Array(t.rating)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
                        ))}
                      </div>
                      <p className="text-slate-300 text-xs sm:text-sm font-light leading-relaxed mb-6 italic">
                        "{t.comment}"
                      </p>
                      <div className="mt-auto border-t border-slate-900 pt-4 flex justify-between items-center">
                        <div>
                          <span className="block font-bold text-white text-xs sm:text-sm">{t.name}</span>
                          <span className="block text-[10px] text-gold-400 font-mono uppercase mt-0.5">{t.role}</span>
                        </div>
                        <span className="text-[10px] text-slate-600 font-mono">{t.date}</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </section>

          </div>
        )}

        {/* ADMIN LOGIN DIALOG PANEL */}
        {currentPage === 'admin-login' && (
          <div className="min-h-[85vh] flex items-center justify-center px-4 pt-16">
            <div className="w-full max-w-md bg-slate-950 border border-gold-400/25 rounded-2xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-900 via-gold-400 to-gold-950" />
              
              <div className="text-center space-y-2">
                <div className="mx-auto w-12 h-12 bg-gold-400/10 border border-gold-400/30 rounded-full flex items-center justify-center text-gold-400 mb-2">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-white lowercase first-letter:uppercase">Admin Tizimga Kirish</h3>
                <p className="text-xs text-slate-500">Royal Barber administrator hisobiga kirish uchun parolni kiriting.</p>
              </div>

              {loginError && (
                <div className="text-xs text-red-400 bg-red-950/30 border border-red-500/20 p-3 rounded-lg text-center font-mono">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase font-mono tracking-widest text-slate-400">Ishchi Parol:</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3.5 text-sm font-mono text-center text-white focus:outline-none focus:ring-1 focus:ring-gold-400/10"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-black font-serif font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg shadow-gold-400/10 active:scale-98 cursor-pointer text-center"
                >
                  Dashboardga Kirish
                </button>
              </form>

              <div className="text-center pt-2">
                <button
                  onClick={() => setCurrentPage('home')}
                  className="text-xs text-slate-500 hover:text-gold-300 transition-colors"
                >
                  Asosiy sahifaga qaytish
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FULL SECURE ADMIN CONTROL DASHBOARD */}
        {currentPage === 'admin-dashboard' && (
          <AdminPanel 
            barbers={barbers}
            bookings={bookings}
            onRefreshData={() => {
              fetchBarbers();
              fetchBookings();
              fetchServices();
            }}
            onLogoutAdmin={handleAdminLogout}
          />
        )}

      </main>

      {/* FOOTER BLOCK */}
      <footer className="bg-slate-950 border-t border-gold-400/15 py-12 relative z-10 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* Logo Brand information */}
          <div className="space-y-4 text-left">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded bg-gold-400/10 border border-gold-400/20">
                <Scissors className="h-4 w-4 text-gold-400" />
              </div>
              <span className="font-serif font-bold tracking-widest text-[#D4AF37] text-lg uppercase">ROYAL BARBER</span>
            </div>
            <p className="text-slate-400 text-xs font-light max-w-sm leading-relaxed">
              Buxoro shahrida joylashgan oliy toifali shohona erkaklar sartaroshxonasi. Siz va sizning obro‘ingiz uchun yaratilgan mukammal maskan.
            </p>
            <div className="text-[10px] font-mono text-slate-500">
              © 2026 Royal Barber. All rights reserved.
            </div>
          </div>

          {/* Quick info timings */}
          <div className="space-y-4 text-left">
            <h4 className="font-serif font-semibold tracking-wide text-white uppercase text-xs sm:text-sm border-b border-slate-900 pb-2">ISH VAQTIMIZ</h4>
            <div className="space-y-2 font-light text-slate-400 text-xs text-left">
              <div className="flex justify-between">
                <span>Dushanba - Yakshanba:</span>
                <span className="font-bold text-white">09:00 - 00:00</span>
              </div>
              <div className="flex justify-between">
                <span>Dam olish kunlari:</span>
                <span className="font-bold text-gold-400">Dam olmasdan</span>
              </div>
              <p className="text-[10px] italic text-slate-500 mt-2">
                * Bayram ta’tillari yoki o‘zgarishlar haqida ijtimoiy tarmoqlarimiz orqali oldindan xabar beramiz.
              </p>
            </div>
          </div>

          {/* Location and Contact */}
          <div className="space-y-4 text-left border-t md:border-t-0 pt-6 md:pt-0 border-slate-900">
            <h4 className="font-serif font-semibold tracking-wide text-white uppercase text-xs sm:text-sm border-b border-slate-900 pb-2">SHAHAR & ALOQA</h4>
            <ul className="space-y-3 text-slate-400 text-xs text-left">
              <li className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>Buxoro shahri, Uzbekistan.</span>
              </li>
              <li className="flex items-center space-x-2 font-mono">
                <Phone className="h-4 w-4 text-gold-400 shrink-0" />
                <a href="tel:+998934720230" className="hover:text-gold-300 text-white font-bold leading-none">+998 93 472 02 30</a>
              </li>
            </ul>
          </div>

        </div>
      </footer>

      {/* === DIALOG/WIZARD DYNAMIC POPUP MODALS === */}
      
      {/* 1. INTERACTIVE WIZARD FUNNEL */}
      {showBookingWizard && (
        <BookingWizard 
          barbers={barbers}
          existingBookings={bookings}
          services={services}
          initialServiceId={wizardPreselectedService}
          onClose={() => {
            setShowBookingWizard(false);
            setWizardPreselectedService(null);
          }}
          onSuccess={handleBookingSuccess}
        />
      )}

      {/* 2. BARBER DETAILED PORTFOLIO MODAL */}
      {inspectedBarber && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0a0a0a] border border-gold-400/20 rounded-2xl shadow-2xl p-6 sm:p-8 animate-scale-up">
            
            <button 
              onClick={() => setInspectedBarber(null)}
              className="absolute top-4 right-4 p-1.5 bg-black rounded-full border border-slate-800 text-slate-400 hover:text-gold-400 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
              <img 
                src={inspectedBarber.image} 
                alt={inspectedBarber.name} 
                className="h-20 w-20 rounded-xl object-cover border border-gold-400/20 shadow-lg"
                referrerPolicy="no-referrer"
              />
              <div className="text-left">
                <h3 className="text-xl font-serif font-bold text-white">{inspectedBarber.name}</h3>
                <span className="text-gold-400 font-mono text-xs">{inspectedBarber.experience} (Usta)</span>
                <div className="flex items-center space-x-1 text-xs text-amber-400 mt-2 font-semibold">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>5.0 (Oliy baho, 140+ sharhlar)</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-left">
              <div>
                <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1.5">MUTAXASSISLIK JADVALI</span>
                <div className="flex flex-wrap gap-1.5">
                  {inspectedBarber.specialties.map((spec, i) => (
                    <span key={i} className="px-3 py-1 bg-gold-400/5 text-gold-300 border border-gold-400/10 rounded-lg text-xs font-mono">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1.5">BIZNING USTIMIZ HAQIDA</span>
                <p className="text-slate-300 font-light leading-relaxed text-xs sm:text-sm">
                  {inspectedBarber.isMainBarber 
                    ? "Abdullo Turayev – ko‘p yillik usta, Buxorodagi haqiqiy shohona sartaroshlik asoschisi. Soqol kesish, Royal Rituali va sochlarni klassik darsliklar bo‘yicha kesish bo‘yicha yetakchi ekspert."
                    : "Ushbu ustamiz o'z sohasida professional, zamonaviy 'skin fade', qat’iy portret chizish hamda klassik erkaklar soch va soqol kesimlarini mukammal bajaradi."
                  }
                </p>
              </div>

              <div>
                <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1.5">UCHRASHUV SLAYDLARI</span>
                <p className="text-slate-400 text-xs">
                  Sartaroshning joriy ish soatlari open formatda 09:00 dan 00:00 gacha davom etadi. Maxsus soatlar uchun bizning jadvalimizga o'ting.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-900 flex justify-end space-x-3">
              <button
                onClick={() => setInspectedBarber(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Yopish
              </button>
              
              {inspectedBarber.isActive && (
                <button
                  onClick={() => {
                    setInspectedBarber(null);
                    setWizardPreselectedService(null);
                    setShowBookingWizard(true);
                  }}
                  className="px-5 py-2 whitespace-nowrap bg-gold-400 hover:bg-gold-300 text-black font-semibold text-xs rounded-lg transition-all"
                >
                  Ushbu Ustag joy band qilish
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* 3. BOOKING SUCCESSFUL DETAILED MODAL */}
      {successBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0a0a0a] border border-gold-400/40 rounded-2xl shadow-3xl text-center p-8 animate-scale-up">
            
            {/* Visual Gold Success Ring */}
            <div className="mx-auto h-16 w-16 rounded-full bg-gold-400/15 border-2 border-gold-400 flex items-center justify-center text-gold-400 mb-6 font-bold animate-bounce-custom">
              <CheckCircle className="h-8 w-8 text-gold-400" />
            </div>

            <span className="block text-[10px] font-mono uppercase tracking-[0.25em] text-gold-400 mb-2">QUVONCHLI XABAR!</span>
            <h3 className="text-2xl font-serif font-bold text-white tracking-wide mb-3">NAVATINGIZ MUVAFFARIYATLI RO‘YXATGA OLINDI</h3>
            
            <p className="text-slate-400 font-light text-xs sm:text-sm mb-6 leading-relaxed">
              Muvaffaqiyatli band qilish amali yakunlandi. Administratorlarimiz tez orada sizga qo'ng'iroq qilib uchrashuvni tasdiqlaydi.
            </p>

            {/* Receipt Summary Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 text-left text-xs sm:text-sm space-y-3 mb-6 font-sans">
              
              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500">Mijoz:</span>
                <span className="font-bold text-white">{successBooking.fullName}</span>
              </div>

              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500">Telefon:</span>
                <span className="font-mono font-bold text-white">{successBooking.phone}</span>
              </div>

              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500">Xizmat tili:</span>
                <span className="font-bold text-gold-300 text-right">{successBooking.serviceName}</span>
              </div>

              <div className="flex justify-between border-b border-slate-900 pb-2">
                <span className="text-slate-500">Sartarosh:</span>
                <span className="font-bold text-white">{successBooking.barberName}</span>
              </div>

              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Sana & Vaqt:</span>
                <span className="font-bold text-gold-400 font-mono">
                  {successBooking.date} • {successBooking.time}
                </span>
              </div>
            </div>

            {/* Directions / Support section */}
            <div className="p-4 rounded-xl bg-gold-950/10 border border-gold-400/10 text-xs text-left mb-6 flex items-start space-x-2.5 font-light text-slate-400">
              <MapPin className="h-4.5 w-4.5 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <span className="block font-bold text-white mb-0.5">Buxoro shahri</span>
                <span>Yo‘l bo‘yida sizni kutyapmiz!</span>
              </div>
            </div>

            <button
              onClick={() => {
                setSuccessBooking(null);
                setCurrentPage('home');
              }}
              className="w-full py-4 bg-gold-400 hover:bg-gold-300 text-black font-serif font-extrabold text-sm rounded-xl transition-all shadow-lg active:scale-98 cursor-pointer text-center"
            >
              Ma’qul, tushundim
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
