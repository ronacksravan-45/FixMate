# FixMate REST API Documentation

Base URL: `http://localhost:4000/api`
Authentication: HTTP-only cookie `fixmate_token` **or** `Authorization: Bearer <token>`.

## Health & Public
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/locations` | Tamil Nadu cities list & time slots |
| GET | `/public/settings` | Public platform settings (promo banner, fees) |
| GET | `/public/testimonials` | Visible 4★+ customer reviews |
| POST | `/public/contact` | Save contact form inquiry |

## Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Customer signup |
| POST | `/auth/technician/register` | Public | Technician onboarding (`PENDING` status) |
| POST | `/auth/login` | Public | Login (Customer, Technician, Admin) |
| POST | `/auth/logout` | Public | Clear session cookie |
| GET | `/auth/me` | Required | Current authenticated user |
| POST | `/auth/forgot-password` | Public | Generate password reset token (demo token returned) |
| POST | `/auth/reset-password` | Public | Reset password with valid token |
| POST | `/auth/change-password` | Required | Change current password |

## Catalog & Technicians
| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories?city=` | List active service categories + services + city tech counts |
| GET | `/categories/:slug` | Single category detail |
| GET | `/services?q=&category=&popular=` | Search/filter services |
| GET | `/technicians?city=&category=&q=&minPrice=&maxPrice=&minRating=&available=&sort=` | List approved technicians |
| GET | `/technicians/:id` | Technician profile, services & reviews |
| GET | `/technicians/:id/slots?date=YYYY-MM-DD` | Slot availability for date |

## Customer Operations (Auth Required)
| Method | Endpoint | Description |
|---|---|---|
| GET / PUT | `/profile` | View or update profile & notification settings |
| POST | `/profile/recently-viewed` | Track recently viewed category slug |
| GET / POST | `/addresses` | List or create saved addresses |
| PUT / DELETE | `/addresses/:id` | Update or delete saved address |
| POST | `/bookings/upload-images` | Multipart upload (`images`, max 5, 5MB each) |
| POST | `/bookings/estimate` | Calculate price breakdown + promo (`FIRST100` / `FIXMATE10`) |
| POST | `/bookings` | Create booking with unique `FM-YYYYMMDD-XXXX` ID |
| GET | `/bookings?group=upcoming\|completed\|cancelled` | List customer bookings |
| GET | `/bookings/:id` | Booking details (owner, assigned tech, or admin) |
| POST | `/bookings/:id/cancel` | Cancel eligible booking |
| GET | `/payments/config` | Payment gateway mode disclosure |
| POST | `/payments/:bookingId/confirm-cash` | Confirm Cash on Service (demo option) |
| POST | `/payments/:bookingId/create-online-order` | Create test-mode online order |
| POST | `/payments/:bookingId/complete-test-online` | Record simulated test-mode checkout |
| POST | `/reviews` | Submit rating/review on completed booking |
| GET | `/notifications` | Fetch user notifications + unread count |
| PATCH | `/notifications/:id/read` | Mark notification read |
| POST | `/notifications/read-all` | Mark all notifications read |

## Technician Portal (`TECHNICIAN` Role Required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/tech-portal/dashboard` | Profile, stats, bookings, reviews |
| PUT | `/tech-portal/profile` | Update profile, categories, cities, availability toggle |
| PUT | `/tech-portal/availability` | Update 7-day working schedule |
| POST | `/tech-portal/upload-avatar` | Upload profile image |
| POST | `/tech-portal/upload-documents` | Upload `idProof` / `certificate` (JPG/PNG/PDF) |
| POST | `/tech-portal/bookings/:id/respond` | Accept or reject incoming request |
| PATCH | `/tech-portal/bookings/:id/status` | Advance job status |

## Admin Dashboard (`ADMIN` Role Required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/overview` | KPI metrics, category & city breakdowns |
| GET | `/admin/customers` | List all customers |
| PATCH | `/admin/users/:id/toggle-active` | Activate / deactivate user account |
| GET | `/admin/technicians` | List all technicians (incl. pending/rejected) |
| PATCH | `/admin/technicians/:id/approval` | Approve / reject technician |
| GET / POST | `/admin/categories` | List or create categories |
| PUT | `/admin/categories/:id` | Update category |
| POST | `/admin/services` | Add service under category |
| GET | `/admin/bookings?status=` | List all bookings |
| PATCH | `/admin/bookings/:id` | Update booking status or reassign technician |
| GET | `/admin/reviews` | List all reviews |
| PATCH | `/admin/reviews/:id/toggle` | Show/hide review & recompute tech rating |
| GET / PUT | `/admin/settings` | Read/update platform settings & view contact messages |

