export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export interface Barber {
  id: string;
  name: string;
  image: string;
  experience: string;
  specialties: string[];
  isMainBarber: boolean;
  isActive: boolean;
  workHours: string[]; // e.g., ["09:00", "10:00", ...]
}

export interface Booking {
  id: string;
  fullName: string;
  phone: string;
  barberId: string;
  barberName: string; // denormalized for easy viewing
  serviceId: string;
  serviceName: string;
  date: string; // ISO format: YYYY-MM-DD
  time: string; // e.g. "14:00"
  status: BookingStatus;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: string; // e.g. "120,000 UZS" or "$10"
  iconName: string;
  image?: string;
  category?: 'haircut' | 'beard' | 'other';
}

export interface AdminStats {
  totalBookings: number;
  todayBookings: number;
  activeBarbers: number;
  pendingBookings: number;
  estimatedRevenue: string;
}
