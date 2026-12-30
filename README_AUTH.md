# Snabb Auth System Setup

## Files Modified

1. **`src/contexts/AuthContext.jsx`** - New file containing:
   - `AuthProvider` component with Supabase auth state
   - `useAuth` hook to access user, profile, loading state
   - `signUp(email, password, fullName, role)` function
   - `signIn(email, password)` function
   - `signOut()` function
   - `updateProfile(updates)` function

2. **`src/pages/Login.jsx`** - Login form page
   - Email/password fields
   - "Don't have account? Sign up" link
   - Redirects to `/` on success

3. **`src/pages/Signup.jsx`** - Signup form page
   - Full name, email, password fields
   - Role selector: Rider vs Driver
   - Redirects to `/login` on success

4. **`src/components/ProtectedRoute.jsx`** - Route protector
   - Uses `useAuth()` first, falls back to Supabase session
   - Redirects to `/login` if not authenticated
   - Keeps demo user fallback intact

5. **`src/components/Navbar.jsx`** - Updated navigation
   - Shows Login/Signup when not authenticated
   - Shows user name + Logout when authenticated
   - Mobile-responsive menu

6. **`src/pages/Home.jsx`** - Updated booking flow
   - Uses `useAuth()` to get current user
   - `handleBooking` inserts ride with `user.id` directly
   - Falls back to local demo booking if Supabase call fails
   - Shows "Please log in" error if no user

7. **`src/App.jsx`** - Wrapped with `<AuthProvider>`

## Environment Variables

Ensure `.env.local` exists in project root with:

```
NEXT_PUBLIC_SUPABASE_URL=https://fnhrljkbllsxyqawzecw.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_oF41pHfPx9pRTy3Ja1KZFQ_6NPwqzZ5
```

## Auth Flow

1. User visits `http://localhost:3002`
2. Clicks "Sign Up" or "Login"
3. AuthContext fetches/saves session to Supabase
4. User redirected to `/`
5. Can now book rides - `handleBooking` uses `user.id` for Supabase insert
6. Profile auto-created if doesn't exist
7. Rides appear in `My Rides` page
8. Logout clears session

## Pages

- `/` - Home (book rides)
- `/login` - Login form
- `/signup` - Signup form
- `/my-rides` - User's ride history (ProtectedRoute)
- `/driver` - Driver dashboard (ProtectedRoute, role check)

## Components Using Auth

- `AuthProvider` - wraps app in `src/App.jsx`
- `useAuth` hook - used in `Home.jsx`, `ProtectedRoute.jsx`, `Navbar.jsx`
- `Login`, `Signup` pages - call `signIn` / `signUp`
- `Navbar` - shows/hides based on auth state
- `ProtectedRoute` - guards `/my-rides` and `/driver`
- `Home.jsx` `handleBooking` - inserts rides with auth user