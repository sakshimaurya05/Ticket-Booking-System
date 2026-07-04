'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { setUser, setToken } = useAuthStore();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/register', {
        name,
        email,
        password,
        role,
      });

      // Handle both 204 No Content and 200 OK responses
      let token = '';
      let user = null;

      // Check for token in response body first
      if (response.data?.token) {
        token = response.data.token;
        user = response.data.user;
      } else {
        // Check for token in Authorization header (for 204 responses)
        const authHeader = response.headers.authorization || response.headers['authorization'];
        if (authHeader) {
          token = authHeader.startsWith('Bearer ') 
            ? authHeader.slice(7) 
            : authHeader;
        }
      }

      if (token) {
        // Auto-login the user after registration
        localStorage.setItem('token', token);
        setToken(token);

        // If we have user data from response, use it
        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
          setUser(user);
          router.push('/');
        } else {
          // Otherwise, try to fetch user profile
          try {
            const userResponse = await api.get('/profile');
            const userData = userResponse.data;
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            router.push('/');
          } catch (profileErr) {
            // If profile fetch fails, still redirect to home
            router.push('/');
          }
        }
      } else {
        // No token in response, redirect to login
        setSuccess(true);
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');

        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }
    } catch (err: any) {
      console.error('[v0] Registration error:', err);
      const errorMsg = err.response?.data?.message 
        || err.response?.data?.error 
        || err.message 
        || 'Registration failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-black mb-2">Create Account</h1>
          <p className="text-gray-600">Join TicketHub and start booking tickets</p>
        </div>

        <Card className="border-2 border-gray-200">
          <CardHeader>
            <CardTitle className="text-black">Sign Up</CardTitle>
            <CardDescription>Register as a customer, organiser, or admin</CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-6 border-2 border-red-500 bg-red-50">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-6 border-2 border-green-500 bg-green-50">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-sm text-green-700">
                  Account created successfully! Redirecting to login...
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleRegister} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-black font-semibold">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-2 border-gray-200 h-11 text-base focus:border-black"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-black font-semibold">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-2 border-gray-200 h-11 text-base focus:border-black"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role" className="text-black font-semibold">
                  Account Type
                </Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="border-2 border-gray-200 h-11 text-base focus:border-black">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">Customer (Book tickets)</SelectItem>
                    <SelectItem value="organiser">Organiser (Create events)</SelectItem>
                    <SelectItem value="admin">Admin (Manage system)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-black font-semibold">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-2 border-gray-200 h-11 text-base focus:border-black"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-black font-semibold">
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="border-2 border-gray-200 h-11 text-base focus:border-black"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white hover:bg-gray-800 h-11 font-semibold rounded-lg transition-colors duration-200"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-black hover:underline">
                  Sign in here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
