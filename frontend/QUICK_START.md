# TicketHub Frontend - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd /path/to/project
pnpm install
```

### Step 2: Configure Backend URL
```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:5001" > .env.local
```

### Step 3: Start Development Server
```bash
pnpm dev
```

✅ **Done!** Open http://localhost:3000

---

## 📋 Default Test Credentials

### Customer
```
Email: john@test.com
Password: 123456
```

### Event Organizer
```
Email: organiser@test.com
Password: 123456
```

### System Admin
```
Email: admin@test.com
Password: 123456
```

---

## 🗺️ Main Routes

| Route | Purpose | Role |
|-------|---------|------|
| `/` | Browse events | Public |
| `/register` | Create account | Public |
| `/login` | Sign in | Public |
| `/event/:id` | Book seats | Customer |
| `/booking-confirmation/:id` | View confirmation | Customer |
| `/bookings` | View my bookings | Customer |
| `/profile` | User profile | All |
| `/organizer` | Manage events | Organizer |
| `/admin` | System dashboard | Admin |

---

## 🎨 Design Highlights

**Theme**: Pure Black & White
- Clean, professional appearance
- All components from shadcn/ui
- Fully responsive mobile design
- Accessibility compliant

---

## 🔧 Important Files

```
app/
├── layout.tsx              ← Root navbar
├── page.tsx                ← Home page
├── login/page.tsx          ← Authentication
├── register/page.tsx       ← Registration
├── event/[id]/page.tsx     ← Seat selection
├── booking-confirmation/[id]/page.tsx  ← Confirmation
├── bookings/page.tsx       ← Booking history
├── profile/page.tsx        ← User profile
├── admin/page.tsx          ← Admin dashboard
└── organizer/page.tsx      ← Organizer dashboard

lib/
├── api.ts                  ← API client
└── store.ts                ← Auth state

components/
├── navbar.tsx              ← Navigation bar
└── ui/                     ← shadcn/ui components
```

---

## 📱 Key Features

✅ **Browse Events**
- Real-time availability
- Pricing display
- Event details

✅ **Book Seats**
- Interactive seat map
- Visual status indicators
- Price calculation

✅ **Manage Bookings**
- View booking history
- See confirmation details
- Cancel bookings

✅ **Authentication**
- Register new accounts
- Login with role selection
- Token-based security

✅ **Admin Tools**
- System statistics
- User management
- Event tracking

---

## 🐛 Troubleshooting

### "Failed to load events"
- Check backend is running on port 5001
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for errors

### "Module not found: Can't resolve '@/components/ui/select'"
```bash
pnpm exec shadcn add select --yes
```

### Build errors
```bash
rm -rf .next node_modules
pnpm install
pnpm dev
```

### Port 3000 already in use
```bash
pnpm dev -p 3001
```

---

## 📦 Available Commands

```bash
# Development
pnpm dev                    # Start dev server

# Production
pnpm build                  # Build for production
pnpm start                  # Start production server

# Code quality
pnpm lint                   # Run ESLint
pnpm format                 # Format code

# Clean
pnpm clean                  # Clear build cache
```

---

## 🎯 Common Tasks

### Adding a New Page
1. Create `app/new-feature/page.tsx`
2. Import components from `@/components/ui`
3. Use `useAuthStore()` for auth
4. Use `api.get()` / `api.post()` for API calls

### Styling Components
- Use Tailwind CSS classes
- Follow shadcn/ui patterns
- Maintain black & white theme
- Use consistent spacing (4px grid)

### Making API Calls
```typescript
import api from '@/lib/api';

const response = await api.get('/events');
const booking = await api.post(`/events/${id}/book`, data);
```

### Using Authentication
```typescript
import { useAuthStore } from '@/lib/store';

const { user, isAuthenticated, logout } = useAuthStore();
```

---

## 🔐 Authentication Flow

1. **Register** → Create account with email & password
2. **Login** → Receive JWT token
3. **Token Stored** → Saved in localStorage
4. **Auto-Include** → Sent in all API requests
5. **Auto-Logout** → On 401 response

---

## 📊 Database Schema Integration

The frontend expects:

**Events Table**
- id, title, type, date, time
- venue info, prices
- seat array with status

**Users Table**
- id, name, email, password (hashed)
- role (customer/organiser/admin)

**Bookings Table**
- id, userId, eventId
- seats, totalPrice, status
- bookingReference, QR code

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
vercel
# Set NEXT_PUBLIC_API_URL in dashboard
```

### Self-Hosted
```bash
pnpm build
pnpm start
# Set environment variables
```

### Docker
```bash
docker build -t tickethub .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://api:5001 tickethub
```

---

## 📚 Documentation

- **Setup Details**: See `SETUP_GUIDE.md`
- **Full Overview**: See `PROJECT_SUMMARY.md`
- **Theme Variables**: See `app/globals.css`

---

## ✨ What's Included

- ✅ 8+ complete pages
- ✅ 100% shadcn/ui components
- ✅ Authentication system
- ✅ Role-based access
- ✅ API integration
- ✅ Responsive design
- ✅ Production-ready code
- ✅ Comprehensive documentation

---

## 🎓 Learning Resources

- Next.js: https://nextjs.org/docs
- Tailwind CSS: https://tailwindcss.com/docs
- shadcn/ui: https://ui.shadcn.com
- Zustand: https://github.com/pmndrs/zustand
- Axios: https://axios-http.com/docs

---

## 💡 Pro Tips

1. Use **React DevTools** to inspect state
2. Check **Network Tab** for API calls
3. Use **Console** to test auth: `localStorage.getItem('token')`
4. Test with all 3 roles for full feature view
5. Read error messages in network response

---

## 🤝 Need Help?

1. Check the troubleshooting section above
2. Review API endpoint responses
3. Verify backend is running
4. Check environment variables
5. Inspect browser console

---

**Status**: Ready to use  
**Version**: 1.0.0  
**Theme**: Black & White  
**Components**: 100% shadcn/ui
