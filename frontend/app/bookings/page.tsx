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
import { Loader2, AlertCircle, Calendar, Clock, Ticket, ArrowLeft } from 'lucide-react';

interface Booking {
  id: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  seats: string[];
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  bookingReference: string;
  createdAt: string;
}

export default function BookingsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchBookings();
  }, [isAuthenticated]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings');
      setBookings(response.data);
    } catch (err: any) {
      setError('Failed to load bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'confirmed') return 'bg-green-100 text-green-800 border-green-300';
    if (status === 'pending') return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-red-100 text-red-800 border-red-300';
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (err: any) {
      setError('Failed to cancel booking');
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
        {/* Back Button and Header */}
        <div className="mb-8">
          <Link href="/" className="flex items-center gap-2 text-black hover:text-gray-700 mb-4 font-semibold">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-black mb-2">My Bookings</h1>
          <p className="text-gray-600">View and manage your event tickets</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 border-2 border-red-500 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {bookings.length === 0 ? (
          <Card className="border-2 border-gray-200 text-center py-16 bg-gray-50">
            <CardContent>
              <Ticket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg font-medium">No bookings yet</p>
              <p className="text-gray-500 text-sm mt-2">Start booking tickets to see them here!</p>
              <Link href="/" className="mt-6 inline-block">
                <Button className="bg-black text-white hover:bg-gray-800">
                  Browse Events
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card
                key={booking.id}
                className="border-2 border-gray-200 hover:shadow-lg transition-shadow"
              >
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Event Info */}
                    <div>
                      <p className="text-xs text-gray-600 font-semibold uppercase mb-1">Event</p>
                      <p className="font-bold text-black text-lg">{booking.eventTitle}</p>
                    </div>

                    {/* Date & Time */}
                    <div>
                      <p className="text-xs text-gray-600 font-semibold uppercase mb-2">When</p>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-black" />
                          <span className="text-gray-700">{new Date(booking.eventDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-black" />
                          <span className="text-gray-700">{booking.eventTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Seats and Price */}
                    <div>
                      <p className="text-xs text-gray-600 font-semibold uppercase mb-2">Seats</p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {booking.seats.map((seat) => (
                          <Badge key={seat} className="bg-black text-white text-xs">
                            {seat}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-sm font-bold text-black">₹{booking.totalPrice.toLocaleString()}</p>
                    </div>

                    {/* Status and Actions */}
                    <div className="flex flex-col items-end justify-between">
                      <Badge className={`border-2 ${getStatusColor(booking.status)}`}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Badge>
                      <div className="flex gap-2 mt-4">
                        <Link href={`/booking-confirmation/${booking.id}`}>
                          <Button variant="outline" size="sm" className="border-2 border-black text-black hover:bg-gray-100">
                            Details
                          </Button>
                        </Link>
                        {booking.status === 'confirmed' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancelBooking(booking.id)}
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Booking Reference */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-600">
                      Booking Reference: <span className="font-mono font-bold text-black">{booking.bookingReference}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
