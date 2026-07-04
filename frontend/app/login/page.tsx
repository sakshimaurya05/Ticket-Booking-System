'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUser, setToken } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/login', { email, password });
      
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

      if (!token) {
        setError('No authentication token received. Please try again.');
        return;
      }

      // Store token
      localStorage.setItem('token', token);
      setToken(token);

      // If we have user data from response, use it
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        
        if (user.role === 'admin') {
          router.push('/admin');
        } else if (user.role === 'organiser') {
          router.push('/organizer');
        } else {
          router.push('/');
        }
      } else {
        // Otherwise, try to fetch user profile
        try {
          const userResponse = await api.get('/profile');
          const userData = userResponse.data;
          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);

          if (userData.role === 'admin') {
            router.push('/admin');
          } else if (userData.role === 'organiser') {
            router.push('/organizer');
          } else {
            router.push('/');
          }
        } catch (profileErr) {
          // If profile fetch also fails, just redirect to home
          router.push('/');
        }
      }
    } catch (err: any) {
      console.error('[v0] Login error:', err);
      const errorMsg = err.response?.data?.message 
        || err.response?.data?.error 
        || err.message 
        || 'Login failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Demo credentials helper
  const demoCredentials = [
    { role: 'Customer', email: 'john@test.com', password: '123456' },
    { role: 'Organiser', email: 'organiser@test.com', password: '123456' },
    { role: 'Admin', email: 'admin@test.com', password: '123456' },
  ];

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-black mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to your TicketHub account</p>
        </div>

        <Card className="border-2 border-gray-200">
          <CardHeader>
            <CardTitle className="text-black">Login</CardTitle>
            <CardDescription>Enter your credentials to continue</CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-6 border-2 border-red-500 bg-red-50">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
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

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white hover:bg-gray-800 h-11 font-semibold rounded-lg transition-colors duration-200"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-4">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="font-semibold text-black hover:underline">
                  Sign up here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Demo Credentials Section */}
        <div className="mt-8 p-4 bg-gray-100 rounded-lg border-2 border-gray-200">
          <h3 className="text-sm font-bold text-black mb-3">Demo Credentials</h3>
          <div className="space-y-2">
            {demoCredentials.map((cred) => (
              <div key={cred.email} className="text-xs bg-white p-3 rounded border border-gray-200">
                <div className="font-semibold text-black">{cred.role}</div>
                <div className="text-gray-600 mt-1">
                  <div>Email: <span className="font-mono text-black">{cred.email}</span></div>
                  <div>Pass: <span className="font-mono text-black">{cred.password}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
