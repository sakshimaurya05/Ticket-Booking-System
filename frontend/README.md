# TicketHub - Event Ticket Booking Frontend

A modern, clean black and white themed ticket booking frontend built with Next.js 16, React 19, and shadcn/ui components. This frontend is designed to work with the ticket booking backend API running on port 5001.

## 🎨 Design

- **Theme**: Pure black and white color scheme
- **Components**: 100% shadcn/ui components
- **Responsive**: Mobile-first design with Tailwind CSS
- **Icons**: Lucide React icons throughout
- **State Management**: Zustand for auth, SWR for data fetching

## 🚀 Features

### Public Pages
- **Home Page** (`/`) - Browse all available events with real-time data from backend
- **Login** (`/login`) - User authentication with demo credentials
- **Register** (`/register`) - New user registration with role selection

### Customer Features (After Login)
- **Event Details** (`/event/[id]`) - Interactive seat selection and booking
- **Seat Visualization** - Visual seat map with availability status
- **Booking Management** (`/bookings`) - View and cancel bookings
- **Booking Confirmation** (`/booking-confirmation/[id]`) - QR code generation and booking details
- **Profile** (`/profile`) - User account information and settings

### UI Components Used
- Button
- Card
- Dialog
- Form
- Input
- Label
- Alert
- Badge
- Tabs
- Dropdown Menu

## 📋 Setup

### Prerequisites
- Node.js 18+ and pnpm
- Backend API running on `http://localhost:5001`

### Installation

1. **Install dependencies**:
```bash
pnpm install
```

2. **Configure environment**:
The `.env.local` file is already configured to connect to the backend:
```
NEXT_PUBLIC_API_URL=http://localhost:5001
```

3. **Start the development server**:
```bash
pnpm dev
```

The frontend will be available at `http://localhost:3000`

## 🔑 Demo Credentials

Use these credentials to test the application:

**Customer Account:**
- Email: `john@test.com`
- Password: `123456`
- Role: Customer

**Admin Account:**
- Email: `admin@test.com`
- Password: `123456`
- Role: Admin

**Event Organizer Account:**
- Email: `organiser@test.com`
- Password: `123456`
- Role: Event Organizer

## 🗂️ Project Structure

```
app/
├── layout.tsx           # Root layout with navbar
├── page.tsx             # Home page - events listing
├── login/
│   └── page.tsx         # Login page
├── register/
│   └── page.tsx         # Registration page
├── event/
│   └── [id]/
│       └── page.tsx     # Event details and seat selection
├── bookings/
│   └── page.tsx         # User's booking history
├── booking-confirmation/
│   └── [id]/
│       └── page.tsx     # Booking confirmation with QR code
├── profile/
│   └── page.tsx         # User profile
└── globals.css          # Global styles with black/white theme

components/
├── navbar.tsx           # Navigation component
└── ui/                  # shadcn components
    ├── button.tsx
    ├── card.tsx
    ├── dialog.tsx
    ├── form.tsx
    ├── input.tsx
    ├── label.tsx
    ├── alert.tsx
    ├── badge.tsx
    ├── tabs.tsx
    └── dropdown-menu.tsx

lib/
├── api.ts               # Axios API client with token interceptor
├── store.ts             # Zustand auth state management
└── utils.ts             # Utility functions
```

## 🔌 API Integration

The frontend communicates with the backend API at `http://localhost:5001`. Key endpoints:

### Authentication
- `POST /login` - User login
- `POST /register` - User registration
- `GET /profile` - Get current user profile

### Events
- `GET /events` - List all events
- `GET /events/:id` - Get event details
- `GET /events/:id/seats` - Get seat availability

### Bookings
- `POST /events/:id/hold` - Hold seats (10-minute expiry)
- `POST /events/:id/book` - Confirm booking
- `GET /bookings` - Get user's booking history
- `DELETE /bookings/:id` - Cancel booking

### Waitlist
- `POST /events/:id/waitlist` - Join waitlist
- `GET /offers` - Get waitlist offers
- `POST /offers/:id/accept` - Accept waitlist offer

## 🎯 How to Use

### 1. **Browsing Events**
- Navigate to the home page to see all available events
- Event cards display:
  - Event poster (if available)
  - Event name and type
  - Date and time
  - Premium and Standard pricing
  - Available seat count
  - "Book Now" button

### 2. **Booking Tickets**
- Click "Book Now" on any event
- Select seats from the interactive seat map:
  - White bordered seats = Available
  - Black filled seats = Already booked
  - Gray seats = Currently held by someone
- Click seats to select them (they turn black)
- View total price in the sidebar
- Click "Hold & Seats" button
- Complete booking immediately (10-minute hold)

### 3. **Managing Bookings**
- Go to "My Bookings" to view all your bookings
- Each booking shows:
  - Booking reference number
  - Selected seats
  - Total amount paid
  - Booking date
  - "View Details" and "Cancel" buttons
- View booking details with QR code for venue entry
- Cancel bookings if needed

### 4. **User Profile**
- Click on your name in the navbar to access profile
- View account details (name, email, role)
- Quick access to bookings and events
- Logout option

## 🎨 Styling

The application uses:
- **Tailwind CSS v4** with black and white color scheme
- **Custom CSS variables** in `globals.css` for theming
- **shadcn components** with default black/white styling
- **Responsive design** with mobile-first approach
- **Lucide React icons** for visual clarity

## 🔐 Authentication

- JWT tokens stored in localStorage
- Automatic token injection in API requests
- Auto-redirect to login for protected routes
- Logout clears token and session

## 📱 Responsive Design

The frontend is fully responsive:
- **Mobile** (< 768px) - Stacked layout, optimized touch targets
- **Tablet** (768px - 1024px) - 2-column grids where applicable
- **Desktop** (> 1024px) - Full 3-column grid layouts

## ⚙️ Configuration

### Environment Variables
```
NEXT_PUBLIC_API_URL=http://localhost:5001
```

Change this if your backend is running on a different port or host.

## 🚀 Deployment

To build for production:
```bash
pnpm build
pnpm start
```

The app will be optimized and ready for deployment to Vercel or any Node.js hosting platform.

## 📦 Dependencies

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **Tailwind CSS 4** - Utility-first CSS
- **shadcn/ui** - Pre-built UI components
- **Zustand** - State management
- **Axios** - HTTP client
- **Lucide React** - Icons
- **SWR** - Data fetching (optional, can be added)

## 🐛 Troubleshooting

### "Failed to load events" Error
- Ensure the backend is running on `http://localhost:5001`
- Check that `NEXT_PUBLIC_API_URL` in `.env.local` is correct
- Verify CORS is enabled on the backend

### Login Not Working
- Verify backend is running
- Check demo credentials are correct
- Clear browser cache and localStorage if needed

### Seats Not Loading
- Ensure you're on the event details page
- Check browser console for API errors
- Verify event ID exists in the URL

## 📝 Notes

- All prices are displayed in Indian Rupees (₹)
- Seat holds expire after 10 minutes of inactivity
- Seats are organized by rows (A-E) and numbers (1-8)
- Premium seats are in rows A-B, Standard seats in rows C-E
- QR codes are generated for each booking for venue entry

## 🤝 Contributing

This frontend is designed to work seamlessly with the provided ticket booking backend. Ensure any modifications maintain compatibility with the API endpoints.
