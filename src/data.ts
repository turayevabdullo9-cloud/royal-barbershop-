import { ServiceItem } from './types';

export const SERVICES: ServiceItem[] = [
  {
    id: 's1',
    name: 'Royal Haircut & Style',
    description: 'Expert scissors cut, precision drop/skin-fades, and personalized styling finished with premium matte clay or pomade.',
    duration: '45 mins',
    price: '150,000 UZS',
    iconName: 'Scissors'
  },
  {
    id: 's2',
    name: 'Beard Sculpting & Razor Lineup',
    description: 'Bespoke beard shaping with straight razor cheek lineup, beard oil massage, and soothing beard balm.',
    duration: '30 mins',
    price: '100,000 UZS',
    iconName: 'Sparkles'
  },
  {
    id: 's3',
    name: 'Imperial Hot Towel Shave',
    description: 'Traditional straight razor facial shave with luxury prep oils, rich warm lather, and custom hot-cool towel compresses.',
    duration: '45 mins',
    price: '120,000 UZS',
    iconName: 'Compass'
  },
  {
    id: 's4',
    name: 'Vanguard Charcoal Detox Facial',
    description: 'Double-cleanse steam facial, activated black charcoal mask detox, premium exfoliating script, and ice cooling eye-gel.',
    duration: '35 mins',
    price: '90,000 UZS',
    iconName: 'Smile'
  },
  {
    id: 's5',
    name: 'Head Razor Shave',
    description: 'Close, premium scalp shave with a traditional straight razor, protective skin treatment, and nourishing scalp rub.',
    duration: '40 mins',
    price: '110,000 UZS',
    iconName: 'Flame'
  },
  {
    id: 's6',
    name: 'The Royal Full Ritual (VIP)',
    description: 'The ultimate grooming experience including: Signature Haircut & Styling, Beard Sculpting, Imperial Hot Towel Shave, steam facial cleansing, and complimentary double-shot Italian espresso.',
    duration: '90 mins',
    price: '300,000 UZS',
    iconName: 'Award'
  }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sherzod Alimov',
    role: 'VIP Member',
    comment: 'The absolute best grooming experience in Buxoro. Abdullo is a true master of classic tailoring, and the hot towel shave is legendary. Worth every single Uzb Soum!',
    rating: 5,
    date: '2 weeks ago'
  },
  {
    id: 2,
    name: 'Jasur Bek',
    role: 'Regular Client',
    comment: 'Royal Barber is in a class of its own. Elegant black-and-gold aesthetic, highly professional fades, and the coffee is pristine. My drop-fade has never looked better.',
    rating: 5,
    date: '1 month ago'
  },
  {
    id: 3,
    name: 'Alexander Volkov',
    role: 'Business Executive',
    comment: 'Luxury atmosphere, great soundscape, and world-class service. It feels like a high-end club rather than just a barbershop. Extremely precise schedule matching.',
    rating: 5,
    date: '3 weeks ago'
  }
];

export const BARBERSHOP_GALLERY = [
  {
    id: 'g1',
    title: 'Precision Tools',
    url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
    category: 'Equipment'
  },
  {
    id: 'g2',
    title: 'The Art of Shaving',
    url: 'https://images.unsplash.com/photo-1512864084360-7c0c4d0a0845?auto=format&fit=crop&w=800&q=80',
    category: 'Services'
  },
  {
    id: 'g3',
    title: 'Luxury Grooming Chairs',
    url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80',
    category: 'Interior'
  },
  {
    id: 'g4',
    title: 'Master Scissor Styling',
    url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80',
    category: 'Grooming'
  },
  {
    id: 'g5',
    title: 'The Royal Lounge',
    url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80',
    category: 'Interior'
  },
  {
    id: 'g6',
    title: 'Fades and Trims',
    url: 'https://images.unsplash.com/photo-1605497746444-ac9db453f4a6?auto=format&fit=crop&w=800&q=80',
    category: 'Services'
  }
];
