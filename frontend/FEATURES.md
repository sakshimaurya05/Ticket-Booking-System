# TicketHub Frontend - Complete Feature Guide

## Overview

TicketHub is a modern black and white themed ticket booking frontend built entirely with shadcn/ui components. It provides a complete user experience for browsing, booking, and managing event tickets.

## Pages & Routes

### 1. **Home Page** (`/`)
**Purpose**: Browse all available events

**Features**:
- Real-time event listing fetched from backend
- Event cards showing:
  - Event poster/image
  - Event title and type (movie, concert, etc.)
  - Date and time with icons
  - Premium and Standard pricing
  - Available seats count
  - "Book Now" call-to-action button
- Responsive grid layout (1 column mobile, 2 on tablet, 3 on desktop)
- Error handling with alert messages
- Loading state with spinner

**Components Used**: Card, Button, Alert, Icon (Lucide)

---

### 2. **Login Page** (`/login`)
**Purpose**: User authentication

**Features**:
- Email and password form fields
- "Remember me" functionality via localStorage
- Demo credentials helper section
- Link to registration page
- Error display for failed logins
- Loading state on submit button
- JWT token handling

**Components Used**: Card, Button, Input, Alert, Form, Label

**Demo Credentials**:
- Customer: `john@test.com` / `123456`
- Admin: `admin@test.com` / `123456`
- Organizer: `organiser@test.com` / `123456`

---

### 3. **Register Page** (`/register`)
**Purpose**: New user account creation

**Features**:
- Full name input
- Email input with validation
- Password input
- Account type selector (Customer / Event Organizer)
- Auto-redirect to login after successful registration
- Error handling and display
- Loading state during submission

**Components Used**: Card, Button, Input, Alert, Form, Label

---

### 4. **Event Details Page** (`/event/[id]`)
**Purpose**: Interactive seat selection and booking

**Features**:

#### Event Information
- Event poster display
- Event title and type badge
- Date and time with icons
- Venue information
- Pricing information card

#### Seat Selection
- Interactive seat map with visual feedback:
  - **White bordered**: Available (clickable)
  - **Black filled**: Booked (disabled)
  - **Gray**: Currently held (disabled)
  - **Black selected**: User's selection
- Seats organized by rows (A-E) and numbers (1-8)
- Click to select/deselect seats
- Visual legend explaining seat statuses

#### Booking Summary
- Real-time price calculation
- Selected seats display as badges
- "Hold & Book" button (combines holding and booking)
- 10-minute hold timer notice
- Sticky sidebar (stays visible while scrolling)

**Components Used**: Card, Button, Badge, Alert, Icon

**Workflow**:
1. Select seats by clicking them
2. View total price updating in real-time
3. Click "Hold & Book"
4. Backend holds seats for 10 minutes
5. Booking is immediately confirmed
6. Redirected to booking confirmation page

---

### 5. **Booking Confirmation Page** (`/booking-confirmation/[id]`)
**Purpose**: Display booking success and QR code

**Features**:
- Success message with checkmark icon
- Booking reference number (copyable)
- List of booked seats as badges
- Total amount paid display
- QR code generation for venue entry
- Important information section
- Quick action buttons:
  - Browse More Events
  - View All Bookings

**Components Used**: Card, Button, Badge, Icon, Input (for copy)

**Information Displayed**:
- Booking reference (e.g., "BK-1720000000000")
- All booked seats
- Total price
- Booking date and time
- QR code for entry

---

### 6. **My Bookings Page** (`/bookings`)
**Purpose**: Manage user's booking history

**Features**:
- List all customer's bookings
- Each booking card shows:
  - Booking reference number
  - Booked seats
  - Total price
  - Booking date
  - Status badge
- View Details button (opens confirmation details)
- Cancel Booking button with confirmation
- Empty state with link to browse events
- Protected route (requires login)

**Components Used**: Card, Button, Badge, Alert, Icon

**Actions Available**:
- View booking details with QR code
- Cancel bookings (with confirmation dialog)
- Browse more events from empty state

---

### 7. **User Profile Page** (`/profile`)
**Purpose**: View and manage user account

**Features**:
- Display user details:
  - Full name
  - Email address
  - Account type (Admin, Event Organizer, Customer)
- Quick links section:
  - My Bookings (for customers)
  - Browse Events
- Logout button
- Protected route (requires login)
- Role-based UI (shows relevant options based on user role)

**Components Used**: Card, Button, Badge, Alert, Icon

---

### 8. **Admin Dashboard** (`/admin`)
**Purpose**: Manage venues and system configuration

**Features**:
- Admin-only access (redirects non-admins to home)
- Statistics overview:
  - Total venues count
  - Total seats available
- Venues management:
  - List all venues
  - Venue details (rows, columns, categories)
  - Delete venue button
  - Add venue button (placeholder for future implementation)
- System information:
  - API version
  - Backend URL
  - Frontend version

**Components Used**: Card, Button, Badge, Alert, Icon

**Protected**: Only accessible to admin users

---

## Component Architecture

### Layout Components
- **Navbar** (`components/navbar.tsx`)
  - Logo with icon
  - Navigation links (conditional based on role)
  - User dropdown menu
  - Login/Sign Up buttons for unauthenticated users
  - Responsive mobile menu support

### Reusable shadcn Components Used
- **Button** - All interactive buttons
- **Card** - Page structure and content containers
- **Input** - Form fields (email, password, text)
- **Label** - Form labels
- **Form** - Form structure and validation
- **Alert** - Error and success messages
- **Badge** - Tags, statuses, seats
- **Dialog** - Confirmation dialogs (for cancellations)
- **Dropdown Menu** - User menu in navbar
- **Tabs** - Could be used for future features

### Icons (Lucide React)
- Ticket, Menu, User, LogOut
- AlertCircle, Check, Loader2
- Calendar, Clock, MapPin
- Trash2, Copy, BarChart3

---

## State Management

### Authentication (Zustand Store)
```typescript
- user: User object
- token: JWT token
- isAuthenticated: boolean
- login(user, token): Store credentials
- logout(): Clear session
- hydrate(): Load from localStorage
```

### Data Fetching
- Direct Axios calls with interceptors
- Token automatically added to request headers
- Error handling in each page

---

## API Integration

### Base URL
```
http://localhost:5001
```

### Configured Endpoints
```
POST   /login              - User authentication
POST   /register           - User registration
GET    /profile            - Get user details
GET    /events             - List all events
GET    /events/:id         - Get event details
GET    /events/:id/seats   - Get seat availability
POST   /events/:id/hold    - Hold seats (10 min)
POST   /events/:id/book    - Confirm booking
GET    /bookings           - Get user bookings
DELETE /bookings/:id       - Cancel booking
POST   /events/:id/waitlist - Join waitlist
GET    /offers             - Get waitlist offers
POST   /offers/:id/accept  - Accept offer
GET    /venues             - Get all venues
POST   /venues             - Create venue (admin)
DELETE /venues/:id         - Delete venue (admin)
```

---

## Design System

### Color Scheme
- **Primary**: Black (#000000)
- **Background**: White (#FFFFFF)
- **Text**: Black on white / White on black
- **Borders**: Light gray (#D1D5DB and lighter)
- **Accents**: Gray gradients for backgrounds

### Typography
- Headings: Bold (600-700 weight)
- Body: Regular (400 weight)
- Small text: 12-14px
- Form labels: 500 weight

### Spacing
- Uses Tailwind spacing scale (px-4, py-6, gap-4, etc.)
- Consistent padding: 16px (p-4) for cards
- Consistent gaps: 16px (gap-4) for grids

### Responsive Breakpoints
- **Mobile**: < 768px (md)
- **Tablet**: 768px - 1024px (lg)
- **Desktop**: > 1024px

---

## User Flows

### Customer Booking Flow
1. Browse events on home page
2. Click "Book Now" on event
3. Select seats from interactive map
4. View price calculation
5. Click "Hold & Book"
6. See confirmation page with QR code
7. View booking in "My Bookings"
8. Can cancel booking if needed

### Admin Flow
1. Login with admin credentials
2. Access admin dashboard
3. View venue statistics
4. Manage venues (view, delete, create)
5. Monitor system information

### Event Organizer Flow
1. Login with organizer credentials
2. Create events (future feature)
3. Manage event details
4. View event bookings

---

## Key Features

### Security
- JWT token-based authentication
- Token stored in localStorage
- Automatic token injection in requests
- Protected routes redirect to login

### User Experience
- Responsive design for all devices
- Real-time price updates
- Visual feedback for interactions
- Loading states and spinners
- Clear error messages
- Success confirmations

### Data Handling
- Live API integration
- Error handling on all requests
- Fallback UI for empty states
- Proper loading states
- Session persistence

---

## Browser Compatibility

The frontend uses modern web standards and is compatible with:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Performance Optimizations

- Next.js 16 with App Router (server components where possible)
- Optimized images with next/image
- CSS-in-JS with Tailwind (no runtime overhead)
- Code splitting by route
- Lazy loading for routes
- Minimal bundle size

---

## Future Enhancements

1. **Event Organizer Features**
   - Create events with poster upload
   - Manage event details
   - View booking analytics

2. **Customer Features**
   - Waitlist functionality
   - Booking history filters
   - Download tickets as PDF
   - Payment integration

3. **Admin Features**
   - Advanced venue management
   - System analytics dashboard
   - User management
   - Promotional offers management

4. **Technical**
   - Dark mode toggle
   - Multi-language support
   - Advanced search and filters
   - Booking notifications (email/SMS)

---

## Getting Started

1. Install dependencies: `pnpm install`
2. Ensure backend runs on `http://localhost:5001`
3. Start dev server: `pnpm dev`
4. Open `http://localhost:3000`
5. Login with demo credentials
6. Start booking tickets!

---

## Support & Documentation

- See `README.md` for setup instructions
- Check `FEATURES.md` (this file) for feature details
- API integration details in `lib/api.ts`
- Component usage in individual page files
