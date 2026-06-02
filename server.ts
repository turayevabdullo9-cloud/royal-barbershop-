import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { Barber, Booking, AdminStats, BookingStatus, ServiceItem } from './src/types.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

// Helper to assure DB is initialized with glorious premium seed data
function initDB() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      if (data.barbers && data.bookings && data.services) {
        return data;
      }
    } catch (e) {
      console.error("Failed to read DB file, resetting...", e);
    }
  }

  // Seed Data: Premium luxury starting state (Uzb Localized)
  const defaultServices: ServiceItem[] = [
    {
      id: "s1",
      name: "Qirollik Soch Turmagi va Stili",
      description: "Professional qaychi va mashinkadagi kesim, zamonaviy skin-fade o'tishlar va yuqori sifatli matoviy mum yordamida styling.",
      duration: "45 daqiqa",
      price: "150,000 UZS",
      iconName: "Scissors",
      category: "haircut"
    },
    {
      id: "s2",
      name: "Soya va Soqol Shakllantirish",
      description: "Xavfsiz ustarada yuz chiziqlarini aniq tortish, soqolni modellashtirish va maxsus oziqlantiruvchi tabiiy yog'lar bilan massaj.",
      duration: "30 daqiqa",
      price: "100,000 UZS",
      iconName: "Sparkles",
      category: "beard"
    },
    {
      id: "s3",
      name: "Eksklyuziv Issiq Sochiqli Shofyorlik",
      description: "Klassik ustarada toza soqol olish, ko'pikli yumshatish va issiq hamda sovuq sochiqli premium kompres usuli.",
      duration: "45 daqiqa",
      price: "120,000 UZS",
      iconName: "Compass",
      category: "beard"
    },
    {
      id: "s4",
      name: "Yuzni Ko'mir bilan chuqur tozalash (Detox)",
      description: "Bug'li apparat ostida terini yumshatish, faollashtirilgan qora ko'mir niqobi va muzli ko'z atrofi tinchlantiruvchi gellari.",
      duration: "35 daqiqa",
      price: "90,000 UZS",
      iconName: "Smile",
      category: "other"
    },
    {
      id: "s5",
      name: "Boshni Silliq Qilib Qirish",
      description: "An'anaviy ustara yordamida bosh terisini mukammal silliq qirish va tinchlantiruvchi maxsus balzam massaji.",
      duration: "40 daqiqa",
      price: "110,000 UZS",
      iconName: "Flame",
      category: "haircut"
    },
    {
      id: "s6",
      name: "Qirollik To'liq Ritual Xizmati (VIP)",
      description: "Sartaroshlik san'atining eng oliy darajasi: Soch & Soqol turmagi, premium issiq sochiq, yuzni bug'da tozalash va shohona kofe.",
      duration: "90 daqiqa",
      price: "300,000 UZS",
      iconName: "Award",
      category: "other"
    }
  ];

  const defaultBarbers: Barber[] = [
    {
      id: 'b1',
      name: 'Abdullo Turayev',
      experience: '12+ yillik tajriba (Asoschi va Bosh Sartarosh)',
      specialties: ['Klassik qaychi kesimi', 'Shohona issiq sochiqli ustarada soqol olish', 'Qirollik to\'liq VIP rituali'],
      isMainBarber: true,
      isActive: true,
      image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
      workHours: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']
    },
    {
      id: 'b2',
      name: 'Aziz Karim',
      experience: '6 yillik tajriba (Fade mutaxassisi)',
      specialties: ['Drop Fade', 'Burst Fade', 'Chiziqlar va soch tatuirovkasi'],
      isMainBarber: false,
      isActive: true,
      image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
      workHours: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']
    },
    {
      id: 'b3',
      name: 'Rustam Jalil',
      experience: '8 yillik tajriba (Soqol me\'mori)',
      specialties: ['Maftunkor soqol shakllantirish', 'Issiq sochiqli terapiya', 'Yuzni detoksifikasiya qilish'],
      isMainBarber: false,
      isActive: true,
      image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=600&q=80',
      workHours: ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00']
    },
    {
      id: 'b4',
      name: 'Sardor Aliyev',
      experience: '3 yillik tajriba (Zamonaviy stilist)',
      specialties: ['Teksturali Crop kesimi', 'Aniq Buzz Cut', 'Klassik tahrirlashlar'],
      isMainBarber: false,
      isActive: true,
      image: 'https://images.unsplash.com/photo-1605497746444-ac9db453f4a6?auto=format&fit=crop&w=600&q=80',
      workHours: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']
    }
  ];

  // Helper date generators for pre-loaded realistic schedules
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = tomorrowObj.toISOString().split('T')[0];

  const defaultBookings: Booking[] = [
    {
      id: 'bk1',
      fullName: 'Davron Ergashev',
      phone: '+998901234567',
      barberId: 'b1',
      barberName: 'Abdullo Turayev',
      serviceId: 's6',
      serviceName: 'Qirollik To\'liq Ritual Xizmati (VIP)',
      date: todayStr,
      time: '11:00',
      status: 'approved',
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: 'bk2',
      fullName: 'Dilshod Mansurov',
      phone: '+998914445566',
      barberId: 'b2',
      barberName: 'Aziz Karim',
      serviceId: 's1',
      serviceName: 'Qirollik Soch Turmagi va Stili',
      date: todayStr,
      time: '15:00',
      status: 'pending',
      createdAt: new Date().toISOString()
    }
  ];

  const db = { barbers: defaultBarbers, bookings: defaultBookings, services: defaultServices };
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  return db;
}

// Read database
function readDB(): { barbers: Barber[]; bookings: Booking[]; services: ServiceItem[] } {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(data);
    // Ensure services is always populated
    if (!parsed.services) {
      parsed.services = [];
    }
    return parsed;
  } catch (e) {
    return initDB();
  }
}

// Write database
function writeDB(data: { barbers: Barber[]; bookings: Booking[]; services: ServiceItem[] }) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Initialise DB immediately on script load
const localDB = initDB();

async function run() {
  const app = express();
  app.use(express.json());

  // === SERVICES API ROUTING ===
  app.get('/api/services', (req, res) => {
    const db = readDB();
    res.json(db.services || []);
  });

  app.post('/api/services', (req, res) => {
    const { name, description, duration, price, iconName, image, category } = req.body;
    if (!name || !price) {
      res.status(400).json({ error: 'Nomi va narxi kiritilishi shart (Name and Price are required)' });
      return;
    }

    const db = readDB();
    const newService: ServiceItem = {
      id: `s_${Date.now()}`,
      name,
      description: description || '',
      duration: duration || '30 daqiqa',
      price,
      iconName: iconName || 'Scissors',
      image: image || '',
      category: category || 'haircut'
    };

    if (!db.services) db.services = [];
    db.services.push(newService);
    writeDB(db);
    res.status(201).json(newService);
  });

  app.put('/api/services/:id', (req, res) => {
    const { id } = req.params;
    const { name, description, duration, price, iconName, image, category } = req.body;

    const db = readDB();
    if (!db.services) db.services = [];
    const index = db.services.findIndex(s => s.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Xizmat topilmadi (Service not found)' });
      return;
    }

    db.services[index] = {
      ...db.services[index],
      name: name || db.services[index].name,
      description: description !== undefined ? description : db.services[index].description,
      duration: duration || db.services[index].duration,
      price: price || db.services[index].price,
      iconName: iconName || db.services[index].iconName,
      image: image !== undefined ? image : db.services[index].image,
      category: category || db.services[index].category || 'haircut'
    };

    writeDB(db);
    res.json(db.services[index]);
  });

  app.delete('/api/services/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    if (!db.services) db.services = [];

    const exists = db.services.some(s => s.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Xizmat topilmadi (Service not found)' });
      return;
    }

    db.services = db.services.filter(s => s.id !== id);
    writeDB(db);
    res.json({ success: true, message: 'Xizmat muvaffaqiyatli o‘chirildi' });
  });

  // === BARBER API ROUTING ===
  app.get('/api/barbers', (req, res) => {
    const db = readDB();
    res.json(db.barbers);
  });

  // Create barber (assistant)
  app.post('/api/barbers', (req, res) => {
    const { name, experience, specialties, isActive, workHours } = req.body;
    if (!name) {
       res.status(400).json({ error: 'Barber name is required' });
       return;
    }

    const db = readDB();
    const newBarber: Barber = {
      id: `barber_${Date.now()}`,
      name,
      experience: experience || 'Junior Barber',
      specialties: Array.isArray(specialties) ? specialties : ['Grooming Specialist'],
      isMainBarber: false,
      isActive: isActive !== undefined ? isActive : true,
      image: req.body.image || 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
      workHours: Array.isArray(workHours) && workHours.length > 0 
        ? workHours 
        : ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']
    };

    db.barbers.push(newBarber);
    writeDB(db);
    res.status(201).json(newBarber);
  });

  // Edit barber
  app.put('/api/barbers/:id', (req, res) => {
    const { id } = req.params;
    const { name, experience, specialties, isActive, workHours } = req.body;

    const db = readDB();
    const index = db.barbers.findIndex(b => b.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Barber not found' });
       return;
    }

    db.barbers[index] = {
      ...db.barbers[index],
      name: name || db.barbers[index].name,
      experience: experience !== undefined ? experience : db.barbers[index].experience,
      specialties: Array.isArray(specialties) ? specialties : db.barbers[index].specialties,
      isActive: isActive !== undefined ? isActive : db.barbers[index].isActive,
      workHours: Array.isArray(workHours) ? workHours : db.barbers[index].workHours
    };

    writeDB(db);
    res.json(db.barbers[index]);
  });

  // Delete barber (only assistant ones)
  app.delete('/api/barbers/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();

    const barber = db.barbers.find(b => b.id === id);
    if (!barber) {
       res.status(404).json({ error: 'Barber not found' });
       return;
    }

    if (barber.isMainBarber) {
       res.status(400).json({ error: 'Cannot delete the master shop owner.' });
       return;
    }

    db.barbers = db.barbers.filter(b => b.id !== id);
    // Cascade delete/clean bookings optionally, but usually keeping them is fine or marked differently
    writeDB(db);
    res.json({ success: true, message: 'Barber successfully removed' });
  });

  // === BOOKINGS API ROUTING ===
  app.get('/api/bookings', (req, res) => {
    const db = readDB();
    res.json(db.bookings);
  });

  // Create appointment booking WITH DOUBLE-BOOKING PREVENTION
  app.post('/api/bookings', (req, res) => {
    const { fullName, phone, barberId, serviceId, serviceName, date, time } = req.body;

    if (!fullName || !phone || !barberId || !date || !time) {
       res.status(400).json({ error: 'Barcha maydonlarni to‘ldiring (Full Name, Phone, Barber, Date, Time are required)' });
       return;
    }

    const db = readDB();

    // Prevent double bookings: Any active booking (approved/pending) for the SAME barber at the SAME date & time
    const doubleBooked = db.bookings.some(
      b => b.barberId === barberId && 
           b.date === date && 
           b.time === time && 
           (b.status === 'approved' || b.status === 'pending' || b.status === 'completed')
    );

    if (doubleBooked) {
       res.status(409).json({ code: 'DOUBLE_BOOKED', error: 'Bu vaqt allaqachon band qilingan' });
       return;
    }

    // Fetch barber name
    const barber = db.barbers.find(b => b.id === barberId);
    if (!barber || !barber.isActive) {
       res.status(404).json({ error: 'Tanlangan sartarosh faol emas yoki topilmadi' });
       return;
    }

    const newBooking: Booking = {
      id: `book_${Date.now()}`,
      fullName,
      phone,
      barberId,
      barberName: barber.name,
      serviceId: serviceId || 'custom',
      serviceName: serviceName || 'Bespoke Grooming Service',
      date,
      time,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    db.bookings.push(newBooking);
    writeDB(db);
    res.status(201).json(newBooking);
  });

  // Update status (approve, reject, completed)
  app.patch('/api/bookings/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // pending, approved, rejected, completed

    if (!['pending', 'approved', 'rejected', 'completed'].includes(status)) {
       res.status(400).json({ error: 'Noma‘lum status kodi' });
       return;
    }

    const db = readDB();
    const index = db.bookings.findIndex(b => b.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Buyurtma topilmadi' });
       return;
    }

    db.bookings[index].status = status as BookingStatus;
    writeDB(db);
    res.json(db.bookings[index]);
  });

  // Get Admin stats API
  app.get('/api/stats', (req, res) => {
    const db = readDB();
    const todayStr = new Date().toISOString().split('T')[0];

    const totalBookings = db.bookings.length;
    const todayBookings = db.bookings.filter(b => b.date === todayStr).length;
    const activeBarbers = db.barbers.filter(b => b.isActive).length;
    const pendingBookings = db.bookings.filter(b => b.status === 'pending').length;

    // Estimate Revenue: Calculate from completed or approved bookings. Let's say flat average of 150,000 UZS per service
    const revenueSum = db.bookings
      .filter(b => b.status === 'completed' || b.status === 'approved')
      .reduce((sum, b) => {
        if (b.serviceName.includes('VIP') || b.serviceName.includes('Ritual')) return sum + 300000;
        if (b.serviceName.includes('Haircut')) return sum + 150000;
        if (b.serviceName.includes('Beard')) return sum + 100000;
        if (b.serviceName.includes('Facial')) return sum + 90000;
        return sum + 120000; // default average
      }, 0);

    const formattedRevenue = new Intl.NumberFormat('uz-UZ').format(revenueSum) + ' UZS';

    const stats: AdminStats = {
      totalBookings,
      todayBookings,
      activeBarbers,
      pendingBookings,
      estimatedRevenue: formattedRevenue
    };

    res.json(stats);
  });

  // Simple pass verification endpoint
  app.post('/api/auth/login', (req, res, next) => {
    try {
      const { password } = req.body;
      const actualAdminPass = process.env.ADMIN_PASSWORD || 'sartarosh2026';

      if (password === actualAdminPass) {
         res.json({ success: true, token: 'royal_master_token_2026' });
      } else {
         res.status(401).json({ success: false, error: 'Xato parol kiritildi!' });
      }
    } catch (err) {
      next(err);
    }
  });

  // General error handling middleware to ensure JSON is returned instead of HTML error pages
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('[Express Router Error]:', err);
    res.status(500).json({ success: false, error: 'Serverda xato yuz berdi: ' + (err.message || String(err)) });
  });

  // Serve static assets and SPA pages
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production state
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Royal Barber Server] Running on http://localhost:${PORT}`);
  });
}

run().catch(err => {
  console.error('[Royal Barber Server] Startup failed:', err);
});
