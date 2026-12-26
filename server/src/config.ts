import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'fixmate-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  uploadsDir: path.resolve(__dirname, '../uploads'),
  isRazorpayConfigured: Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  ),
};

export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  TECHNICIAN: 'TECHNICIAN',
  ADMIN: 'ADMIN',
} as const;

export const BOOKING_STATUSES = [
  'Pending',
  'Confirmed',
  'Technician Assigned',
  'On The Way',
  'Service Started',
  'Completed',
  'Cancelled',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const CANCELLABLE_STATUSES: string[] = [
  'Pending',
  'Confirmed',
  'Technician Assigned',
];

export const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
] as const;

export const TAMIL_NADU_CITIES = [
  { name: 'Karur', district: 'Karur', pincodePrefix: '639', popular: true },
  { name: 'Chennai', district: 'Chennai', pincodePrefix: '600', popular: true },
  { name: 'Coimbatore', district: 'Coimbatore', pincodePrefix: '641', popular: true },
  { name: 'Trichy', district: 'Tiruchirappalli', pincodePrefix: '620', popular: true },
  { name: 'Madurai', district: 'Madurai', pincodePrefix: '625', popular: true },
  { name: 'Salem', district: 'Salem', pincodePrefix: '636', popular: true },
  { name: 'Erode', district: 'Erode', pincodePrefix: '638', popular: false },
  { name: 'Tiruppur', district: 'Tiruppur', pincodePrefix: '641', popular: false },
  { name: 'Namakkal', district: 'Namakkal', pincodePrefix: '637', popular: false },
  { name: 'Dindigul', district: 'Dindigul', pincodePrefix: '624', popular: false },
  { name: 'Thanjavur', district: 'Thanjavur', pincodePrefix: '613', popular: false },
  { name: 'Vellore', district: 'Vellore', pincodePrefix: '632', popular: false },
  { name: 'Tirunelveli', district: 'Tirunelveli', pincodePrefix: '627', popular: false },
  { name: 'Kanyakumari', district: 'Kanniyakumari', pincodePrefix: '629', popular: false },
  { name: 'Hosur', district: 'Krishnagiri', pincodePrefix: '635', popular: false },
  { name: 'Thoothukudi', district: 'Thoothukudi', pincodePrefix: '628', popular: false },
] as const;

export const CITY_NAMES = TAMIL_NADU_CITIES.map((c) => c.name);

