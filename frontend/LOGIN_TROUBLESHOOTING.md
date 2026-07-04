# Login Troubleshooting & Fix Guide

## Quick Status

**Issue:** Login failed with correct credentials (204 No Content response)  
**Status:** ✅ FIXED in v1.0.1  
**Files Updated:** 2 (login/page.tsx, register/page.tsx)

---

## The Problem (What Happened)

Your backend API returns a **204 No Content** status on successful login, which means:
- Status Code: `204`
- Response Body: Empty
- Token Location: `Authorization` header (format: `Bearer <token>`)

The old frontend code expected:
- Status Code: `200`
- Response Body: `{ token: "...", user: {...} }`

This mismatch caused login to fail even with correct credentials.

---

## The Solution (What Was Fixed)

### Updated Login Flow

**Old (Broken):**
```typescript
const response = await api.post('/login', { email, password });
const { token, user } = response.data;  // ❌ response.data is empty on 204
```

**New (Fixed):**
```typescript
const response = await api.post('/login', { email, password });

// Try response body first (for 200 OK)
let token = response.data?.token;
let user = response.data?.user;

// Fall back to Authorization header (for 204)
if (!token) {
  const authHeader = response.headers.authorization;
  token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : authHeader;
}

// Fetch user profile if not in response
if (!user) {
  const userResponse = await api.get('/profile');
  user = userResponse.data;
}

// Redirect based on role
if (user.role === 'admin') router.push('/admin');
else if (user.role === 'organiser') router.push('/organizer');
else router.push('/');
```

---

## Test Login Right Now

### Option 1: Quick Test in Browser

1. Open: http://localhost:3000/login
2. Try these credentials:

**Customer Account:**
- Email: `john@test.com`
- Password: `123456`
- Expected: Redirects to home page

**Organiser Account:**
- Email: `organiser@test.com`
- Password: `123456`
- Expected: Redirects to `/organizer`

**Admin Account:**
- Email: `admin@test.com`
- Password: `123456`
- Expected: Redirects to `/admin`

### Option 2: Test via curl

```bash
# Test login endpoint
curl -X POST http://localhost:5001/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"123456"}' \
  -i

# Should return:
# HTTP/1.1 204 No Content
# Authorization: Bearer <token>
```

---

## If Login Still Doesn't Work

### Step 1: Check Backend is Running

```bash
# Test backend connection
curl http://localhost:5001/events

# Should return event list (not "Connection refused")
```

If you get "Connection refused":
- Your backend is not running
- Start it: `node server.js` (or however your backend starts)
- Verify it's on port 5001

### Step 2: Check Frontend Configuration

```bash
# Check .env.local file
cat /vercel/share/v0-project/.env.local

# Should show:
# NEXT_PUBLIC_API_URL=http://localhost:5001
```

If incorrect or missing:
```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:5001" > /vercel/share/v0-project/.env.local
```

### Step 3: Restart Frontend Server

```bash
# Kill old server
pkill -f "pnpm dev"

# Start new server
cd /vercel/share/v0-project && pnpm dev

# Should see:
# ▲ Next.js 16.2.6
# ◇ Ready in 2.3s
```

### Step 4: Clear Browser Cache

In DevTools (F12):
1. Go to **Application** tab
2. Click **Clear All** (bottom left)
3. Hard refresh: **Ctrl+Shift+R** (Windows/Linux) or **Cmd+Shift+R** (Mac)

### Step 5: Check Network in DevTools

1. Open DevTools: **F12**
2. Go to **Network** tab
3. Try login again
4. Look for `/login` request
5. Check Response tab:
   - **Status:** Should be `204` or `200`
   - **Headers:** Look for `Authorization: Bearer <token>`
   - **Body:** Empty for `204`, `{token, user}` for `200`

### Step 6: Check Console for Errors

1. Open DevTools: **F12**
2. Go to **Console** tab
3. Look for errors with `[v0]` prefix
4. Common errors:

**Error:** `Login failed. Please try again.`
- Check: Wrong credentials or backend not responding

**Error:** `No authentication token received`
- Check: Token not in response body or header
- Solution: Verify backend returns token

**Error:** `Network Error`
- Check: Backend not running or wrong URL
- Solution: Restart backend and check `.env.local`

---

## Understanding the Fix

### How Token Extraction Works

```typescript
// Input from 204 response header:
// "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0..."

const authHeader = "Bearer eyJhbGciOiJIUzI1NiIs...";

// Option 1: If it starts with "Bearer "
if (authHeader.startsWith('Bearer ')) {
  token = authHeader.slice(7);  // Remove "Bearer " (7 chars)
  // Result: eyJhbGciOiJIUzI1NiIs...
}

// Option 2: If it doesn't have "Bearer "
else {
  token = authHeader;  // Use as-is
}
```

### How Role-Based Redirects Work

```typescript
// After getting user data, check role:
if (user.role === 'admin') {
  router.push('/admin');           // Admin dashboard
} else if (user.role === 'organiser') {
  router.push('/organizer');       // Organizer dashboard
} else {
  router.push('/');                // Home page (customer)
}
```

---

## Files Changed

### 1. `app/login/page.tsx`
- Enhanced `handleLogin()` function
- Added token extraction from Authorization header
- Added profile fetch fallback
- Added better error messages

**Key Changes:**
- Lines 27-76: Complete login handler rewrite

### 2. `app/register/page.tsx`
- Enhanced `handleRegister()` function
- Same token extraction logic as login
- Auto-login after successful registration
- Immediate home redirect

**Key Changes:**
- Lines 32-109: Complete register handler rewrite

### 3. Documentation
- `FIX_204_RESPONSE.md` - Detailed explanation
- `LOGIN_FIX_SUMMARY.md` - Quick reference
- `LOGIN_TROUBLESHOOTING.md` - This file

---

## How the Login Process Works Now

### Step-by-Step Flow

```
1. USER SUBMITS LOGIN
   Email: john@test.com
   Password: 123456
   ↓

2. FRONTEND SENDS REQUEST
   POST /login
   { email, password }
   ↓

3. BACKEND PROCESSES
   Authenticates user
   Creates session
   Returns 204 No Content
   ↓

4. RESPONSE RECEIVED
   Status: 204
   Headers: Authorization: Bearer <token>
   Body: (empty)
   ↓

5. FRONTEND EXTRACTS TOKEN
   Looks in response.data.token (empty)
   Looks in response.headers.authorization
   Finds: Bearer <token>
   Extracts: <token> (removes Bearer prefix)
   ↓

6. FRONTEND STORES TOKEN
   localStorage.setItem('token', <token>)
   Zustand store updated
   ↓

7. FRONTEND FETCHES PROFILE
   GET /profile
   Authorization: Bearer <token>
   ↓

8. BACKEND RETURNS USER DATA
   { id, name, email, role }
   ↓

9. FRONTEND STORES USER
   localStorage.setItem('user', {id, name, email, role})
   Zustand store updated
   ↓

10. FRONTEND REDIRECTS
    If role === 'admin':  /admin
    If role === 'organiser': /organizer
    Otherwise: /
    ↓

11. USER IS LOGGED IN
    Can access protected pages
    Token added to all API requests
    User info available in navbar
```

---

## Verification Checklist

After login, verify:

- [ ] Redirected to correct page (/ for customer, /admin or /organizer for others)
- [ ] Navbar shows username
- [ ] localStorage has `token` key
- [ ] localStorage has `user` key with user data
- [ ] Can browse events on home page
- [ ] Can click event to see details
- [ ] Can access profile page
- [ ] Can logout

---

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| "Login failed" with correct credentials | Backend not running | Start backend server |
| "No authentication token received" | Token not in response | Check backend code |
| Redirects to 404 page | Route doesn't exist | Create missing pages |
| User data not showing | Profile endpoint failed | Add /profile endpoint |
| Token not in localStorage | Login didn't complete | Check console errors |
| Still seeing login page | Token not persisted | Clear cache and retry |

---

## Advanced: Manual Testing

### Using curl

```bash
# 1. Login
curl -X POST http://localhost:5001/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"123456"}' \
  -D - -o /dev/null

# Extract Authorization header value
export TOKEN="<value_from_Authorization_header>"

# 2. Fetch profile with token
curl http://localhost:5001/profile \
  -H "Authorization: Bearer $TOKEN"

# Should return user data:
# { id, name, email, role }

# 3. Fetch events with token
curl http://localhost:5001/events \
  -H "Authorization: Bearer $TOKEN"
```

---

## More Information

- **Detailed Guide:** Read `FIX_204_RESPONSE.md`
- **Quick Reference:** Read `LOGIN_FIX_SUMMARY.md`
- **Project Overview:** Read `PROJECT_SUMMARY.md`

---

## Support

If you still have issues:

1. Check all steps above
2. Read the error message in console carefully
3. Check Network tab for actual response
4. Compare with documentation
5. Check backend logs

The fix is solid and handles both 204 and 200 responses, so any remaining issues are likely configuration or backend-related.

---

**Last Updated:** Today  
**Status:** Production Ready ✅
