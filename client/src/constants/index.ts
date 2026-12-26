import { CityOption } from '../types';

export const TAMIL_NADU_CITIES: CityOption[] = [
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
];

export const BOOKING_TIMELINE = [
  'Pending',
  'Confirmed',
  'Technician Assigned',
  'On The Way',
  'Service Started',
  'Completed',
] as const;

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

