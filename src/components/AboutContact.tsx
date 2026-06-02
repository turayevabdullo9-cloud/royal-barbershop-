import { MapPin, Phone, Clock, ShieldCheck, Star, Award, Coffee, ClipboardCopy } from 'lucide-react';
import { useState } from 'react';

export default function AboutContact() {
  const [copied, setCopied] = useState(false);

  const addressText = "Buxoro shahri";

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(addressText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      {/* === WHY CHOOSE US / FEATURES SECTION === */}
      <section className="py-24 bg-black relative border-b border-gold-400/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="block text-xs font-mono font-semibold text-gold-400 tracking-[0.2em] uppercase mb-3">QIROLLIK MAQOMI</span>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-4">NEGA ROYAL BARBER?</h2>
            <div className="w-16 h-1 bg-gold-400 mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-2xl text-center flex flex-col items-center">
              <div className="p-4 bg-gold-400/10 border border-gold-400/20 rounded-2xl mb-6">
                <Star className="h-6 w-6 text-gold-400" />
              </div>
              <h3 className="text-xl font-serif font-bold text-white mb-3">Oliy Sifat Kafolati</h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Har bir kiyim, ustaralar dezinfeksiyalanadi va faqat original premium parvarish mahsulotlaridan foydalaniladi (Reuzel, Suavecito, American Crew).
              </p>
            </div>

            <div className="glass-card p-8 rounded-2xl text-center flex flex-col items-center">
              <div className="p-4 bg-gold-400/10 border border-gold-400/20 rounded-2xl mb-6">
                <Award className="h-6 w-6 text-gold-400" />
              </div>
              <h3 className="text-xl font-serif font-bold text-white mb-3">Professional Ustalar</h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Barcha assistent sartaroshlarimiz Master Abdullo Turayev tomonidan saralab olingan va doimiy ravishda malaka oshirib borishadi.
              </p>
            </div>

            <div className="glass-card p-8 rounded-2xl text-center flex flex-col items-center">
              <div className="p-4 bg-gold-400/10 border border-gold-400/20 rounded-2xl mb-6">
                <Coffee className="h-6 w-6 text-gold-400" />
              </div>
              <h3 className="text-xl font-serif font-bold text-white mb-3">Premium Comfort Lounge</h3>
              <p className="text-slate-400 text-sm font-light leading-relaxed">
                Premium o‘rindiqlar, chiroyli sokin musiqa tarvoti, xushbo‘y hidlar hamda mijozlarimiz uchun bepul ajoyib espresso va choy barimiz mavjud.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* === ABOUT US BRAND INTRODUCTION === */}
      <section id="about" className="py-24 bg-[#050505] relative border-b border-gold-400/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Visual Frame */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-full h-full border border-gold-400/30 rounded-2xl pointer-events-none transform -translate-x-1 -translate-y-1" />
              <img 
                src="https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80" 
                alt="About Royal Barber" 
                className="rounded-2xl w-full object-cover aspect-4/3 sm:aspect-video lg:aspect-square shadow-2xl relative z-10 border border-gold-400/10"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 right-6 z-20 bg-black/95 border border-gold-400/40 p-5 rounded-xl backdrop-blur-md">
                <span className="block text-2xl font-serif font-bold text-gold-400">12+ Yillik</span>
                <span className="block text-xs uppercase font-mono tracking-wider text-slate-400">Ustaxona Tajribasi</span>
              </div>
            </div>

            {/* Story Copy */}
            <div className="text-left space-y-6">
              <span className="block text-xs font-mono font-bold text-gold-400 tracking-[0.2em] uppercase">RITUAL TARIXI</span>
              <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">ROYAL BARBER SHARQIY INTEGRATSIYA</h2>
              <div className="w-16 h-1 bg-gold-400 rounded-full" />
              
              <p className="text-slate-300 font-light leading-relaxed">
                Royal Barber – Buxoro shahrida joylashgan yuksak darajadagi erkaklar saroyi. Biz oddiy sartaroshxonadan ancha ustunmiz. Bu yerga haqiqiy estetik zavq, ideal soqol shakllantirish, oliy toifali gigiyena va uzoq yillik tajribani his qilish uchun tashrif buyuriladi.
              </p>

              <blockquote className="border-l-2 border-gold-400 pl-4 py-1 italic text-slate-400 text-sm">
                "Uslub bu shaxsiyatning aksidir. Biz faqat soch kesmaymiz – u yorqin ijod mahsulimizdir." <br />
                <span className="block mt-2 font-mono text-[11px] uppercase tracking-widest text-gold-400 font-bold">— Abdullo Turayev, Asoschi & Master Sartarosh</span>
              </blockquote>

              <p className="text-slate-400 text-sm font-light">
                Biz haftalik jadvalimizni dam olish kunlarisiz, soat 09:00 dan tun yarmigacha tuzganmiz, toki har bir mijozi o'zining tig'iz ish soatlaridan so'ng ham shohona parvarish olishga ulgursin.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* === CONTACT & MAPS SECTION === */}
      <section id="contact" className="py-24 bg-black relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold-400/5 rounded-full filter blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Quick contact card info */}
            <div className="text-left space-y-8">
              <div>
                <span className="block text-xs font-mono font-bold text-gold-400 tracking-[0.2em] uppercase mb-3">ALOQA VA MANZIL</span>
                <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-4">ROYAL STUDIYAGA KELING</h2>
                <div className="w-16 h-1 bg-gold-400 rounded-full" />
              </div>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gold-400/10 border border-gold-400/20 rounded-xl mt-1 text-gold-400 shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase font-mono tracking-wider text-slate-500">Filial Shahri</span>
                    <p className="text-slate-200 text-sm sm:text-base font-medium mt-1">
                      Buxoro shahri, Uzbekistan.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gold-400/10 border border-gold-400/20 rounded-xl mt-1 text-gold-400 shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase font-mono tracking-wider text-slate-500">Aloqa Telefon Raqami</span>
                    <a href="tel:+998934720230" className="block text-slate-200 text-xl font-bold font-mono mt-1 hover:text-gold-400 transition-colors">
                      +998 93 472 02 30
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gold-400/10 border border-gold-400/20 rounded-xl mt-1 text-gold-400 shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs uppercase font-mono tracking-wider text-slate-500">Ish Rejasi Jadvallari</span>
                    <p className="text-slate-200 text-sm sm:text-base font-semibold mt-1">
                      09:00 - 00:00 (Dam olish kunlarisiz, har kuni ochiq)
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-3 pt-4">
                <button
                  onClick={handleCopyAddress}
                  className="px-5 py-3 bg-slate-950 hover:bg-slate-900 border border-gold-400/20 hover:border-gold-400/40 text-xs font-semibold text-slate-300 rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
                >
                  <ClipboardCopy className="h-4 w-4 text-gold-400" />
                  <span>{copied ? "Nusxalandi!" : "Manzilni Nusxalash"}</span>
                </button>

                <a
                  href="tel:+998934720230"
                  className="px-5 py-3 bg-gold-400/15 text-gold-400 hover:bg-gold-400 hover:text-black border border-gold-400/40 text-xs font-bold rounded-lg transition-all text-center flex items-center justify-center space-x-1.5"
                >
                  <span>Qo‘ng’iroq Qilish</span>
                </a>
              </div>
            </div>

            {/* Simulated Luxury High-End Maps Widget Card */}
            <div className="relative rounded-2xl overflow-hidden border border-gold-400/20 shadow-2xl bg-slate-950 flex flex-col justify-end">
              {/* Artistic Grid Wallpaper portraying Buxoro Area */}
              <div className="absolute inset-0 z-0 bg-slate-900 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
              
              {/* Premium dark graphic of a map center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 z-10 bg-gradient-to-t from-black via-black/80 to-black/30">
                <div className="relative p-4 rounded-full bg-gold-400/15 border border-gold-400/30 mb-4 animate-pulse-slow">
                  <MapPin className="h-10 w-10 text-gold-400" />
                  <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full bg-gold-400 border border-black shadow" />
                </div>
                
                <h4 className="text-lg font-serif font-bold text-white tracking-wide">ROYAL BARBER HQ</h4>
                <p className="text-xs text-slate-400 max-w-sm mt-2">
                  Buxoro shahri. Yo‘l bo‘yida maxsus oltin yozuvli peshlavhamiz mavjud.
                </p>

                {/* Simulated navigation coordinates */}
                <div className="mt-6 flex items-center space-x-2.5 bg-black/80 px-4 py-2 rounded-lg border border-slate-900 text-[10px] font-mono text-gold-400">
                  <span>LAT: 39.7747° N</span>
                  <span>•</span>
                  <span>LNG: 64.4131° E</span>
                </div>
              </div>
              
              {/* Overlay with navigation hint */}
              <div className="relative z-20 bg-[#0c0c0c] border-t border-slate-900 p-4 shrink-0 flex items-center justify-between text-xs font-sans">
                <span className="text-slate-400 font-light">Yo‘nalish yoki Lokatsiya:</span>
                <span className="font-bold text-gold-400">Buxoro shahri, markazda</span>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
