'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { AlertCircle, Loader2, Calendar, Clock, Users, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Seat {
  seatNo: string;
  category: string;
  status: 'available' | 'held' | 'booked';
  holdBy: string | null;
  holdExpiry: string | null;
  bookingId: string | null;
}

interface Event {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  venueId: string;
  organiserId: string;
  poster: string;
  prices: {
    Premium: number;
    Standard: number;
  };
  seats: Seat[];
}

export default function EventDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetchEvent();
  }, [eventId, isAuthenticated]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/events/${eventId}`);
      setEvent(response.data);
    } catch (err: any) {
      setError('Failed to load event details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seatNo: string) => {
    const seat = event?.seats.find((s) => s.seatNo === seatNo);
    if (seat?.status !== 'available') return;

    setSelectedSeats((prev) =>
      prev.includes(seatNo) ? prev.filter((s) => s !== seatNo) : [...prev, seatNo]
    );
  };

  const calculateTotal = () => {
    if (!event) return 0;
    return selectedSeats.reduce((total, seatNo) => {
      const seat = event.seats.find((s) => s.seatNo === seatNo);
      return total + (seat ? event.prices[seat.category as keyof typeof event.prices] : 0);
    }, 0);
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedSeats.length === 0) {
      setError('Please select at least one seat');
      return;
    }

    setBookingLoading(true);

    try {
      const response = await api.post(`/events/${eventId}/book`, {
        seatNumbers: selectedSeats,
        customerName: customerName || user?.name,
        customerEmail: customerEmail || user?.email,
      });

      router.push(`/booking-confirmation/${response.data.bookingId}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const getSeatColor = (seat: Seat) => {
    if (seat.status === 'available') return 'bg-white border-black hover:bg-gray-200 cursor-pointer';
    if (seat.status === 'held') return 'bg-yellow-200 border-yellow-400';
    if (seat.status === 'booked') return 'bg-gray-400 border-gray-500';
    return 'bg-white border-gray-300';
  };

  const isSeatSelected = (seatNo: string) => selectedSeats.includes(seatNo);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-black" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-4">
        <AlertCircle className="w-16 h-16 text-red-600" />
        <h1 className="text-2xl font-bold text-black">Event Not Found</h1>
        <p className="text-gray-600 text-center max-w-md">The event you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/">
          <Button className="bg-black text-white hover:bg-gray-800 mt-4">Back to Events</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Back Button */}
        <Link href="/" className="flex items-center gap-2 text-black hover:text-gray-700 mb-6 font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Event Info */}
          <div className="lg:col-span-2">
            <Card className="border-2 border-gray-200 mb-8">
              <CardHeader>
                <CardTitle className="text-3xl text-black">{event.title}</CardTitle>
                <CardDescription className="text-lg">{event.type.toUpperCase()}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-black" />
                    <span className="text-gray-700">{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-black" />
                    <span className="text-gray-700">{event.time}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Seat Selection */}
            <Card className="border-2 border-gray-200">
              <CardHeader>
                <CardTitle className="text-black">Select Your Seats</CardTitle>
                <CardDescription>Click on available seats to book them</CardDescription>
              </CardHeader>
              <CardContent>
                {error && (
                  <Alert variant="destructive" className="mb-6 border-2 border-red-500">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Seat Legend */}
                <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 border-2 border-black bg-white"></div>
                    <span className="text-sm text-gray-700">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 border-2 border-blue-400 bg-blue-100"></div>
                    <span className="text-sm text-gray-700">Selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 border-2 border-gray-400 bg-gray-400"></div>
                    <span className="text-sm text-gray-700">Booked</span>
                  </div>
                </div>

                {/* Seats Grid */}
                <div className="space-y-4">
                  {/* Group seats by rows */}
                  {Array.from({ length: Math.ceil(event.seats.length / 8) }, (_, i) => {
                    const start = i * 8;
                    const end = start + 8;
                    const rowSeats = event.seats.slice(start, end);
                    const rowLabel = String.fromCharCode(65 + i);

                    return (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-8 text-center font-bold text-gray-700">{rowLabel}</div>
                        <div className="flex gap-2 flex-wrap">
                          {rowSeats.map((seat) => (
                            <button
                              key={seat.seatNo}
                              onClick={() => toggleSeat(seat.seatNo)}
                              disabled={seat.status !== 'available'}
                              className={`w-8 h-8 border-2 rounded text-xs font-semibold transition-all ${
                                isSeatSelected(seat.seatNo)
                                  ? 'bg-blue-200 border-blue-400 text-black'
                                  : getSeatColor(seat)
                              } ${
                                seat.status !== 'available' ? 'cursor-not-allowed opacity-60' : ''
                              }`}
                              title={`${seat.seatNo} - ${seat.category} (${seat.status})`}
                            >
                              {seat.seatNo.slice(-1)}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Seats Summary */}
                {selectedSeats.length > 0 && (
                  <div className="mt-8 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <p className="font-semibold text-black mb-2">Selected Seats ({selectedSeats.length}):</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSeats.map((seatNo) => (
                        <Badge key={seatNo} className="bg-blue-600 text-white">
                          {seatNo}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div>
            <Card className="border-2 border-gray-200 sticky top-4">
              <CardHeader>
                <CardTitle className="text-black">Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Price Breakdown */}
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="font-semibold text-black mb-3">Pricing Details</p>
                  {selectedSeats.length > 0 && (
                    <div className="space-y-2 text-sm">
                      {['Premium', 'Standard'].map((category) => {
                        const seatsInCategory = selectedSeats.filter(
                          (seatNo) => event.seats.find((s) => s.seatNo === seatNo)?.category === category
                        ).length;
                        if (seatsInCategory === 0) return null;

                        return (
                          <div key={category} className="flex justify-between">
                            <span className="text-gray-700">{category} x {seatsInCategory}</span>
                            <span className="font-semibold text-black">
                              ₹{event.prices[category as keyof typeof event.prices] * seatsInCategory}
                            </span>
                          </div>
                        );
                      })}
                      <div className="border-t border-gray-300 pt-2 mt-2 flex justify-between font-bold text-black">
                        <span>Total</span>
                        <span>₹{calculateTotal()}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Booking Form */}
                <form onSubmit={handleBooking} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-black font-semibold">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={customerName || user?.name || ''}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="border-2 border-gray-200 focus:border-black"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-black font-semibold">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={customerEmail || user?.email || ''}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="border-2 border-gray-200 focus:border-black"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={selectedSeats.length === 0 || bookingLoading}
                    className="w-full bg-black text-white hover:bg-gray-800 h-12 font-bold rounded-lg transition-colors duration-200"
                  >
                    {bookingLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Book Seats - ₹${calculateTotal()}`
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
