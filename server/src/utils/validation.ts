import { z } from 'zod';
import { BOOKING_STATUSES } from '../config.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$|^\+?91[\s-]?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
  preferredCity: z.string().trim().min(2).max(50).optional(),
});

export const techRegisterSchema = registerSchema.extend({
  specialization: z.string().trim().min(3, 'Specialization is required').max(120),
  experienceYears: z.coerce.number().int().min(0).max(50),
  bio: z.string().trim().min(20, 'Please provide at least 20 characters about your service').max(1000),
  startingPrice: z.coerce.number().int().min(99, 'Starting price must be at least ₹99').max(50000),
  categoryIds: z.array(z.string().min(1)).min(1, 'Select at least one service category'),
  serviceLocations: z.array(z.string().min(1)).min(1, 'Select at least one service location'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid reset token'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(100),
});

export const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']).default('Home'),
  line1: z.string().trim().min(4, 'Address line is required').max(200),
  line2: z.string().trim().max(200).optional().or(z.literal('')),
  landmark: z.string().trim().max(120).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().default('Tamil Nadu'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  isDefault: z.boolean().optional(),
});

export const createBookingSchema = z.object({
  serviceId: z.string().min(1, 'Service is required'),
  technicianId: z.string().optional().nullable(),
  autoAssign: z.boolean().default(false),
  addressId: z.string().optional().nullable(),
  serviceAddressText: z.string().trim().min(8, 'Full service address is required').max(400),
  city: z.string().trim().min(2, 'City is required').max(60),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid date'),
  timeSlot: z.string().min(3, 'Select a valid time slot'),
  problemDescription: z
    .string()
    .trim()
    .min(10, 'Please describe the issue in at least 10 characters')
    .max(1200),
  problemImages: z.array(z.string()).max(5).optional(),
  promoCode: z.string().trim().max(30).optional().or(z.literal('')),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
  note: z.string().trim().max(300).optional(),
  technicianNotes: z.string().trim().max(500).optional(),
});

export const createReviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Write a brief review (at least 5 characters)').max(800),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(1500),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(400),
  icon: z.string().trim().min(2).max(40).default('Wrench'),
  startingPrice: z.coerce.number().int().min(49).max(50000),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});

export const serviceSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(3).max(100),
  description: z.string().trim().min(8).max(400),
  basePrice: z.coerce.number().int().min(49).max(100000),
  durationMins: z.coerce.number().int().min(15).max(480).default(60),
  isPopular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

