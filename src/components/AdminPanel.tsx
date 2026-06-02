import React, { useState, useEffect } from 'react';
import { Barber, Booking, AdminStats, BookingStatus } from '../types';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  UserPlus, 
  Briefcase, 
  Calendar as CalendarIcon, 
  Clock, 
  TrendingUp, 
  Users, 
  Bell, 
  PlusCircle,
  Eye,
  Check,
  Power,
  RefreshCw,
  LogOut,
  Info
} from 'lucide-react';

interface AdminPanelProps {
  barbers: Barber[];
  bookings: Booking[];
  onRefreshData: () => void;
  onLogoutAdmin: () => void;
}

export default function AdminPanel({ barbers, bookings, onRefreshData, onLogoutAdmin }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'barbers' | 'schedules' | 'services'>('overview');
  const [stats, setStats] = useState<AdminStats>({
    totalBookings: 0,
    todayBookings: 0,
    activeBarbers: 0,
    pendingBookings: 0,
    estimatedRevenue: '0 UZS'
  });

  // Assistant barber form state
  const [newBarberName, setNewBarberName] = useState('');
  const [newBarberExp, setNewBarberExp] = useState('Assistant Barber');
  const [newBarberSpecialties, setNewBarberSpecialties] = useState('');
  const [newBarberImage, setNewBarberImage] = useState('');
  const [crudError, setCrudError] = useState<string | null>(null);
  const [crudSuccess, setCrudSuccess] = useState<string | null>(null);
  
  // Hours editor state
  const [editingBarberId, setEditingBarberId] = useState<string>('');
  const [editingHours, setEditingHours] = useState<string[]>([]);

  // Services CRUD form state
  const [servicesList, setServicesList] = useState<any[]>([]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('45 daqiqa');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceIcon, setNewServiceIcon] = useState('Scissors');
  const [newServiceImage, setNewServiceImage] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState<'haircut' | 'beard' | 'other'>('haircut');

  // Deletion confirmation states (workarounds for sandboxed iframe windows where confirm() fails)
  const [deletingServiceId, setDeletingServiceId] = useState<string | null>(null);
  const [deletingBarberId, setDeletingBarberId] = useState<string | null>(null);

  // Edit Service Form state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editServiceName, setEditServiceName] = useState('');
  const [editServicePrice, setEditServicePrice] = useState('');
  const [editServiceDuration, setEditServiceDuration] = useState('45 daqiqa');
  const [editServiceDesc, setEditServiceDesc] = useState('');
  const [editServiceIcon, setEditServiceIcon] = useState('Scissors');
  const [editServiceImage, setEditServiceImage] = useState('');
  const [editServiceCategory, setEditServiceCategory] = useState<'haircut' | 'beard' | 'other'>('haircut');

  // Edit Barber Form state
  const [editingBarberIdState, setEditingBarberIdState] = useState<string | null>(null);
  const [editBarberName, setEditBarberName] = useState('');
  const [editBarberExp, setEditBarberExp] = useState('');
  const [editBarberSpecialties, setEditBarberSpecialties] = useState('');
  const [editBarberImage, setEditBarberImage] = useState('');
  const [editBarberIsActive, setEditBarberIsActive] = useState(true);

  // Calculate local stats on prop updates
  useEffect(() => {
    fetchStats();
    fetchServicesList();
  }, [bookings, barbers]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchServicesList = async () => {
    try {
      const response = await fetch('/api/services');
      if (response.ok) {
        const data = await response.json();
        setServicesList(data || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getBarberRevenue = (barberId: string) => {
    const barberBookings = bookings.filter(b => b.barberId === barberId && (b.status === 'completed' || b.status === 'approved'));
    let total = 0;
    barberBookings.forEach(b => {
      const service = servicesList.find(s => s.id === b.serviceId || s.name === b.serviceName);
      if (service) {
        const priceStr = service.price || '';
        const num = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0;
        total += num;
      } else {
        if (b.serviceName.includes('VIP') || b.serviceName.includes('Ritual')) total += 300000;
        else if (b.serviceName.includes('Soch') || b.serviceName.includes('Haircut')) total += 150000;
        else if (b.serviceName.includes('Soqol') || b.serviceName.includes('Beard')) total += 100000;
        else total += 120000;
      }
    });
    return new Intl.NumberFormat('uz-UZ').format(total) + ' UZS';
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setCrudError(null);
    setCrudSuccess(null);

    if (!newServiceName.trim()) {
      setCrudError('Soch turmagi (xizmat) nomini kiritishingiz shart!');
      return;
    }
    if (!newServicePrice.trim()) {
      setCrudError('Xizmat narxini kiritishingiz shart!');
      return;
    }

    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newServiceName.trim(),
          price: newServicePrice.trim(),
          duration: newServiceDuration,
          description: newServiceDesc.trim() || 'Professional sartaroshlik xizmati',
          iconName: newServiceIcon,
          image: newServiceImage.trim() || undefined,
          category: newServiceCategory
        })
      });

      if (response.ok) {
        setNewServiceName('');
        setNewServicePrice('');
        setNewServiceDesc('');
        setNewServiceIcon('Scissors');
        setNewServiceImage('');
        fetchServicesList();
        onRefreshData();
        setCrudSuccess('Yangi soch turmagi (xizmat) muvaffaqiyatli qo‘shildi!');
         setTimeout(() => setCrudSuccess(null), 3500);
      } else {
        const err = await response.json();
        setCrudError(err.error || 'Xatolik yuz berdi.');
      }
    } catch (e) {
      console.error(e);
      setCrudError('Server bilan aloqa uzildi.');
    }
  };

  const handleDeleteService = async (id: string) => {
    setCrudError(null);
    setCrudSuccess(null);

    try {
      const response = await fetch(`/api/services/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchServicesList();
        onRefreshData();
        setCrudSuccess('Soch turmagi muvaffaqiyatli o‘chirildi.');
        setDeletingServiceId(null);
        setTimeout(() => setCrudSuccess(null), 3500);
      } else {
        const err = await response.json();
        setCrudError(err.error || 'O‘chirish amalga oshmadi.');
      }
    } catch (e) {
      console.error(e);
      setCrudError('Server xatosi yuz berdi.');
    }
  };

  // Update a booking's review status
  const handleUpdateBookingStatus = async (id: string, newStatus: BookingStatus) => {
    try {
      const response = await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        onRefreshData();
        setCrudSuccess(`Buyurtma statusi muvaffaqiyatli saqlandi!`);
        setTimeout(() => setCrudSuccess(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setCrudError('Statusni o‘zgartirishda server xatosi.');
    }
  };

  // Add Assistant Barber
  const handleAddBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    setCrudError(null);
    setCrudSuccess(null);

    if (!newBarberName.trim()) {
      setCrudError('Ism kiritishingiz shart!');
      return;
    }

    try {
      const specs = newBarberSpecialties
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const response = await fetch('/api/barbers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newBarberName.trim(),
          experience: newBarberExp,
          specialties: specs.length > 0 ? specs : undefined,
          image: newBarberImage.trim() || undefined
        })
      });

      if (response.ok) {
        setNewBarberName('');
        setNewBarberSpecialties('');
        setNewBarberExp('Fade Specialist');
        setNewBarberImage('');
        onRefreshData();
        setCrudSuccess('Yangi assistent muvaffaqiyatli qo‘shildi!');
        setTimeout(() => setCrudSuccess(null), 3500);
      } else {
        const err = await response.json();
        setCrudError(err.error || 'Qo‘shishda xatolik yuz berdi.');
      }
    } catch (e) {
      console.error(e);
      setCrudError('Server bilan ulanish uzildi.');
    }
  };

  // Delete Barber
  const handleDeleteBarber = async (id: string) => {
    setCrudError(null);
    setCrudSuccess(null);

    try {
      const response = await fetch(`/api/barbers/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        onRefreshData();
        setCrudSuccess('Sartarosh o‘chirildi.');
        setDeletingBarberId(null);
        setTimeout(() => setCrudSuccess(null), 3000);
      } else {
        const err = await response.json();
        setCrudError(err.error || 'O‘chirish amalga oshmadi.');
      }
    } catch (e) {
      console.error(e);
      setCrudError('Xatolik yuz berdi.');
    }
  };

  // Edit/Update Service helper handlers
  const startEditingService = (service: any) => {
    setEditingServiceId(service.id);
    setEditServiceName(service.name);
    setEditServicePrice(service.price);
    setEditServiceDuration(service.duration);
    setEditServiceDesc(service.description);
    setEditServiceIcon(service.iconName || 'Scissors');
    setEditServiceImage(service.image || '');
    setEditServiceCategory(service.category || 'haircut');
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingServiceId) return;
    setCrudError(null);
    setCrudSuccess(null);

    try {
      const response = await fetch(`/api/services/${editingServiceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editServiceName.trim(),
          price: editServicePrice.trim(),
          duration: editServiceDuration,
          description: editServiceDesc.trim(),
          iconName: editServiceIcon,
          image: editServiceImage.trim() || undefined,
          category: editServiceCategory
        })
      });

      if (response.ok) {
        setEditingServiceId(null);
        fetchServicesList();
        onRefreshData();
        setCrudSuccess('Soch turmagi (xizman) muvaffaqiyatli yangilandi!');
        setTimeout(() => setCrudSuccess(null), 3500);
      } else {
        const err = await response.json();
        setCrudError(err.error || 'Xatolik yuz berdi.');
      }
    } catch (e) {
      console.error(e);
      setCrudError('Server bilan aloqa uzildi.');
    }
  };

  // Edit/Update Barber helper handlers
  const startEditingBarber = (barber: Barber) => {
    setEditingBarberIdState(barber.id);
    setEditBarberName(barber.name);
    setEditBarberExp(barber.experience);
    setEditBarberSpecialties(barber.specialties.join(', '));
    setEditBarberImage(barber.image || '');
    setEditBarberIsActive(barber.isActive);
  };

  const handleUpdateBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBarberIdState) return;
    setCrudError(null);
    setCrudSuccess(null);

    try {
      const response = await fetch(`/api/barbers/${editingBarberIdState}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editBarberName.trim(),
          experience: editBarberExp.trim(),
          specialties: editBarberSpecialties.split(',').map(s => s.trim()).filter(Boolean),
          image: editBarberImage.trim() || undefined,
          isActive: editBarberIsActive
        })
      });

      if (response.ok) {
        setEditingBarberIdState(null);
        onRefreshData();
        setCrudSuccess('Sartarosh ma’lumotlari muvaffaqiyatli yangilandi!');
        setTimeout(() => setCrudSuccess(null), 3500);
      } else {
        const err = await response.json();
        setCrudError(err.error || 'Xatolik yuz berdi.');
      }
    } catch (e) {
      console.error(e);
      setCrudError('Server bilan aloqa uzildi.');
    }
  };

  // Update working hours for a barber
  const handleToggleWorkHour = (hour: string) => {
    if (editingHours.includes(hour)) {
      setEditingHours(editingHours.filter(h => h !== hour));
    } else {
      setEditingHours([...editingHours, hour].sort()); // sort timings cleanly
    }
  };

  const handleSaveBarberHours = async () => {
    if (!editingBarberId) return;
    setCrudError(null);
    setCrudSuccess(null);

    try {
      const response = await fetch(`/api/barbers/${editingBarberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workHours: editingHours })
      });

      if (response.ok) {
        onRefreshData();
        setEditingBarberId('');
        setCrudSuccess('Sartarosh ish vaqti muvaffaqiyatli yangilandi!');
        setTimeout(() => setCrudSuccess(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setCrudError('Jadvalni saqlashda muammo.');
    }
  };

  const startEditingHoursFor = (barber: Barber) => {
    setEditingBarberId(barber.id);
    setEditingHours(barber.workHours);
  };

  // Helper date parsing for daily schedules
  const todayStr = new Date().toISOString().split('T')[0];
  const sortedBookings = [...bookings].sort((a,b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="min-h-screen bg-black pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header and Logout Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-950 p-6 rounded-2xl border border-gold-400/20 shadow-xl space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gold-400/10 border border-gold-400/30 rounded-xl text-gold-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-[10px] uppercase font-mono tracking-widest text-[#D4AF37]">Admin Boshqaruv</span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">ROYAL BARBER DASHBOARD</h2>
            </div>
          </div>

          <div className="flex items-center space-x-3 self-center sm:self-auto w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                onRefreshData();
                fetchStats();
              }}
              className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 hover:text-gold-400"
              title="Ma'lumotlarni yangilash"
            >
              <RefreshCw className="h-4 w-4" />
            </button>

            <button
              onClick={onLogoutAdmin}
              className="px-4 py-2.5 bg-red-950/20 text-red-400 hover:bg-red-400 hover:text-black border border-red-900/40 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition-all"
            >
              <LogOut className="h-4 w-4" />
              <span>Chiqish</span>
            </button>
          </div>
        </div>

        {/* Display Operation Toasts info inside panels */}
        {crudError && (
          <div className="p-4 bg-red-950/40 border border-red-500/30 rounded-xl text-red-200 text-xs sm:text-sm flex items-start space-x-2 animate-fade-in">
            <Info className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <span>{crudError}</span>
          </div>
        )}
        {crudSuccess && (
          <div className="p-4 bg-green-950/40 border border-green-500/30 rounded-xl text-green-200 text-xs sm:text-sm flex items-start space-x-2 animate-fade-in">
            <CheckCircle className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
            <span>{crudSuccess}</span>
          </div>
        )}

        {/* Dashboard Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 relative overflow-hidden">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">Jami Band Qilinganlar</span>
            <span className="block text-2xl sm:text-3xl font-bold font-serif text-white mt-1">{stats.totalBookings} Ta</span>
            <div className="absolute top-4 right-4 text-slate-700 font-bold opacity-30">
              <TrendingUp className="h-6 w-6 text-gold-400" />
            </div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 relative overflow-hidden">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">Bugungi Uchrashuvlar</span>
            <span className="block text-2xl sm:text-3xl font-serif font-bold text-gold-400 mt-1">{stats.todayBookings} Ta</span>
            <div className="absolute top-4 right-4 text-slate-700 font-bold opacity-30">
              <CalendarIcon className="h-6 w-6 text-gold-400" />
            </div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 relative overflow-hidden">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">Kutilayotganlar</span>
            <span className="block text-2xl sm:text-3xl font-serif font-bold text-amber-500 mt-1">{stats.pendingBookings} Ta</span>
            <div className="absolute top-4 right-4 text-slate-700 font-bold opacity-30">
              <Bell className="h-6 w-6 text-amber-400" />
            </div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 relative overflow-hidden">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500">Faol Sartaroshlar</span>
            <span className="block text-2xl sm:text-3xl font-serif font-bold text-white mt-1">{stats.activeBarbers} Ustalar</span>
            <div className="absolute top-4 right-4 text-slate-700 font-bold opacity-30">
              <Users className="h-6 w-6 text-gold-400" />
            </div>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-900 col-span-2 lg:col-span-1 relative overflow-hidden">
            <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold text-gold-400">Taxminiy tushum</span>
            <span className="block text-xl sm:text-2xl font-bold text-green-400 mt-1 truncate">{stats.estimatedRevenue}</span>
            <div className="text-[9px] text-slate-500 mt-1">Tasdiqlangan/Tugallanganlardan</div>
          </div>

        </div>

        {/* Tab Buttons Selection Control */}
        <div className="flex border-b border-slate-900 pb-px overflow-x-auto space-x-6 scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 text-xs font-mono uppercase tracking-widest font-bold box-border min-w-32 text-center transition-all cursor-pointer ${
              activeTab === 'overview' 
                ? 'border-b-2 border-gold-400 text-gold-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Umumiy Ko‘rinish
          </button>
          
          <button
            onClick={() => setActiveTab('bookings')}
            className={`py-3.5 text-xs font-mono uppercase tracking-widest font-bold box-border min-w-32 text-center transition-all cursor-pointer ${
              activeTab === 'bookings' 
                ? 'border-b-2 border-gold-400 text-gold-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Buyurtmalar Ro‘yxati
          </button>

          <button
            onClick={() => setActiveTab('barbers')}
            className={`py-3.5 text-xs font-mono uppercase tracking-widest font-bold box-border min-w-32 text-center transition-all cursor-pointer ${
              activeTab === 'barbers' 
                ? 'border-b-2 border-gold-400 text-gold-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Ustalar (CRUD)
          </button>

          <button
            onClick={() => {
              setActiveTab('schedules');
              if (barbers.length > 0 && !editingBarberId) {
                startEditingHoursFor(barbers[0]);
              }
            }}
            className={`py-3.5 text-xs font-mono uppercase tracking-widest font-bold box-border min-w-32 text-center transition-all cursor-pointer ${
              activeTab === 'schedules' 
                ? 'border-b-2 border-gold-400 text-gold-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Jadvallarni sozlash
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`py-3.5 text-xs font-mono uppercase tracking-widest font-bold box-border min-w-32 text-center transition-all cursor-pointer ${
              activeTab === 'services' 
                ? 'border-b-2 border-gold-400 text-gold-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Soch Turmaklari (CRUD)
          </button>
        </div>

        {/* === TABS CONTENT === */}

        {/* 1. OVERVIEW GRAPHICAL CALENDAR & TODAY'S LISTS */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 justify-items-stretch animate-fade-in">
            
            {/* Visual Today Grid schedule calendar */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold-400 mb-4 flex items-center space-x-1.5">
                  <Clock className="h-4 w-4" />
                  <span>Bugungi kun uchrashuvlari ({todayStr})</span>
                </h3>

                <div className="space-y-3.5">
                  {bookings.filter(b => b.date === todayStr).length === 0 ? (
                    <p className="text-slate-500 text-xs italic py-8 text-center bg-slate-950/40 rounded border border-slate-900/40">
                      Bugun uchun hech qanday bron kiritilmagan.
                    </p>
                  ) : (
                    bookings
                      .filter(b => b.date === todayStr)
                      .sort((a,b) => a.time.localeCompare(b.time))
                      .map((bk) => (
                        <div key={bk.id} className="p-4 rounded-xl bg-black border border-slate-900 flex justify-between items-center text-xs">
                          <div className="flex items-center space-x-3.5">
                            <span className="font-mono text-xs font-bold text-gold-400 bg-gold-400/10 px-2.5 py-1 rounded border border-gold-400/20">{bk.time}</span>
                            <div>
                              <span className="block font-bold text-white text-sm">{bk.fullName}</span>
                              <span className="block text-slate-400 text-[11px] mt-0.5">{bk.phone} • <span className="text-gold-200">{bk.serviceName}</span></span>
                            </div>
                          </div>

                          <div className="text-right flex items-center space-x-2">
                            <span className="block font-mono text-[9px] px-2 py-0.5 rounded text-slate-400 shrink-0">Ustasi: {bk.barberName}</span>
                            <span className={`block text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
                              bk.status === 'approved' ? 'bg-green-950 text-green-400' :
                              bk.status === 'pending' ? 'bg-amber-950 text-amber-500 animate-pulse' :
                              bk.status === 'completed' ? 'bg-slate-900 text-slate-400' : 'bg-red-950 text-red-400'
                            }`}>
                              {bk.status}
                            </span>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>

            {/* Side Quick Actions panel */}
            <div className="space-y-6">
              
              {/* Working Hours Summary card */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
                <h3 className="text-xs uppercase font-mono tracking-widest text-[#D4AF37] mb-3">Tizim holati</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between border-b border-slate-900 pb-2 text-xs">
                    <span className="text-slate-400">Ish vaqti:</span>
                    <span className="font-bold text-white">09:00 - 00:00</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2 text-xs">
                    <span className="text-slate-400">Dam olish kunlari:</span>
                    <span className="font-bold text-gold-400">Dam olmasdan</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2 text-xs">
                    <span className="text-slate-400">Aloqa telefoni:</span>
                    <span className="font-bold text-white">+998934720230</span>
                  </div>
                  <div className="flex justify-between pt-1 text-xs">
                    <span className="text-slate-400">Shahar:</span>
                    <span className="font-mono text-gold-400">Buxoro shahri</span>
                  </div>
                </div>
              </div>

              {/* Instant Status Counter Summary Widget */}
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
                <h3 className="text-xs uppercase font-mono tracking-widest text-slate-400 mb-3">Ayrboshlash tushumlari</h3>
                <ul className="space-y-2 text-xs font-mono">
                  <li className="flex justify-between">
                    <span className="text-slate-500">Kutilayotganlar:</span>
                    <span className="text-amber-500 font-bold">{bookings.filter(b => b.status === 'pending').length} Ta</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate-500">Tasdiqlanganlar:</span>
                    <span className="text-green-400 font-bold">{bookings.filter(b => b.status === 'approved').length} Ta</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate-500">Tugallanganlar:</span>
                    <span className="text-slate-400 font-bold">{bookings.filter(b => b.status === 'completed').length} Ta</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate-500">Rad etilganlar:</span>
                    <span className="text-red-400 font-bold">{bookings.filter(b => b.status === 'rejected').length} Ta</span>
                  </li>
                </ul>
              </div>

            </div>

          </div>
        )}

        {/* 2. DETAILED BOOKINGS LIST WITH ACTION HANDLERS */}
        {activeTab === 'bookings' && (
          <div className="space-y-4 animate-fade-in bg-slate-950 p-6 rounded-2xl border border-slate-900">
            <h3 className="text-base font-serif font-bold text-white mb-4">Muttasil Buyurtmalar Tahriri</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-900 text-[10px] uppercase font-mono tracking-widest text-slate-500">
                    <th className="py-3 px-4">Mijoz</th>
                    <th className="py-3 px-4">Telefon</th>
                    <th className="py-3 px-4">Xizmat darsligi</th>
                    <th className="py-3 px-4">Sartarosh</th>
                    <th className="py-3 px-4">Sana & Vaqt</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {sortedBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-500 italic">
                        Uchrashuv bronlari hali mavjud emas...
                      </td>
                    </tr>
                  ) : (
                    sortedBookings.map((bk) => (
                      <tr key={bk.id} className="hover:bg-slate-900/30 transition-colors">
                        <td className="py-4 px-4 font-bold text-white">{bk.fullName}</td>
                        <td className="py-4 px-4 font-mono text-slate-300">{bk.phone}</td>
                        <td className="py-4 px-4 text-slate-300 font-medium">{bk.serviceName}</td>
                        <td className="py-4 px-4 text-slate-400">{bk.barberName}</td>
                        <td className="py-4 px-4">
                          <span className="block text-white font-semibold">{bk.date}</span>
                          <span className="block text-[10px] text-gold-400 font-mono mt-0.5">{bk.time}</span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block text-[9px] uppercase font-mono font-bold px-2 py-1 rounded-md ${
                            bk.status === 'approved' ? 'bg-green-950 text-green-400 border border-green-500/10' :
                            bk.status === 'pending' ? 'bg-amber-950 text-amber-500 border border-amber-500/10' :
                            bk.status === 'completed' ? 'bg-slate-900 text-slate-400 border border-slate-800' :
                            'bg-red-950 text-red-400 border border-red-500/10'
                          }`}>
                            {bk.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            {bk.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleUpdateBookingStatus(bk.id, 'approved')}
                                  className="p-1 px-2.5 bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-black rounded border border-green-500/20 text-[10px] font-bold transition-all cursor-pointer"
                                  title="Rozilik berish (Tasdiqlash)"
                                >
                                  Tasdiqlash
                                </button>
                                <button
                                  onClick={() => handleUpdateBookingStatus(bk.id, 'rejected')}
                                  className="p-1 px-2.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-black rounded border border-red-500/20 text-[10px] font-bold transition-all cursor-pointer"
                                  title="Rad Etish"
                                >
                                  Rad etish
                                </button>
                              </>
                            )}

                            {bk.status === 'approved' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(bk.id, 'completed')}
                                className="p-1 px-2.5 bg-indigo-505/10 bg-slate-905 hover:bg-gold-400 text-gold-400 hover:text-black border border-gold-400/20 rounded text-[10px] font-bold transition-all cursor-pointer"
                                title="Uchrashuv yakunlangani haqida belgilash"
                              >
                                Yakunlash
                              </button>
                            )}

                            {(bk.status === 'completed' || bk.status === 'rejected') && (
                              <span className="text-[10px] text-slate-600 italic">Yopilgan</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. ASSISTANT BARBERS CRUD WORKSPACE */}
        {activeTab === 'barbers' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start animate-fade-in">
            
            {/* Create Barber Form panel */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold-400 mb-6 flex items-center space-x-1.5">
                <UserPlus className="h-4.5 w-4.5" />
                <span>Yangi Assistent Sartarosh</span>
              </h3>

              <form onSubmit={handleAddBarber} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block text-slate-400 font-mono text-xs uppercase mb-1">ISM-SHARIFI (FullName): *</label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: Sardor Aliyev"
                    value={newBarberName}
                    onChange={(e) => setNewBarberName(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/40 rounded-lg px-3.5 py-2.5 text-white placeholder-slate-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-xs uppercase mb-1">MUTAXASSISLIGI / BIO: *</label>
                  <select
                    value={newBarberExp}
                    onChange={(e) => setNewBarberExp(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/40 rounded-lg px-3 py-2.5 text-white focus:outline-none"
                  >
                    <option value="Senior Barber">Senior Barber</option>
                    <option value="Assistant Barber">Assistant Barber</option>
                    <option value="Fade Specialist">Fade Specialist</option>
                    <option value="Beard Expert">Beard Expert</option>
                    <option value="Grooming Stylist">Grooming Stylist</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-xs uppercase mb-1">
                    Yo‘nalishlari (Vergullar bilan ajrating):
                  </label>
                  <input
                    type="text"
                    placeholder="Drop Fade, Beard Sculpting, Hot Shave"
                    value={newBarberSpecialties}
                    onChange={(e) => setNewBarberSpecialties(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/40 rounded-lg px-3.5 py-2.5 text-white placeholder-slate-700 focus:outline-none"
                  />
                  <span className="block text-[10px] text-slate-500 font-mono mt-1">
                    * Bo‘sh qolsa, standart xizmat turlari biriktiriladi.
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 font-mono text-xs uppercase mb-1">RASM MANZILI (Image URL):</label>
                  <input
                    type="url"
                    placeholder="Sartarosh rasmiga havola (URL)..."
                    value={newBarberImage}
                    onChange={(e) => setNewBarberImage(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/40 rounded-lg px-3.5 py-2.5 text-white placeholder-slate-700 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <button
                      type="button"
                      onClick={() => setNewBarberImage('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80')}
                      className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-800 cursor-pointer"
                    >
                      Ayol Stilist
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewBarberImage('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80')}
                      className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-800 cursor-pointer"
                    >
                      Yosh Erkak Sartarosh
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewBarberImage('https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80')}
                      className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-800 cursor-pointer"
                    >
                      Katta Master
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gold-400 hover:bg-gold-300 text-black font-serif font-bold text-xs rounded-lg transition-all shadow-md active:scale-95 cursor-pointer text-center"
                >
                  Assistentni Tizimga Qo‘shish
                </button>
              </form>
            </div>

            {/* List and manage existing barbers */}
            <div className="lg:col-span-2 bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-4">
              <h3 className="text-base font-serif font-bold text-white mb-2">Amaldagi Jamoa Ro‘yxati</h3>

              <div className="space-y-4">
                {barbers.map((barber) => (
                  <div 
                    key={barber.id} 
                    className="p-4 rounded-xl bg-black border border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
                  >
                    <div className="flex items-center space-x-3.5">
                      <img 
                        src={barber.image || 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80'} 
                        alt={barber.name} 
                        className="h-12 w-12 rounded-lg object-cover border border-slate-800 shrink-0 bg-slate-900"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-base leading-none">{barber.name}</span>
                          {barber.isMainBarber ? (
                            <span className="px-1.5 py-0.5 bg-gold-400 text-black text-[8px] font-bold font-mono uppercase rounded">
                              Main Owner
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-slate-900 text-slate-400 text-[8px] font-mono rounded">
                              Assistent
                            </span>
                          )}
                        </div>
                        <span className="block text-gold-400 text-xs font-mono mt-1">{barber.experience}</span>
                        
                        {/* Barber revenue & total bookings */}
                        <div className="flex items-center space-x-3.5 mt-2 bg-slate-900/65 p-2 rounded-lg border border-slate-900/80 max-w-fit">
                          <div className="text-left text-xs-force">
                            <span className="block text-[8px] font-mono text-slate-500 uppercase">Daromad (Tushum)</span>
                            <span className="text-xs font-semibold text-gold-300 font-mono">{getBarberRevenue(barber.id)}</span>
                          </div>
                          <div className="w-px h-6 bg-slate-800" />
                          <div className="text-left text-xs-force">
                            <span className="block text-[8px] font-mono text-slate-500 uppercase">Buyurtmalar</span>
                            <span className="text-xs font-semibold text-slate-300 font-mono">
                              {bookings.filter(b => b.barberId === barber.id && (b.status === 'completed' || b.status === 'approved')).length} ta
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1 mt-2">
                          {barber.specialties.map((spec, i) => (
                            <span key={i} className="text-[9px] px-1.5 py-0.5 bg-slate-950 border border-slate-900 text-slate-400 rounded">
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Barber Action details row */}
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-900">
                      <button
                        onClick={() => startEditingHoursFor(barber)}
                        type="button"
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 text-[10px] font-semibold transition-all cursor-pointer"
                      >
                        Jadval tahriri
                      </button>

                      <button
                        onClick={() => startEditingBarber(barber)}
                        type="button"
                        className="px-3 py-1.5 bg-gold-400/10 hover:bg-gold-400 text-gold-400 hover:text-black rounded border border-gold-400/20 text-[10px] font-semibold transition-all cursor-pointer"
                      >
                        Tahrirlash
                      </button>

                      {barber.isMainBarber ? (
                        <span className="text-[10px] text-slate-500 italic px-2">Asosiy usta</span>
                      ) : (
                        <>
                          {deletingBarberId === barber.id ? (
                            <div className="flex items-center space-x-1.5 bg-red-950/20 p-1.5 rounded border border-red-900/40">
                              <span className="text-[9px] text-red-400 px-1 font-mono">Ishonchingiz komilmi?</span>
                              <button
                                onClick={() => handleDeleteBarber(barber.id)}
                                type="button"
                                className="px-1.5 py-0.5 bg-red-500 hover:bg-red-600 text-white text-[9px] font-bold rounded cursor-pointer"
                              >
                                Ha
                              </button>
                              <button
                                onClick={() => setDeletingBarberId(null)}
                                type="button"
                                className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-750 text-slate-300 text-[9px] font-bold rounded cursor-pointer"
                              >
                                Yo‘q
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setDeletingBarberId(barber.id);
                                setDeletingServiceId(null);
                              }}
                              type="button"
                              className="p-1.5 px-2.5 bg-red-950/20 hover:bg-red-400 text-red-400 hover:text-black hover:border-red-400 border border-red-900/40 rounded transition-all cursor-pointer flex items-center space-x-1"
                              title="Sartaroshni butunlay tizimdan o‘chirish"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>O‘chirish</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* 4. SET TIME AVAILABILITY GRIDS PER BARBER */}
        {activeTab === 'schedules' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 animate-fade-in space-y-6">
            
            <div className="border-b border-slate-900 pb-4">
              <h3 className="text-base font-serif font-bold text-white">Sartaroshlar Ish Jadvalini Boshqarish</h3>
              <p className="text-xs text-slate-400 mt-1">Har bir sartaroshning joriy ish kunidagi vaqt slotlarini yoqing yoki o‘chiring.</p>
            </div>

            {/* Select active barber */}
            <div className="flex flex-wrap gap-2">
              {barbers.map((b) => (
                <button
                  key={b.id}
                  onClick={() => startEditingHoursFor(b)}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    editingBarberId === b.id 
                      ? 'bg-gold-400 text-black border-gold-400 font-bold' 
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>

            {/* Timings Editing Block */}
            {editingBarberId && (
              <div className="p-6 bg-black rounded-xl border border-slate-900 space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4.5 w-4.5 text-gold-400" />
                    <span className="text-sm font-bold text-white">
                      {barbers.find(b => b.id === editingBarberId)?.name} usta vaqtlari
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    Ochiq: {editingHours.length} ta slot
                  </span>
                </div>

                {/* Grid of full hour options Open 09:00 - 00:00 */}
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
                  {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'].map((hour) => {
                    const isSelected = editingHours.includes(hour);
                    return (
                      <button
                        key={hour}
                        onClick={() => handleToggleWorkHour(hour)}
                        type="button"
                        className={`py-2 rounded-lg text-xs font-mono font-bold border transition-all text-center cursor-pointer ${
                          isSelected 
                            ? 'bg-gold-400/10 border-gold-400 text-gold-400' 
                            : 'bg-[#050505] border-slate-900 text-slate-500 hover:border-slate-800'
                        }`}
                      >
                        <span className="block">{hour}</span>
                        <span className={`block mt-0.5 text-[8px] uppercase tracking-wide font-mono ${isSelected ? 'text-gold-400' : 'text-slate-650'}`}>
                          {isSelected ? 'Ochiq' : 'Yopiq'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-900 flex justify-end">
                  <button
                    onClick={handleSaveBarberHours}
                    disabled={editingHours.length === 0}
                    className="px-6 py-2.5 bg-gold-400 hover:bg-gold-300 text-black font-semibold text-xs font-sans rounded-lg transition-all active:scale-95 disabled:opacity-40 cursor-pointer"
                  >
                    Hozirgi Jadvalni Saqlash
                  </button>
                </div>

              </div>
            )}

          </div>
        )}

        {/* 5. SERVICES / HAIRSTYLES (CRUD) MANAGEMENT */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 justify-items-stretch animate-fade-in">
            
            {/* Add Service Form (1 part) */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 space-y-6 h-fit text-left">
              <div className="border-b border-slate-900 pb-3">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold-400 flex items-center space-x-2">
                  <PlusCircle className="h-4.5 w-4.5" />
                  <span>YANGI SOCH TURMAGI QO‘SHISH</span>
                </h3>
              </div>

              <form onSubmit={handleAddService} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">Xizmat (soch turmagi) Nomi</label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: Royal Maxsus Fade"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">Kategoriya / Turkum</label>
                  <select
                    value={newServiceCategory}
                    onChange={(e) => setNewServiceCategory(e.target.value as any)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="haircut">Soch Turmaklari (Haircuts)</option>
                    <option value="beard">Soqol Turmaklari (Beard Styles)</option>
                    <option value="other">Boshqa xizmatlar (Bosh yuvish, Massaj, Detox)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">Xizmat Narxi</label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: 130,000 UZS"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">Davomiyligi (Kutiladigan vaqt)</label>
                  <select
                    value={newServiceDuration}
                    onChange={(e) => setNewServiceDuration(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="30 daqiqa">30 Daqiqa</option>
                    <option value="45 daqiqa">45 Daqiqa</option>
                    <option value="60 daqiqa">60 Daqiqa</option>
                    <option value="90 daqiqa">90 Daqiqa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">Xizmat belgisi (Icon)</label>
                  <select
                    value={newServiceIcon}
                    onChange={(e) => setNewServiceIcon(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="Scissors">Qaychi (Scissors)</option>
                    <option value="Flame">Olov (Flame)</option>
                    <option value="Sparkles">Yulduzlar (Sparkles)</option>
                    <option value="Smile">Tabassum (Smile)</option>
                    <option value="Award">Mukofot (Award)</option>
                    <option value="Compass">Kompas (Compass)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">Xizmat uchun tavsif / ma’lumot</label>
                  <textarea
                    rows={2}
                    placeholder="Soch turmagi haqida mufassal ma’lumot..."
                    value={newServiceDesc}
                    onChange={(e) => setNewServiceDesc(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1 text-left">SOCh TURMAGI RASMI (IMAGE URL)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/... yoki quyidagi tayyorlaridan tanlang"
                    value={newServiceImage}
                    onChange={(e) => setNewServiceImage(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none mb-2"
                  />
                  <span className="block text-[10px] text-slate-400 font-mono mb-2">Eng mashhur soch turlari (Tanlang va avto-to‘ldiring):</span>
                  <div className="grid grid-cols-2 gap-1 bg-[#030303] p-1.5 rounded-lg border border-slate-900">
                    <button
                      type="button"
                      onClick={() => {
                        setNewServiceName('Buzz Cut Ultra');
                        setNewServicePrice('120,000 UZS');
                        setNewServiceDesc("Burchaklari o'ta aniq kesilgan va bosh shakliga ideal tushadigan klassik Buzz Cut turmagi.");
                        setNewServiceImage('https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80');
                      }}
                      className="text-[10px] text-left hover:text-gold-400 bg-slate-950 p-1 rounded border border-slate-900 truncate hover:border-gold-400/20 cursor-pointer"
                    >
                      ✂️ Buzz Cut
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewServiceName('Old Money Wave');
                        setNewServicePrice('160,000 UZS');
                        setNewServiceDesc("Aristokratik tarzda shakllantirilgan, orqa tomoni uzunroq va sochga chiroyli hajm beradigan Old Money turmagi.");
                        setNewServiceImage('https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80');
                      }}
                      className="text-[10px] text-left hover:text-gold-400 bg-slate-950 p-1 rounded border border-slate-900 truncate hover:border-gold-400/20 cursor-pointer"
                    >
                      ✂️ Old Money
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewServiceName('Crew Cut Classic');
                        setNewServicePrice('100,000 UZS');
                        setNewServiceDesc("Sportcha va rasmiy uslubni o'zida birlashtirgan, parvarishi oson va doimo chiroyli turadigan Crew Cut.");
                        setNewServiceImage('https://images.unsplash.com/photo-1605497746444-ac9db453f4a6?auto=format&fit=crop&w=600&q=80');
                      }}
                      className="text-[10px] text-left hover:text-gold-400 bg-slate-950 p-1 rounded border border-slate-900 truncate hover:border-gold-400/20 cursor-pointer"
                    >
                      ✂️ Crew Cut
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewServiceName('Wolf Cut Shaggy');
                        setNewServicePrice('180,000 UZS');
                        setNewServiceDesc("O'ziga xos uslubni istovchilar uchun ko'p qatlamli, hajmli va dinamik Wolf Cut.");
                        setNewServiceImage('https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80');
                      }}
                      className="text-[10px] text-left hover:text-gold-400 bg-slate-950 p-1 rounded border border-slate-900 truncate hover:border-gold-400/20 cursor-pointer"
                    >
                      ✂️ Wolf Cut
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewServiceName('Textured Fringe');
                        setNewServicePrice('130,000 UZS');
                        setNewServiceDesc("Old qismi teksturali qilib qatlamlangan, peshonaga bejirim tushadigan va styling qilish qulay bo'lgan zamonaviy turmak.");
                        setNewServiceImage('https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=600&q=80');
                      }}
                      className="text-[10px] text-left hover:text-gold-400 bg-slate-950 p-1 rounded border border-slate-900 truncate hover:border-gold-400/20 cursor-pointer"
                    >
                      ✂️ Textured Fringe
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewServiceName('French Crop Premium');
                        setNewServicePrice('140,000 UZS');
                        setNewServiceDesc("Tekis qisqa portlash peshona va yonbosh qismlarda chuqur teri fade bilan chizilgan chiziqli o'ta zamonaviy soch turmagi.");
                        setNewServiceImage('https://images.unsplash.com/photo-1512864084360-7c0c4d0a0845?auto=format&fit=crop&w=600&q=80');
                      }}
                      className="text-[10px] text-left hover:text-gold-400 bg-slate-950 p-1 rounded border border-slate-900 truncate hover:border-gold-400/20 cursor-pointer"
                    >
                      ✂️ French Crop
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gold-400 hover:bg-gold-300 text-black font-semibold text-xs rounded-xl transition-all font-sans cursor-pointer shadow-lg shadow-gold-400/5"
                >
                  Yangi Xizmatni Qo‘shish
                </button>
              </form>
            </div>

            {/* Services List Table (2 parts) */}
            <div className="lg:col-span-2 space-y-4 text-left">
              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold-400 mb-4 text-left">
                  MAVJUD BO‘LGAN BARChA XIZMATLAR RO‘YXATI
                </h3>

                <div className="space-y-6">
                  {servicesList.length === 0 ? (
                    <p className="text-slate-500 text-xs italic py-8 text-center bg-black/40 rounded border border-slate-900/40">
                      Hech qanday soch turmagi (xizmati) mavjud emas. Yuqoridagi formadan yangisini qo'shing.
                    </p>
                  ) : (
                    (['haircut', 'beard', 'other'] as const).map((cat) => {
                      const filtered = servicesList.filter(s => (s.category || 'haircut') === cat);
                      if (filtered.length === 0) return null;

                      const catTitle = cat === 'haircut' ? '✂️ SOCH TURMAKLARI (HAIRCUTS)' :
                                       cat === 'beard' ? '🧔 SOQOL TURMAKLARI (BEARD STYLES)' :
                                       '💆 BOSHQA XIZMATLAR (MASSAGE & TREATMENTS)';

                      return (
                        <div key={cat} className="space-y-3">
                          <h4 className="text-[11px] font-mono font-bold tracking-widest text-gold-400 bg-slate-900/40 py-1.5 px-3 rounded-lg border border-slate-900/60 uppercase">
                            {catTitle} ({filtered.length})
                          </h4>
                          
                          <div className="space-y-3">
                            {filtered.map((service) => (
                              <div 
                                key={service.id} 
                                className="p-5 bg-black rounded-xl border border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-gold-400/30 transition-all duration-300"
                              >
                                <div className="flex items-start space-x-3.5 text-left">
                                  {service.image && (
                                    <img 
                                      src={service.image} 
                                      alt={service.name} 
                                      className="w-14 h-14 rounded-lg object-cover border border-slate-900/60 shrink-0 bg-slate-900"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                  <div className="space-y-1">
                                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                                      <span className="text-slate-300 font-bold text-sm sm:text-base">{service.name}</span>
                                      <span className="px-2 py-0.5 bg-gold-400/10 border border-gold-400/30 text-[9px] text-gold-400 uppercase rounded font-mono">
                                        {service.duration}
                                      </span>
                                    </div>
                                    <p className="text-slate-500 font-light text-xs sm:text-sm leading-relaxed">{service.description}</p>
                                    <div className="text-[10px] text-slate-400 font-mono text-left">
                                      Belgi: <span className="text-gold-400">{service.iconName}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 shrink-0 border-t sm:border-0 pt-3 sm:pt-0 border-slate-900 text-left">
                                  <div>
                                    <span className="block text-[8px] uppercase font-mono text-slate-600 text-left">Xizmat narxi</span>
                                    <span className="text-gold-400 font-bold font-serif text-base">{service.price}</span>
                                  </div>

                                  <div className="flex items-center space-x-2">
                                    <button
                                      onClick={() => startEditingService(service)}
                                      type="button"
                                      className="p-2 px-3 bg-gold-400/10 hover:bg-gold-400 text-gold-400 hover:text-black border border-gold-400/20 rounded-lg transition-all cursor-pointer text-xs font-semibold"
                                      title="Xizmatni tahrirlash"
                                    >
                                      Tahrirlash
                                    </button>

                                    {deletingServiceId === service.id ? (
                                      <div className="flex items-center space-x-1 border border-red-900/50 bg-red-950/20 p-1.5 rounded-lg">
                                        <span className="text-[9px] text-red-400 px-1 font-mono">O‘chirilsinmi?</span>
                                        <button
                                          onClick={() => handleDeleteService(service.id)}
                                          type="button"
                                          className="px-1.5 py-0.5 bg-red-500 hover:bg-red-600 text-white text-[9px] font-bold rounded"
                                        >
                                          Ha
                                        </button>
                                        <button
                                          onClick={() => setDeletingServiceId(null)}
                                          type="button"
                                          className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-755 text-slate-300 text-[9px] font-bold rounded"
                                        >
                                          Yo‘q
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => {
                                          setDeletingServiceId(service.id);
                                          setDeletingBarberId(null);
                                        }}
                                        type="button"
                                        className="p-2 px-3 bg-red-950/25 hover:bg-red-400 text-red-400 hover:text-black hover:border-red-400 border border-red-900/40 rounded-lg transition-all cursor-pointer flex items-center space-x-1"
                                        title="Xizmatni o'chirish"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                        <span className="text-xs">O‘chirish</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Service Edit Custom Overlay Modal */}
        {editingServiceId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in text-left">
            <div className="w-full max-w-xl bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2 text-left">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold-400">XIZMATNI TAHRIRLASH</h3>
                <button
                  type="button"
                  onClick={() => setEditingServiceId(null)}
                  className="text-slate-400 hover:text-white font-mono text-sm cursor-pointer"
                >
                  Yopish [X]
                </button>
              </div>

              <form onSubmit={handleUpdateService} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Xizmat Nomi</label>
                  <input
                    type="text"
                    required
                    value={editServiceName}
                    onChange={(e) => setEditServiceName(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Kategoriya / Turkum</label>
                  <select
                    value={editServiceCategory}
                    onChange={(e) => setEditServiceCategory(e.target.value as any)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="haircut">Soch Turmaklari (Haircuts)</option>
                    <option value="beard">Soqol Turmaklari (Beard Styles)</option>
                    <option value="other">Boshqa xizmatlar (Massaj, Bosh yuvish, etc.)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Xizmat Narxi</label>
                  <input
                    type="text"
                    required
                    value={editServicePrice}
                    onChange={(e) => setEditServicePrice(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Davomiyligi (Kutiladigan vaqt)</label>
                  <select
                    value={editServiceDuration}
                    onChange={(e) => setEditServiceDuration(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="30 daqiqa">30 Daqiqa</option>
                    <option value="45 daqiqa">45 Daqiqa</option>
                    <option value="60 daqiqa">60 Daqiqa</option>
                    <option value="90 daqiqa">90 Daqiqa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Xizmat belgisi (Icon)</label>
                  <select
                    value={editServiceIcon}
                    onChange={(e) => setEditServiceIcon(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="Scissors">Qaychi (Scissors)</option>
                    <option value="Flame">Olov (Flame)</option>
                    <option value="Sparkles">Yulduzlar (Sparkles)</option>
                    <option value="Smile">Tabassum (Smile)</option>
                    <option value="Award">Mukofot (Award)</option>
                    <option value="Compass">Kompas (Compass)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Xizmat tavsifi</label>
                  <textarea
                    rows={2}
                    value={editServiceDesc}
                    onChange={(e) => setEditServiceDesc(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Xizmat Rasmi (URL)</label>
                  <input
                    type="url"
                    value={editServiceImage}
                    onChange={(e) => setEditServiceImage(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-gold-400 hover:bg-gold-300 text-black font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Saqlash / Yangilash
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingServiceId(null)}
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs text-center cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Barber Edit Custom Overlay Modal */}
        {editingBarberIdState && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in text-left">
            <div className="w-full max-w-xl bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2 text-left">
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-gold-400">SARTAROSH MA’LUMOTLARINI TAHRIRLASH</h3>
                <button
                  type="button"
                  onClick={() => setEditingBarberIdState(null)}
                  className="text-slate-400 hover:text-white font-mono text-sm cursor-pointer"
                >
                  Yopish [X]
                </button>
              </div>

              <form onSubmit={handleUpdateBarber} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Usta Sartarosh ismi</label>
                  <input
                    type="text"
                    required
                    value={editBarberName}
                    onChange={(e) => setEditBarberName(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Tajribasi va Unvoni</label>
                  <input
                    type="text"
                    required
                    value={editBarberExp}
                    onChange={(e) => setEditBarberExp(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Mutaxassisliklari (Vergul bilan ajrating)</label>
                  <input
                    type="text"
                    required
                    placeholder="Fade, Royal Shave, Beard Trim"
                    value={editBarberSpecialties}
                    onChange={(e) => setEditBarberSpecialties(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Rasm manzili (Image URL)</label>
                  <input
                    type="url"
                    value={editBarberImage}
                    onChange={(e) => setEditBarberImage(e.target.value)}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-1">Faollik statusi</label>
                  <select
                    value={editBarberIsActive ? 'true' : 'false'}
                    onChange={(e) => setEditBarberIsActive(e.target.value === 'true')}
                    className="w-full bg-[#050505] border border-slate-900 focus:border-gold-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none cursor-pointer"
                  >
                    <option value="true">Faol (Active)</option>
                    <option value="false">Noaktiv (Inactive)</option>
                  </select>
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-gold-400 hover:bg-gold-300 text-black font-semibold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Saqlash / Yangilash
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBarberIdState(null)}
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs text-center cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
