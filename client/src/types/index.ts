export type UserRole = 'CUSTOMER' | 'TECHNICIAN' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  preferredCity: string;
  avatarUrl: string | null;
  emailNotifications: boolean;
  smsNotifications: boolean;
  createdAt: string;
  technicianProfile?: {
    id: string;
    approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    rejectionReason: string | null;
    isAvailable: boolean;
    specialization: string;
    isDemo: boolean;
  } | null;
}

export interface CityOption {
  name: string;
  district: string;
  pincodePrefix: string;
  popular: boolean;
}

export interface ServiceItem {
  id: string;
  categoryId?: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  durationMins: number;
  isPopular: boolean;
  categoryName?: string;
  categorySlug?: string;
  category?: {
    id: string;
    name: string;
    slug: string;
    icon: string;
  };
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  startingPrice: number;
  imageUrl?: string | null;
  serviceCount?: number;
  availableTechnicians?: number;
  totalApprovedTechnicians?: number;
  services: ServiceItem[];
}

export interface AvailabilityDay {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  customerName: string;
  customerCity?: string;
  serviceName?: string;
  createdAt: string;
}

export interface Technician {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  specialization: string;
  experienceYears: number;
  bio: string;
  startingPrice: number;
  serviceLocations: string[];
  isAvailable: boolean;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  isDemo: boolean;
  ratingAvg: number;
  reviewCount: number;
  completedJobs: number;
  categories: { id: string; name: string; slug: string; icon: string }[];
  availability: AvailabilityDay[];
  servicesOffered?: ServiceItem[];
  reviews?: ReviewItem[];
}

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other' | string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  method: 'CASH_ON_SERVICE' | 'ONLINE_TEST' | string;
  status: 'PENDING' | 'DEMO_CONFIRMED' | 'PAID_TEST' | 'FAILED' | 'REFUNDED' | string;
  amount: number;
  currency: string;
  isDemo: boolean;
  gateway: string;
  gatewayOrderId?: string | null;
  gatewayPaymentId?: string | null;
  notes?: string | null;
  paidAt?: string | null;
}

export interface Booking {
  id: string;
  bookingCode: string;
  status:
    | 'Pending'
    | 'Confirmed'
    | 'Technician Assigned'
    | 'On The Way'
    | 'Service Started'
    | 'Completed'
    | 'Cancelled'
    | string;
  autoAssign: boolean;
  city: string;
  serviceAddressText: string;
  scheduledDate: string;
  timeSlot: string;
  problemDescription: string;
  problemImages: string[];
  statusHistory: { status: string; timestamp: string; note?: string }[];
  cancellationReason?: string | null;
  technicianNotes?: string | null;
  serviceCharge: number;
  visitCharge: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  service: { id: string; name: string; slug?: string; basePrice?: number; durationMins?: number };
  category: { id: string; name: string; slug?: string; icon?: string };
  customer?: { id: string; name: string; phone: string; email?: string };
  technician: {
    id: string;
    name: string;
    phone?: string;
    avatarUrl?: string | null;
    specialization: string;
    ratingAvg: number;
    isDemo: boolean;
  } | null;
  payment: PaymentRecord | null;
  review: { id: string; rating: number; comment: string; createdAt: string } | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

