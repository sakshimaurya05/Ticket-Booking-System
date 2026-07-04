'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuthStore } from '@/lib/store';
import { ArrowLeft, User, Mail, Shield, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated]);

  if (!mounted) return null;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const getRoleColor = (role: string) => {
    if (role === 'admin') return 'bg-purple-100 text-purple-800 border-purple-300';
    if (role === 'organiser') return 'bg-blue-100 text-blue-800 border-blue-300';
    return 'bg-green-100 text-green-800 border-green-300';
  };

  const getRoleDescription = (role: string) => {
    if (role === 'admin') return 'System Administrator';
    if (role === 'organiser') return 'Event Organiser';
    return 'Customer';
  };

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Back Button */}
        <Link href="/" className="flex items-center gap-2 text-black hover:text-gray-700 mb-8 font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account information</p>
        </div>

        {/* Profile Card */}
        <Card className="border-2 border-gray-200 mb-6">
          <CardHeader className="bg-gray-50 border-b-2 border-gray-200">
            <CardTitle className="text-2xl text-black">Account Information</CardTitle>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            {/* Name */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <User className="w-5 h-5 text-black" />
                <p className="text-sm text-gray-600 font-semibold uppercase">Full Name</p>
              </div>
              <p className="text-xl font-bold text-black ml-8">{user?.name || 'Not provided'}</p>
            </div>

            {/* Email */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Mail className="w-5 h-5 text-black" />
                <p className="text-sm text-gray-600 font-semibold uppercase">Email Address</p>
              </div>
              <p className="text-lg text-gray-700 font-mono ml-8 break-all">{user?.email || 'Not provided'}</p>
            </div>

            {/* Role */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-black" />
                <p className="text-sm text-gray-600 font-semibold uppercase">Account Type</p>
              </div>
              <div className="ml-8">
                <div className={`inline-block px-4 py-2 rounded-lg border-2 font-semibold text-sm ${getRoleColor(user?.role || 'customer')}`}>
                  {getRoleDescription(user?.role || 'customer')}
                </div>
                <p className="text-xs text-gray-500 mt-2 font-mono">Role: {user?.role}</p>
              </div>
            </div>

            {/* Account Status */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 font-semibold mb-2">Account Status</p>
              <p className="text-green-700 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                Active
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card className="border-2 border-gray-200 mb-6">
          <CardHeader className="bg-gray-50 border-b-2 border-gray-200">
            <CardTitle className="text-lg text-black">Quick Links</CardTitle>
          </CardHeader>

          <CardContent className="pt-6">
            <div className="space-y-3">
              <Link href="/">
                <Button className="w-full bg-black text-white hover:bg-gray-800 h-11 font-semibold justify-start">
                  Browse Events
                </Button>
              </Link>

              {user?.role === 'customer' && (
                <Link href="/bookings">
                  <Button className="w-full border-2 border-black text-black hover:bg-gray-100 h-11 font-semibold justify-start">
                    My Bookings
                  </Button>
                </Link>
              )}

              {user?.role === 'organiser' && (
                <Link href="/organizer">
                  <Button className="w-full border-2 border-black text-black hover:bg-gray-100 h-11 font-semibold justify-start">
                    Organizer Dashboard
                  </Button>
                </Link>
              )}

              {user?.role === 'admin' && (
                <Link href="/admin">
                  <Button className="w-full border-2 border-black text-black hover:bg-gray-100 h-11 font-semibold justify-start">
                    Admin Dashboard
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Logout Section */}
        <Card className="border-2 border-red-300 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 mb-4">
              Want to sign out of your account? Click the button below to logout securely.
            </p>
            <Button
              onClick={handleLogout}
              className="w-full bg-red-600 text-white hover:bg-red-700 h-11 font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
