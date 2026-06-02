import { useState, useEffect } from 'react';
import { ServiceItem } from '../types';
import { SERVICES as fallbackServices } from '../data';
import { Scissors, Sparkles, Compass, Smile, Flame, Award, Clock, ArrowRight } from 'lucide-react';

interface ServicesSectionProps {
  onSelectServiceAndBook: (serviceId: string) => void;
  services?: ServiceItem[];
}

const getServiceIcon = (name: string) => {
  switch (name) {
    case 'Scissors': return <Scissors className="h-6 w-6 text-gold-400" />;
    case 'Sparkles': return <Sparkles className="h-6 w-6 text-gold-400" />;
    case 'Compass': return <Compass className="h-6 w-6 text-gold-400" />;
    case 'Smile': return <Smile className="h-6 w-6 text-gold-400" />;
    case 'Flame': return <Flame className="h-6 w-6 text-gold-400" />;
    case 'Award': return <Award className="h-6 w-6 text-gold-400" />;
    default: return <Scissors className="h-6 w-6 text-gold-400" />;
  }
};

export default function ServicesSection({ onSelectServiceAndBook, services: propServices }: ServicesSectionProps) {
  const [localServices, setLocalServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (propServices && propServices.length > 0) {
      setLoading(false);
      return;
    }
    const fetchServices = async () => {
      try {
        const response = await fetch('/api/services');
        if (response.ok) {
          const data = await response.json();
          setLocalServices(data || []);
        } else {
          setLocalServices([]);
        }
      } catch (err) {
        console.error("Error fetching services:", err);
        setLocalServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [propServices]);

  const services = (propServices && propServices.length > 0) ? propServices : localServices;

  return (
    <section id="services" className="py-24 bg-[#050505] relative border-b border-gold-400/5">
      {/* Background radial highlight */}
      <div className="absolute top-1/4 left-0 w-80 h-80 bg-gold-400/5 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-gold-400/5 rounded-full filter blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center mb-16">
          <span className="block text-xs font-mono font-semibold text-gold-400 tracking-[0.2em] uppercase mb-3">VIP XIZMATLAR RO`YXATI</span>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-4">
            ROYAL ERKAKLAR PARVARIŞI
          </h2>
          <div className="w-16 h-1 bg-gold-400 mx-auto rounded-full mb-4" />
          <p className="max-w-2xl mx-auto text-slate-400 text-sm sm:text-base font-light font-sans">
            Biz har bir mijoz uchun alohida dizayn va yondashuvni ta’minlaymiz. Royal Barber salonida faqat eng yuqori sifatli va steril vositalardan foydalaniladi.
          </p>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-950/40 border border-slate-900 animate-pulse rounded-2xl h-80 p-8 space-y-4">
                <div className="h-12 w-12 bg-slate-900 rounded-xl" />
                <div className="h-6 w-2/3 bg-slate-900 rounded" />
                <div className="h-16 w-full bg-slate-900 rounded" />
                <div className="h-10 w-full bg-slate-900 rounded-xl" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-slate-900/40 rounded-2xl bg-black/40 max-w-lg mx-auto">
            <p className="text-slate-400 font-light text-sm italic">
              Hozircha hech qanday xizmat turi mavjud emas. Admin panel orqali yangi soch turmaklarini qo‘shishingiz mumkin.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <div 
                key={service.id} 
                className="glass-card glass-card-hover p-8 rounded-2xl flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  {service.image ? (
                    <div className="relative h-44 w-full rounded-xl overflow-hidden mb-5 border border-slate-900/10 group-hover:border-gold-400/30 transition-all duration-300">
                      <img 
                        src={service.image} 
                        alt={service.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2.5 left-2.5 p-2 bg-black/75 backdrop-blur-md border border-gold-400/20 rounded-lg text-gold-400 shadow-md">
                        {getServiceIcon(service.iconName)}
                      </div>
                      <div className="absolute top-2.5 right-2.5 flex items-center space-x-1 bg-black/75 backdrop-blur-md border border-gold-400/20 px-2.5 py-1 rounded-full text-[10px] font-mono text-gold-400 shadow-md">
                        <Clock className="h-3 w-3" />
                        <span>{service.duration}</span>
                      </div>
                    </div>
                  ) : (
                    /* Icon & Duration Header */
                    <div className="flex justify-between items-start mb-6">
                      <div className="p-3 bg-gold-400/10 border border-gold-400/25 rounded-xl group-hover:bg-gold-400/25 group-hover:border-gold-400/50 transition-all duration-300">
                        {getServiceIcon(service.iconName)}
                      </div>
                      <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-[10px] font-mono text-slate-400">
                        <Clock className="h-3 w-3 text-gold-400" />
                        <span>{service.duration}</span>
                      </div>
                    </div>
                  )}

                  {/* Title & Description */}
                  <h3 className="text-xl font-serif font-bold text-white mb-3 group-hover:text-gold-200 transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-slate-400 text-sm font-light leading-relaxed mb-6">
                    {service.description}
                  </p>
                </div>

                {/* Price & Action Button */}
                <div className="pt-6 border-t border-slate-900 flex justify-between items-center">
                  <div>
                    <span className="block text-[9px] uppercase font-mono tracking-wider text-slate-500">Narxi</span>
                    <span className="text-lg font-bold text-gold-400 font-serif tracking-wide">{service.price}</span>
                  </div>

                  <button
                    onClick={() => onSelectServiceAndBook(service.id)}
                    className="inline-flex items-center space-x-1.5 text-xs font-bold text-white hover:text-gold-400 group/btn animate-pulse"
                  >
                    <span>Band Qilish</span>
                    <ArrowRight className="h-3.5 w-3.5 transform group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Small Notes Badge */}
        <div className="mt-16 text-center max-w-lg mx-auto p-4 rounded-xl bg-gold-900/10 border border-gold-400/10">
          <p className="text-xs text-slate-400 italic">
            * Agar qaysi xizmatni tanlashda ikkilanayotgan bo’lsangiz, biz bilan bog’lanishingiz yoki bevosita administrator bilan maslahatlashishingiz mumkin.
          </p>
        </div>

      </div>
    </section>
  );
}
