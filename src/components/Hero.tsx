import { Scissors, Clock, Phone, MapPin, Sparkles } from 'lucide-react';

interface HeroProps {
  onOpenBooking: () => void;
  onNavigate: (sectionId: string) => void;
  theme?: 'dark' | 'light';
}

export default function Hero({ onOpenBooking, onNavigate, theme }: HeroProps) {
  const scrollToSection = (id: string) => {
    onNavigate(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="home" className="relative h-[92vh] sm:h-[100vh] flex items-center justify-center overflow-hidden bg-black">
      
      {/* Cinematic Blurred Background Backdrop */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/80 z-10" />
        <img 
          src={theme === 'light'
            ? "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1600&q=80"
            : "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1600&q=80"
          } 
          alt="Royal Barber Salon" 
          className="w-full h-full object-cover scale-105 animate-pulse-slow filter brightness-50 contrast-105"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Floating Sparkles Layer */}
      <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06)_0%,transparent_70%)]" />

      {/* Floating Action Quick Contact Card for Desktop */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 hidden lg:flex items-center space-x-12 bg-black/80 border border-gold-400/20 px-8 py-5 rounded-xl backdrop-blur-md shadow-2xl">
        <div className="flex items-center space-x-3">
          <Clock className="text-gold-400 h-5 w-5" />
          <div className="text-left">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-400-force">Ish vaqti</span>
            <span className="text-sm font-semibold text-white-force">09:00 - 00:00 <span className="text-gold-400 text-xs font-normal">(Dam olmasdan)</span></span>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-800" />

        <div className="flex items-center space-x-3">
          <Phone className="text-gold-400 h-5 w-5 animate-bounce-custom" />
          <div className="text-left">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-400-force">Bron qilish telefoni</span>
            <a href="tel:+998934720230" className="text-sm font-bold text-white-force hover:text-gold-400 transition-colors">+998 93 472 02 30</a>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-800" />

        <div className="flex items-center space-x-3">
          <MapPin className="text-gold-400 h-5 w-5" />
          <div className="text-left">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-400-force">Shahar</span>
            <span className="text-sm font-semibold text-white-force">Buxoro shahri</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 text-center mt-12 sm:mt-16">
        
        {/* Elite VIP Label Badge */}
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-gold-900/60 to-black border border-gold-400/30 px-4 py-1.5 rounded-full mb-6 animate-fade-in-up">
          <Sparkles className="h-4 w-4 text-gold-400 animate-spin-slow-duration" />
          <span className="text-xs font-mono font-medium tracking-widest text-gold-400 uppercase">
            Buxoroning Eng Muhtasham Sartaroshxonasi
          </span>
        </div>

        {/* Brand Main Slogan */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold font-serif tracking-tight text-white-force mb-6 leading-tight">
          QIROLLARGA <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-200 via-gold-400 to-gold-100 italic font-medium">
            SAZOVOR
          </span>{' '}
          XIZMAT
        </h1>

        {/* Elegant Subtitle */}
        <p className="max-w-xl sm:max-w-2xl mx-auto text-slate-300-force text-sm sm:text-lg tracking-wide font-light mb-10 leading-relaxed px-2">
          Royal Barber – bu shunchaki soch turmagi emas, bu qat’iy uslub va yuksak e’tibor darojasidir. Master Abdullo Turayev va uning mutaxassis jamoasi sizga oliy darajadagi xizmatni taqdim etadi.
        </p>

        {/* Actions Button Trio */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 px-4">
          <button
            onClick={onOpenBooking}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-black font-serif font-bold text-sm rounded-lg shadow-xl shadow-gold-400/15 hover:shadow-gold-400/30 transform hover:-translate-y-0.5 transition-all cursor-pointer text-center duration-300"
          >
            Hoziroq Joy Band Qilish
          </button>
          
          <button
            onClick={() => scrollToSection('services')}
            className="w-full sm:w-auto px-8 py-4 bg-transparent hover:bg-white/5 text-white-force hover:text-gold-200 border border-gold-400/30 hover:border-gold-400/60 font-serif font-bold text-sm rounded-lg transition-all duration-300 cursor-pointer text-center"
          >
            Xizmatlarimiz Bilan Tanishish
          </button>
        </div>

        {/* Mobile Quick Working Hours Block */}
        <div className="mt-12 lg:hidden space-y-3 bg-black/40 border border-slate-900 p-4 rounded-xl backdrop-blur-sm max-w-sm mx-auto">
          <div className="flex items-center justify-center space-x-2 text-gold-400 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5" />
            <span>09:00 - 00:00 (Haftaning barcha kunlari)</span>
          </div>
          <div className="text-xs text-slate-400-force font-mono">
            Telefon: <a href="tel:+998934720230" className="text-white-force hover:underline font-bold">+998 93 472 02 30</a>
          </div>
        </div>

      </div>
    </div>
  );
}
