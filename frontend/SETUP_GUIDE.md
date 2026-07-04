# TicketHub - Professional Ticket Booking Frontend

A modern, professional black and white themed ticket booking system frontend built with Next.js, React, and shadcn/ui components. This frontend integrates seamlessly with your ticket booking backend running on port 5001.

## Features

### User Features
- **Browse Events**: View all available events with real-time pricing and availability
- **Seat Selection**: Interactive seat map with visual status indicators (available, held, booked)
- **Booking System**: Complete booking flow with customer details collection
- **My Bookings**: View booking history, see booking details, and cancel bookings
- **QR Code Tickets**: Digital tickets with QR codes for venue entry

### Admin Features
- **System Dashboard**: View total users, events, bookings, and revenue
- **User Management**: Monitor all registered users and their roles

### Organizer Features
- **Event Dashboard**: Create and manage events
- **Revenue Tracking**: Track bookings, revenue per event
- **Occupancy Analytics**: Visual representation of seat occupancy

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **UI Components**: shadcn/ui (100% component-based)
- **Styling**: Tailwind CSS with professional black & white theme
- **State Management**: Zustand for auth state
- **HTTP Client**: Axios with request/response interceptors
- **Icons**: Lucide React

## Installation

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Backend running on `http://localhost:5001`

### Setup Steps

```bash
# 1. Clone or extract the project
cd /path/to/project

# 2. Install dependencies
pnpm install

# 3. Set up environment variables
echo "NEXT_PUBLIC_API_URL=http://localhost:5001" > .env.local

# 4. Start the development server
pnpm dev
```

The application will be available at `http://localhost:3000`

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5001
```

## API Integration

The frontend communicates with your backend via REST API. Key endpoints used:

### Authentication
- `POST /register` - Register new user
- `POST /login` - User login

### Events
- `GET /events` - List all events
- `GET /events/:id` - Get event details with seat map

### Bookings
- `POST /events/:id/book` - Create new booking
- `GET /bookings` - Get user's bookings
- `GET /bookings/:id` - Get booking details
- `POST /bookings/:id/cancel` - Cancel booking

### Admin/Organizer
- `GET /admin/stats` - Admin dashboard stats
- `GET /admin/users` - List all users
- `GET /organizer/events` - Organizer's events with stats

## Project Structure

```
/vercel/share/v0-project/
├── app/
│   ├── layout.tsx              # Root layout with navbar
│   ├── page.tsx                # Home page - event listing
│   ├── login/page.tsx          # Login page
│   ├── register/page.tsx       # Registration page
│   ├── profile/page.tsx        # User profile
│   ├── bookings/page.tsx       # Bookings history
│   ├── admin/page.tsx          # Admin dashboard
│   ├── organizer/page.tsx      # Organizer dashboard
│   ├── event/[id]/page.tsx     # Event details & seat selection
│   └── booking-confirmation/[id]/page.tsx  # Confirmation page
├── components/
│   ├── navbar.tsx              # Navigation bar
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── api.ts                  # Axios instance with interceptors
│   └── store.ts                # Zustand auth store
├── app/globals.css             # Global styles & theme
└── .env.local                  # Environment variables
```

## Demo Credentials

Use these credentials to test different user roles:

### Customer
- Email: `john@test.com`
- Password: `123456`

### Organiser
- Email: `organiser@test.com`
- Password: `123456`

### Admin
- Email: `admin@test.com`
- Password: `123456`

## Color Theme

The application uses a professional black and white theme:

- **Background**: White (#ffffff)
- **Foreground**: Black (#000000)
- **Cards**: Light Gray (#f8f8f8)
- **Borders**: Medium Gray (#d4d4d4)
- **Accent**: Black (#000000)
- **Error**: Red (#dc2626)

## Page Descriptions

### Home Page (`/`)
- Displays all available events in a responsive grid
- Shows pricing, availability, and event details
- Filter by event type and status

### Login Page (`/login`)
- Email and password authentication
- Demo credentials panel for testing
- Registration link for new users
- Redirects to appropriate dashboard based on user role

### Register Page (`/register`)
- Create new account with name, email, password
- Select account type (Customer, Organiser, Admin)
- Password validation and confirmation
- Terms acceptance

### Event Details Page (`/event/:id`)
- Interactive seat map with real-time status
- Color-coded seats: Available (white), Held (yellow), Booked (gray)
- Selected seats highlight in blue
- Price breakdown by seat category
- Customer details form
- Total amount calculation

### Booking Confirmation (`/booking-confirmation/:id`)
- Confirmation message with booking reference
- Event details and seat information
- QR code ticket display
- Download/share options

### My Bookings (`/bookings`)
- List of user's bookings
- Status indicators (Confirmed, Pending, Cancelled)
- Quick actions (View Details, Cancel)
- Booking reference for each ticket

### Profile Page (`/profile`)
- User account information
- Account type and role display
- Quick navigation to user dashboard
- Logout functionality

### Admin Dashboard (`/admin`)
- System-wide statistics
- User management table
- System settings access

### Organizer Dashboard (`/organizer`)
- Create event button
- Event management cards
- Revenue tracking
- Seat occupancy analytics

## Key Features Implementation

### Authentication Flow
1. User registers or logs in
2. Token stored in localStorage
3. Automatic redirect based on user role
4. Token included in all API requests via interceptor
5. Auto-logout on 401 response

### Seat Selection
- Real-time seat status from backend
- Prevent booking unavailable seats
- Visual feedback for selected seats
- Price calculation based on category
- Hold mechanism with TTL

### Booking Process
1. Select seats from interactive map
2. Review selected seats and pricing
3. Enter customer details
4. Submit booking
5. Receive confirmation with booking reference
6. QR code generated and displayed

## Styling Guidelines

All components use shadcn/ui with Tailwind CSS:
- Responsive design (mobile-first)
- Consistent spacing and sizing
- Professional typography hierarchy
- Proper color contrast for accessibility
- Shadow and border utilities for depth

## Performance

- Client-side routing for fast navigation
- Image lazy loading on event cards
- Optimized bundle with Turbopack
- CSS-in-JS with Tailwind for minimal CSS
- Local storage for auth persistence

## Deployment

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
# NEXT_PUBLIC_API_URL=https://your-backend-url.com
```

### Other Platforms

- **Build**: `pnpm build`
- **Start**: `pnpm start`
- **Environment**: Set `NEXT_PUBLIC_API_URL` to your backend URL

## Troubleshooting

### Backend Connection Issues
- Ensure backend is running on port 5001
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify CORS is enabled in backend
- Check browser console for error messages

### Seat Selection Not Working
- Verify backend is returning seat data
- Check for JavaScript errors in console
- Ensure user is authenticated

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && pnpm install`
- Check Node.js version compatibility

## API Response Format

The frontend expects the backend to return data in specific formats. Ensure your backend returns:

### Events Endpoint
```json
{
  "id": "event1",
  "title": "Event Title",
  "type": "movie",
  "date": "2026-08-20",
  "time": "7:00 PM",
  "venueId": "venue1",
  "organiserId": "org1",
  "poster": "/uploads/poster.jpg",
  "prices": {
    "Premium": 500,
    "Standard": 300
  },
  "seats": [
    {
      "seatNo": "A1",
      "category": "Premium",
      "status": "available",
      "holdBy": null,
      "holdExpiry": null,
      "bookingId": null
    }
  ]
}
```

## Component Libraries Used

- **shadcn/ui**: Card, Button, Input, Label, Badge, Alert, DropdownMenu, Select
- **lucide-react**: Icons for UI elements
- **axios**: HTTP requests
- **zustand**: State management

## Contributing

When modifying the frontend:
1. Keep styling consistent with black & white theme
2. Use existing shadcn/ui components
3. Maintain responsive design
4. Update this documentation
5. Test on mobile and desktop

## License

This project is part of the TicketHub system. All rights reserved.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API response formats
3. Check browser console for errors
4. Verify backend is running correctly
5. Contact backend developer for API issues
