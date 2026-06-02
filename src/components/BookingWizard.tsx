import { useState, useEffect } from 'react';
import { Barber, Booking, ServiceItem } from '../types';
import { 
  Calendar, 
  Clock, 
  User, 
  Layers, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  X, 
  Sparkles,
  PhoneCall,
  Info
} from 'lucide-react';

interface BookingWizardProps {
  barbers: Barber[];
  existingBookings: Booking[];
  services: ServiceItem[];
  initialServiceId?: string | null;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

export default function BookingWizard({ 
  barbers, 
  existingBookings, 
  services = [],
  initialServiceId, 
  onClose, 
  onSuccess 
}: BookingWizardProps) {
  
  // State variables for Wizard Steps
  const [step, setStep] = useState<number>(1);
  const [bookingCategoryTab, setBookingCategoryTab] = useState<'haircut' | 'beard' | 'other'>('haircut');
  const [selectedService, setSelectedService] = useState<string>(
    initialServiceId || (services.length > 0 ? services[0].id : 's1')
  );
  const [selectedBarber, setSelectedBarber] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  
  // Contact details state
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('+998 ');

  // Error & loading handling
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Sync initial service if passed
  useEffect(() => {
    if (initialServiceId) {
      setSelectedService(initialServiceId);
      const matched = services.find(s => s.id === initialServiceId);
      if (matched && matched.category) {
        setBookingCategoryTab(matched.category);
      }
    }
  }, [initialServiceId, services]);

  // Generate next 14 booking dates dynamically for horizontal list
  const getBookingDates = () => {
    const list = [];
    const weekDays = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
    const months = [
      'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 
      'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'
    ];

    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      const yr = date.getFullYear();
      const mo = String(date.getMonth() + 1).padStart(2, '0');
      const dy = String(date.getDate()).padStart(2, '0');
      const isoString = `${yr}-${mo}-${dy}`;

      list.push({
        iso: isoString,
        dayName: weekDays[date.getDay()],
        dayNum: date.getDate(),
        monthName: months[date.getMonth()],
        raw: date
      });
    }
    return list;
  };

  const bookingDates = getBookingDates();

  // Set default date to today if empty
  useEffect(() => {
    if (!selectedDate && bookingDates.length > 0) {
      setSelectedDate(bookingDates[0].iso);
    }
  }, [selectedDate]);

  // Choose default active barber if empty
  useEffect(() => {
    const activeBarbers = barbers.filter(b => b.isActive);
    if (!selectedBarber && activeBarbers.length > 0) {
      // Prefer master barber first
      const master = activeBarbers.find(b => b.isMainBarber);
      setSelectedBarber(master ? master.id : activeBarbers[0].id);
    }
  }, [barbers, selectedBarber]);

  // Get current active details SAFELY
  const activeServiceObj = services.find(s => s.id === selectedService) || services[0] || { id: 's1', name: 'Sartaroshlik', price: '150,000 UZS', description: 'Premium kesim', duration: '45 daqiqa' };
  const activeBarberObj = barbers.find(b => b.id === selectedBarber);

  // Calculate blocked hours dynamically for the chosen barber and date to avoid conflicts
  const getUnavailableHours = () => {
    if (!selectedBarber || !selectedDate) return [];
    return existingBookings
      .filter(b => b.barberId === selectedBarber && b.date === selectedDate && b.status !== 'rejected')
      .map(b => b.time);
  };

  const unavailableHours = getUnavailableHours();

  // Phone input formatting/safeguard
  const handlePhoneChange = (val: string) => {
    if (val.startsWith('+998 ')) {
      setPhone(val);
    } else if (val.trim() === '' || val === '+' || val === '+9' || val === '+99' || val === '+998') {
      setPhone('+998 ');
    } else {
      // Allow corrections but force +998
      setPhone('+998 ' + val.replace('+998', '').trim());
    }
  };

  // Submit appointment booking details to Express server
  const handleFormSubmit = async () => {
    // Basic validation
    setErrorMsg(null);
    if (!fullName.trim() || fullName.trim().length < 3) {
      setErrorMsg('Iltimos, ism-sharifingizni to‘liq kiriting (kamida 3 ta harf)');
      return;
    }

    const cleanPhone = phone.replace(/\s+/g, '');
    if (cleanPhone.length < 13) {
      setErrorMsg('Iltimos, telefon raqamingizni to‘g‘ri shaklda kiriting (+998XXXXXXXXX)');
      return;
    }

    if (!selectedTime) {
      setErrorMsg('Iltimos, mos keladigan bo‘sh vaqtni tanlang');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: cleanPhone,
          barberId: selectedBarber,
          serviceId: selectedService,
          serviceName: activeServiceObj.name,
          date: selectedDate,
          time: selectedTime
        })
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.code === 'DOUBLE_BOOKED') {
          setErrorMsg('Bu vaqt allaqachon band qilingan. Iltimos, boshqa vaqt yoki boshqa sartaroshni tanlang.');
        } else {
          setErrorMsg(result.error || 'Buyurtma saqlashda xatolik yuz berdi. Iltimos, qayta urunib ko‘ring.');
        }
        setIsSubmitting(false);
        return;
      }

      // Success! Fire client animation screen trigger
      onSuccess(result);
    } catch (e) {
      console.error(e);
      setErrorMsg('Server bilan aloqa uzildi. Internetni tekshirib, qayta urinib ko‘ring.');
      setIsSubmitting(false);
    }
  };

  const currentStepTitle = () => {
    switch(step) {
      case 1: return 'Xizmat turi';
      case 2: return 'Sartarosh va Vaqt';
      case 3: return 'Mijoz Ma’lumotlari';
      default: return 'Buyurtma';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 flex items-center justify-center p-2 sm:p-4 backdrop-blur-md">
      
      {/* Container */}
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-gold-400/30 rounded-2xl shadow-2xl overflow-hidden shadow-gold-400/5 animate-scale-up">
        
        {/* Banner header image */}
        <div className="relative h-28 bg-[#121212] flex items-center justify-between px-6 border-b border-gold-400/20 bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.85), rgba(0,0,0,0.5)), url(https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80)' }}>
          <div>
            <span className="block text-[9px] uppercase font-mono tracking-widest text-gold-400">Royal Barber Booking</span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-wide">Navbat Band Qilish</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 bg-black/60 rounded-full border border-slate-800 hover:border-gold-400 text-slate-400 hover:text-gold-400 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Steps Progress Visualizer */}
        <div className="flex bg-slate-950/40 px-6 py-2 border-b border-slate-900 justify-between items-center text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-0.5 rounded ${step === 1 ? 'bg-gold-400 text-black font-bold' : 'bg-slate-900 text-slate-500'}`}>1</span>
            <span className={step === 1 ? 'text-gold-300' : 'text-slate-500'}>Xizmat</span>
          </div>
          <ChevronRight className="h-3 w-3 text-slate-700" />
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-0.5 rounded ${step === 2 ? 'bg-gold-400 text-black font-bold' : 'bg-slate-900 text-slate-500'}`}>2</span>
            <span className={step === 2 ? 'text-gold-300' : 'text-slate-500'}>Sartarosh & Vaqt</span>
          </div>
          <ChevronRight className="h-3 w-3 text-slate-700" />
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-0.5 rounded ${step === 3 ? 'bg-gold-400 text-black font-bold' : 'bg-slate-900 text-slate-500'}`}>3</span>
            <span className={step === 3 ? 'text-gold-300' : 'text-slate-500'}>Tasdiqlash</span>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-950/40 border border-red-500/30 rounded-xl text-red-200 text-xs sm:text-sm flex items-start space-x-2 font-sans">
              <Info className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* === STEP 1: SERVICE CHOICE === */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in text-left">
              {/* Category Filtration Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-black rounded-xl border border-slate-900">
                <button
                  type="button"
                  onClick={() => setBookingCategoryTab('haircut')}
                  className={`py-2.5 px-2 rounded-lg text-[10px] sm:text-[11px] font-mono font-bold uppercase transition-all tracking-wider text-center cursor-pointer ${
                    bookingCategoryTab === 'haircut'
                      ? 'bg-gold-400 text-black shadow-md font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ✂️ Soch
                </button>
                <button
                  type="button"
                  onClick={() => setBookingCategoryTab('beard')}
                  className={`py-2.5 px-2 rounded-lg text-[10px] sm:text-[11px] font-mono font-bold uppercase transition-all tracking-wider text-center cursor-pointer ${
                    bookingCategoryTab === 'beard'
                      ? 'bg-gold-400 text-black shadow-md font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🧔 Soqol
                </button>
                <button
                  type="button"
                  onClick={() => setBookingCategoryTab('other')}
                  className={`py-2.5 px-2 rounded-lg text-[10px] sm:text-[11px] font-mono font-bold uppercase transition-all tracking-wider text-center cursor-pointer ${
                    bookingCategoryTab === 'other'
                      ? 'bg-gold-400 text-black shadow-md font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  💆 Massaj
                </button>
              </div>

              <label className="block text-xs font-mono text-gold-400 uppercase tracking-wider mb-1 text-left">
                {bookingCategoryTab === 'haircut' ? 'Soch turmaklari ro‘yxati' :
                 bookingCategoryTab === 'beard' ? 'Soqol turmaklari ro‘yxati' :
                 'Qo‘shimcha professional xizmatlar'}:
              </label>

              <div className="grid grid-cols-1 gap-3 max-h-[360px] overflow-y-auto pr-1">
                {services.filter(s => (s.category || 'haircut') === bookingCategoryTab).length === 0 ? (
                  <p className="text-slate-500 text-xs italic py-8 text-center bg-black/40 rounded border border-slate-900/40">
                    Hozircha ushbu turkumda xizmatlar mavjud emas.
                  </p>
                ) : (
                  services.filter(s => (s.category || 'haircut') === bookingCategoryTab).map((serv) => (
                    <button
                      key={serv.id}
                      onClick={() => {
                        setSelectedService(serv.id);
                        setSelectedTime(''); // clear invalid time
                      }}
                      type="button"
                      className={`w-full text-left p-4 rounded-xl border transition-all flex justify-between items-center cursor-pointer ${
                        selectedService === serv.id 
                          ? 'bg-gold-400/10 border-gold-400 shadow-lg shadow-gold-400/5' 
                          : 'bg-slate-950/60 border-slate-900 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start space-x-3 pr-2 text-left">
                        {serv.image ? (
                          <img 
                            src={serv.image} 
                            alt={serv.name} 
                            className="w-12 h-12 rounded-lg object-cover border border-slate-850 shrink-0 bg-slate-900" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className={`p-2.5 rounded-lg bg-slate-900 border shrink-0 ${selectedService === serv.id ? 'border-gold-400/40 text-gold-400' : 'border-slate-800 text-slate-400'}`}>
                            <Layers className="h-4 w-4" />
                          </div>
                        )}
                        <div>
                          <span className={`block text-xs sm:text-sm font-bold ${selectedService === serv.id ? 'text-gold-300' : 'text-white'}`}>{serv.name}</span>
                          <span className="block text-[11px] text-slate-400 mt-1 line-clamp-1">{serv.description}</span>
                          <span className="block mt-1 text-[9px] font-mono text-slate-500">{serv.duration}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="block text-xs sm:text-sm font-bold font-serif text-gold-400">{serv.price}</span>
                        <div className={`mt-2 ml-auto flex items-center justify-center h-4 w-4 rounded-full border ${selectedService === serv.id ? 'bg-gold-400 border-gold-400 text-black' : 'border-slate-800'}`}>
                          {selectedService === serv.id && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* === STEP 2: BARBER & WORKTIME SLOT SELECTION === */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Select Barber */}
              <div>
                <label className="block text-xs font-mono text-gold-400 uppercase tracking-wider mb-3">1. Sartaroshni tanlang:</label>
                <div className="grid grid-cols-2 gap-3">
                  {barbers.filter(b => b.isActive).map((bar) => (
                    <button
                      key={bar.id}
                      onClick={() => {
                        setSelectedBarber(bar.id);
                        setSelectedTime(''); // clear invalid time on shift
                      }}
                      type="button"
                      className={`relative text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-center space-x-3 ${
                        selectedBarber === bar.id 
                          ? 'bg-gold-400/15 border-gold-400 shadow-md shadow-gold-400/5' 
                          : 'bg-slate-950/60 border-slate-900 hover:border-slate-800'
                      }`}
                    >
                      <img 
                        src={bar.image} 
                        alt={bar.name} 
                        className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg object-cover border border-slate-800 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-bold text-white truncate">{bar.name}</span>
                        <span className="block text-[9px] text-gold-400 font-mono mt-0.5 truncate">{bar.experience}</span>
                      </div>

                      {bar.isMainBarber && (
                        <span className="absolute top-1 right-1 px-1 bg-gold-400 text-black text-[7px] font-bold uppercase rounded font-mono">
                          Master
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day Date Scroller */}
              <div>
                <label className="block text-xs font-mono text-gold-400 uppercase tracking-wider mb-3">2. Kunni Tanlang:</label>
                <div className="flex overflow-x-auto pb-2 space-x-2.5 scrollbar-thin scrollbar-thumb-gold-400">
                  {bookingDates.map((dObj) => (
                    <button
                      key={dObj.iso}
                      type="button"
                      onClick={() => {
                        setSelectedDate(dObj.iso);
                        setSelectedTime(''); // Reset selected time
                      }}
                      className={`flex-shrink-0 w-20 py-3.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col justify-between ${
                        selectedDate === dObj.iso 
                          ? 'bg-gold-400 text-black border-gold-400 font-bold scale-102 shadow-md shadow-gold-400/10' 
                          : 'bg-slate-950/60 border-slate-900 hover:border-slate-800'
                      }`}
                    >
                      <span className={`text-[9px] uppercase font-mono tracking-wider ${selectedDate === dObj.iso ? 'text-black/85' : 'text-slate-500'}`}>
                        {dObj.dayName}
                      </span>
                      <span className={`text-xl font-bold font-serif ${selectedDate === dObj.iso ? 'text-black' : 'text-slate-25'}`}>
                        {dObj.dayNum}
                      </span>
                      <span className={`text-[8px] tracking-wider ${selectedDate === dObj.iso ? 'text-black/80' : 'text-slate-400'}`}>
                        {dObj.monthName.substring(0, 5)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots Grid */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-xs font-mono text-gold-400 uppercase tracking-wider">3. Bo‘sh vaqtni tanlang:</label>
                  <span className="text-[10px] text-slate-500 flex items-center space-x-1">
                    <span className="inline-block h-2.5 w-2.5 bg-red-900/60 border border-red-500/20 rounded" />
                    <span>Band qilinganlar</span>
                  </span>
                </div>

                {activeBarberObj ? (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                    {activeBarberObj.workHours.map((hour) => {
                      const isBooked = unavailableHours.includes(hour);
                      return (
                        <button
                          key={hour}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedTime(hour)}
                          className={`py-2 rounded-lg text-xs font-semibold font-mono border transition-all text-center ${
                            isBooked 
                              ? 'bg-red-950/20 text-red-400/45 border-red-900/20 line-through cursor-not-allowed'
                              : selectedTime === hour
                                ? 'bg-gold-400 text-black border-gold-400 font-bold shadow-md shadow-gold-400/10'
                                : 'bg-slate-950 text-slate-300 border-slate-900 hover:border-slate-800 cursor-pointer'
                          }`}
                        >
                          {hour}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Iltimos, sartarosh tanlang...</p>
                )}
              </div>

            </div>
          )}

          {/* === STEP 3: CUSTOMER CONTACT DETAILS === */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Summary of selections */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-gold-400 border-b border-slate-900 pb-2 flex items-center space-x-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Siz tanlagan vaqt tafsilotlari</span>
                </h4>
                
                <div className="grid grid-cols-2 gap-y-3 text-xs sm:text-sm">
                  <div>
                    <span className="block text-[9px] uppercase font-mono text-slate-500">Xizmat</span>
                    <span className="font-bold text-white">{activeServiceObj.name}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase font-mono text-slate-500">Sartarosh</span>
                    <span className="font-bold text-white">{activeBarberObj?.name}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase font-mono text-slate-500">Kuni</span>
                    <span className="font-bold text-gold-300">
                      {new Date(selectedDate).toLocaleDateString('uz-UZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase font-mono text-slate-500">Soat</span>
                    <span className="font-bold text-gold-300">{selectedTime}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-900 flex justify-between items-center bg-slate-900/40 p-2 rounded text-xs">
                  <span className="text-slate-400">Umumiy Qiymat:</span>
                  <span className="font-bold text-gold-400 text-sm font-serif">{activeServiceObj.price}</span>
                </div>
              </div>

              {/* Form Input Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5 flex items-center space-x-1">
                    <User className="h-3.5 w-3.5 text-gold-400" />
                    <span>To‘liq Ism-Sharifingiz (Full Name)</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: Abdullo Turayev"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5 flex items-center space-x-1">
                    <PhoneCall className="h-3.5 w-3.5 text-gold-400" />
                    <span>Telefon Raqamingiz</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+998 (93) 472-02-30"
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3.5 text-sm text-white font-mono placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-gold-400/20"
                  />
                  <span className="block text-[10px] text-slate-500 mt-1 font-mono">
                    * Qabul qilish statusini tasdiqlash uchun ushbu raqamga bog’lanamiz.
                  </span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Action Button Footer */}
        <div className="bg-slate-950 p-6 border-t border-slate-900 flex justify-between items-center sm:space-x-4">
          
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              type="button"
              className="px-5 py-3 rounded-lg text-xs font-bold text-slate-400 hover:text-white border border-slate-900 hover:border-slate-800 transition-colors cursor-pointer flex items-center space-x-1"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Orqaga</span>
            </button>
          ) : (
            <div /> // dummy
          )}

          {step < 3 ? (
            <button
              onClick={() => {
                if (step === 1 && !selectedService) return;
                if (step === 2 && (!selectedBarber || !selectedDate || !selectedTime)) {
                  setErrorMsg('Iltimos uchrashuv soatini tanlang!');
                  return;
                }
                setErrorMsg(null);
                setStep(step + 1);
              }}
              type="button"
              className="px-6 py-3 bg-gold-400 hover:bg-gold-300 text-black font-serif font-bold text-xs rounded-lg transition-all transform hover:-translate-y-0.5 shadow-md shadow-gold-400/10 active:scale-95 cursor-pointer flex items-center space-x-1"
            >
              <span>Keyingi Bosqich</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleFormSubmit}
              disabled={isSubmitting}
              type="button"
              className="px-8 py-3 bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-black font-serif font-bold text-xs rounded-lg transition-all hover:scale-102 flex items-center space-x-2 shadow-lg shadow-gold-400/15 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-t-2 border-b-2 border-black" />
                  <span>Band Qilinmoqda...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 stroke-[3]" />
                  <span>Navbatni Rasmiylashtirish</span>
                </>
              )}
            </button>
          )}

        </div>

      </div>
    </div>
  );
}
