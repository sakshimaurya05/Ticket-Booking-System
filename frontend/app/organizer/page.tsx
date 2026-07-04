'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { Loader2, AlertCircle, Plus, BarChart3, Calendar, Users, TrendingUp, ArrowLeft } from 'lucide-react';

interface EventStats {
  id: string;
  title: string;
  date: string;
  totalBookings: number;
  revenue: number;
  totalSeats: number;
  availableSeats: number;
  filledPercentage: number;
}

export default function OrganizerPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [events, setEvents] = useState<EventStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'organiser') {
      router.push('/');
      return;
    }
    fetchOrganizerData();
  }, [isAuthenticated, user?.role]);

  const fetchOrganizerData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/organizer/events');
      setEvents(response.data.events);
      setTotalRevenue(response.data.totalRevenue);
      setTotalBookings(response.data.totalBookings);
    } catch (err: any) {
      setError('Failed to load organizer data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-black" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Back Button */}
        <Link href="/" className="flex items-center gap-2 text-black hover:text-gray-700 mb-8 font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2">Organizer Dashboard</h1>
            <p className="text-gray-600">Manage your events and track performance</p>
          </div>
          <Link href="/create-event">
            <Button className="bg-black text-white hover:bg-gray-800 h-11 font-semibold flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Event
            </Button>
          </Link>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 border-2 border-red-500 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Total Bookings</p>
                  <p className="text-3xl font-bold text-black mt-2">{totalBookings}</p>
                </div>
                <Users className="w-8 h-8 text-black opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Total Revenue</p>
                  <p className="text-3xl font-bold text-black mt-2">₹{totalRevenue.toLocaleString()}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-black opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Active Events</p>
                  <p className="text-3xl font-bold text-black mt-2">{events.length}</p>
                </div>
                <Calendar className="w-8 h-8 text-black opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events List */}
        <Card className="border-2 border-gray-200">
          <CardHeader className="bg-gray-50 border-b-2 border-gray-200">
            <CardTitle className="text-2xl text-black flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Your Events
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-6">
            {events.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-medium mb-4">No events yet</p>
                <Link href="/create-event">
                  <Button className="bg-black text-white hover:bg-gray-800">
                    Create Your First Event
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div>
                        <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Event</p>
                        <p className="font-bold text-black text-lg line-clamp-2">{event.title}</p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Date</p>
                        <p className="font-semibold text-black">
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Bookings</p>
                        <p className="font-bold text-black text-lg">{event.totalBookings}</p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Occupancy</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-black"
                              style={{ width: `${event.filledPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-black w-10 text-right">
                            {Math.round(event.filledPercentage)}%
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <p className="font-bold text-black text-lg">₹{event.revenue.toLocaleString()}</p>
                        <Link href={`/event/${event.id}`}>
                          <Button variant="outline" size="sm" className="border-2 border-black text-black hover:bg-gray-100">
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
