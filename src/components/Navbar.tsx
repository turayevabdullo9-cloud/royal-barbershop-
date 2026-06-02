import { useState, useEffect } from 'react';
import { Scissors, Menu, X, Landmark, ShieldCheck, Sun, Moon } from 'lucide-react';
import royalLogo from '../assets/images/royal_barber_logo_1779517262754.png';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onOpenBooking: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export default function Navbar({ currentPage, onNavigate, onOpenBooking, theme, onToggleTheme }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const menuItems = [
    { id: 'home', label: 'Bosh Sahifa' },
    { id: 'services', label: 'Xizmatlar' },
    { id: 'barbers', label: 'Sartaroshlar' },
    { id: 'about', label: 'Biz Haqimizda' },
    { id: 'contact', label: 'Aloqa' },
  ];

  const handleLinkClick = (id: string) => {
    onNavigate('home');
    setIsOpen(false);
    // Smooth scroll support with safe layout timing & navbar offset adjustment
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        const offset = 90; // Top header standard height
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = el.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 200);
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-[#050505]/95 border-b border-gold-400/20 py-3 backdrop-blur-md shadow-lg shadow-black/40' 
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Brand Logo */}
          <button 
            onClick={() => {
              onNavigate('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
            className="flex items-center space-x-2 group cursor-pointer text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="relative p-1 rounded-xl bg-gradient-to-br from-amber-500/15 via-gold-400/5 to-transparent border border-gold-400/40 group-hover:border-gold-400/90 transition-all duration-300 shadow-lg shadow-black/30">
                <div className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-gold-400"></span>
                </div>
                <img 
                  src={royalLogo} 
                  alt="Royal Barber Logo" 
                  className="h-9 w-9 object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <span className="block text-base sm:text-lg font-bold font-serif tracking-widest text-white leading-tight bg-gradient-to-r from-white via-slate-100 to-gold-400 bg-clip-text font-serif">
                  ROYAL BARBER
                </span>
                <span className="block text-[8px] sm:text-[9px] tracking-[0.25em] text-gold-400 uppercase font-mono mt-0.5">
                  SHOHONA SARTAROSHXONA
                </span>
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <div className="flex space-x-6">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleLinkClick(item.id)}
                  className={`text-sm font-medium tracking-wide transition-colors duration-200 cursor-pointer ${
                    currentPage === item.id 
                      ? 'text-gold-400 font-semibold' 
                      : 'text-slate-300 hover:text-gold-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

             <div className="flex items-center space-x-4">
              {/* Theme Toggle Button */}
              <button
                onClick={onToggleTheme}
                className="p-2 rounded-md text-slate-400 hover:text-gold-400 border border-slate-800 hover:border-gold-400/30 transition-all cursor-pointer"
                title={theme === 'dark' ? "Yorug' rejimga o'tish" : "Qorong'u rejimga o'tish"}
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>

              {/* Admin Gate Trigger */}
              <button
                onClick={() => onNavigate('admin-login')}
                className={`flex items-center space-x-1.5 text-xs text-slate-400 hover:text-gold-400 border border-slate-800 hover:border-gold-400/30 px-2.5 py-1.5 rounded-md transition-all ${
                  currentPage.startsWith('admin') ? 'border-gold-400 text-gold-400 bg-gold-400/5' : ''
                }`}
                title="Admin boshqaruv paneliga kirish"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </button>

              {/* Gold Booking Action Button */}
              <button
                onClick={onOpenBooking}
                className="relative overflow-hidden px-5 py-2 rounded-md font-serif text-sm font-semibold text-black bg-gold-400 hover:bg-gold-300 transition-all duration-300 cursor-pointer shadow-md shadow-gold-400/20 hover:shadow-gold-400/35 active:scale-95 border border-gold-400/40"
              >
                Navbat Band Qilish
              </button>
            </div>
          </div>

          {/* Mobile Hamburger Trigger */}
          <div className="md:hidden flex items-center space-x-3">
            {/* Theme Toggle Button Mobile */}
            <button
              onClick={onToggleTheme}
              className="p-1.5 text-slate-400 hover:text-gold-400 border border-slate-800 rounded-md transition-all cursor-pointer"
              title={theme === 'dark' ? "Yorug' rejimga o'tish" : "Qorong'u rejimga o'tish"}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={() => onNavigate('admin-login')}
              className="p-1.5 text-slate-400 hover:text-gold-400 border border-slate-800 rounded-md"
              title="Admin"
            >
              <ShieldCheck className="h-4 w-4" />
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-slate-400 hover:text-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400/30"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isOpen && (
        <div className="md:hidden bg-[#0a0a0a] border-b border-gold-400/20 px-2 pt-2 pb-4 space-y-1 shadow-2xl animate-fade-in">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id)}
              className={`block w-full text-left px-4 py-3 rounded-md text-base font-medium transition-colors ${
                currentPage === item.id 
                  ? 'bg-gold-400/10 text-gold-400' 
                  : 'text-slate-300 hover:bg-slate-900 hover:text-gold-300'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-4 pb-2 px-4 border-t border-slate-900 flex flex-col space-y-3">
            <button
              onClick={() => {
                setIsOpen(false);
                onNavigate('admin-login');
              }}
              className="text-center text-xs text-slate-400 border border-slate-800 py-2 rounded-md hover:text-gold-400 hover:border-gold-400/30"
            >
              Boshqaruv Tizimi (Admin)
            </button>
            
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenBooking();
              }}
              className="w-full py-3 rounded-md text-center font-serif font-bold text-black bg-gold-400 hover:bg-gold-300 transition-colors"
            >
              Navbat Band Qilish
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
