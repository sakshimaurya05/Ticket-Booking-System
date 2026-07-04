'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { AlertCircle, Loader2, Calendar, Clock, MapPin, Users } from 'lucide-react';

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
  seats: any[];
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/events');
      setEvents(response.data);
    } catch (err: any) {
      setError('Failed to load events. Make sure the backend is running on port 5001.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getAvailableSeats = (event: Event) => {
    return event.seats.filter((s: any) => s.status === 'available').length;
  };

  const getTotalSeats = (event: Event) => {
    return event.seats.length;
  };

  const getEventStatus = (event: Event) => {
    const available = getAvailableSeats(event);
    if (available === 0) return 'Sold Out';
    if (available <= 5) return 'Limited Seats';
    return 'Available';
  };

  const getStatusColor = (status: string) => {
    if (status === 'Sold Out') return 'destructive';
    if (status === 'Limited Seats') return 'secondary';
    return 'default';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-black" />
        <p className="text-gray-600 text-lg">Loading events...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Header Section */}
        <div className="mb-16">
          <h1 className="text-5xl font-bold text-black mb-4">Book Your Tickets</h1>
          <p className="text-gray-600 text-xl max-w-2xl">
            Discover and reserve seats for the most exciting movies and events. Real-time seat maps, instant confirmations, and secure bookings.
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-8 border-2 border-red-500 bg-red-50">
            <AlertCircle className="h-5 w-5" />
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}

        {events.length === 0 ? (
          <Card className="border-2 border-gray-200 text-center py-16 bg-gray-50">
            <CardContent>
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg font-medium">No events available at the moment</p>
              <p className="text-gray-500 text-sm mt-2">Check back soon for upcoming events!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
              <Card
                key={event.id}
                className="border-2 border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full"
              >
                {/* Event Image/Poster */}
                <div className="relative w-full h-56 bg-gray-200 overflow-hidden">
                  {event.poster ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}${event.poster}`}
                      alt={event.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : null}
                  <div className="absolute top-4 right-4">
                    <Badge
                      variant={getStatusColor(getEventStatus(event)) as any}
                      className="text-sm font-semibold px-3 py-1"
                    >
                      {getEventStatus(event)}
                    </Badge>
                  </div>
                </div>

                <CardHeader className="pb-3">
                  <CardTitle className="text-xl text-black line-clamp-2">{event.title}</CardTitle>
                  <CardDescription className="text-gray-600 font-medium">
                    {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col gap-4">
                  {/* Event Details */}
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3 text-gray-700">
                      <Calendar className="w-5 h-5 text-black flex-shrink-0" />
                      <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <Clock className="w-5 h-5 text-black flex-shrink-0" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <Users className="w-5 h-5 text-black flex-shrink-0" />
                      <span>{getAvailableSeats(event)} of {getTotalSeats(event)} seats available</span>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="bg-gray-100 rounded-lg p-4 space-y-2 border border-gray-200">
                    <div className="text-xs text-gray-600 font-semibold uppercase">Pricing</div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Premium</span>
                        <span className="font-bold text-black">₹{event.prices.Premium}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Standard</span>
                        <span className="font-bold text-black">₹{event.prices.Standard}</span>
                      </div>
                    </div>
                  </div>

                  {/* Book Button */}
                  <Link href={`/event/${event.id}`} className="block">
                    <Button 
                      className="w-full bg-black text-white hover:bg-gray-800 font-semibold py-2 rounded-lg transition-colors duration-200"
                      disabled={getAvailableSeats(event) === 0}
                    >
                      {getAvailableSeats(event) === 0 ? 'Sold Out' : 'Book Now'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
