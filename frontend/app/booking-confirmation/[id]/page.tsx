'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import api from '@/lib/api';
import { Loader2, CheckCircle2, AlertCircle, Download, ArrowLeft } from 'lucide-react';

interface BookingDetails {
  id: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  seats: string[];
  customerName: string;
  customerEmail: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  qrCodeUrl?: string;
  bookingReference: string;
}

export default function BookingConfirmationPage() {
  const params = useParams();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/bookings/${bookingId}`);
      setBooking(response.data);
    } catch (err: any) {
      setError('Failed to load booking details');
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

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-4 py-8">
        <AlertCircle className="w-16 h-16 text-red-600" />
        <h1 className="text-2xl font-bold text-black">Booking Not Found</h1>
        <p className="text-gray-600 text-center max-w-md">{error || 'The booking you&apos;re looking for doesn&apos;t exist.'}</p>
        <Link href="/">
          <Button className="bg-black text-white hover:bg-gray-800 mt-4">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Back Button */}
        <Link href="/" className="flex items-center gap-2 text-black hover:text-gray-700 mb-6 font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Success Alert */}
        <div className="mb-8">
          <Alert className="border-2 border-green-500 bg-green-50">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <AlertDescription className="text-lg text-green-700 font-semibold">
              Booking Confirmed Successfully!
            </AlertDescription>
          </Alert>
        </div>

        {/* Booking Details Card */}
        <Card className="border-2 border-gray-200 mb-6">
          <CardHeader className="bg-gray-50 border-b-2 border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl text-black">Booking Reference</CardTitle>
                <CardDescription>Order ID</CardDescription>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </CardHeader>

          <CardContent className="space-y-8 pt-6">
            {/* Booking ID */}
            <div className="p-4 bg-gray-100 rounded-lg border-2 border-gray-200">
              <p className="text-sm text-gray-600 font-semibold mb-2">BOOKING REFERENCE</p>
              <p className="text-3xl font-bold text-black font-mono">{booking.bookingReference}</p>
            </div>

            {/* Event Details */}
            <div>
              <h3 className="font-bold text-black mb-4 text-lg">Event Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-700 font-semibold">Event</span>
                  <span className="text-black font-semibold">{booking.eventTitle}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-700 font-semibold">Date</span>
                  <span className="text-black">{new Date(booking.eventDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-700 font-semibold">Time</span>
                  <span className="text-black">{booking.eventTime}</span>
                </div>
              </div>
            </div>

            {/* Seat Details */}
            <div>
              <h3 className="font-bold text-black mb-4 text-lg">Your Seats</h3>
              <div className="flex flex-wrap gap-2">
                {booking.seats.map((seat) => (
                  <div
                    key={seat}
                    className="px-4 py-2 bg-black text-white rounded-lg font-bold text-sm"
                  >
                    {seat}
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Details */}
            <div>
              <h3 className="font-bold text-black mb-4 text-lg">Booking Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-700 font-semibold">Name</span>
                  <span className="text-black">{booking.customerName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-700 font-semibold">Email</span>
                  <span className="text-black break-all">{booking.customerEmail}</span>
                </div>
              </div>
            </div>

            {/* Total Amount */}
            <div className="p-4 bg-black text-white rounded-lg border-2 border-black">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total Amount</span>
                <span className="text-3xl font-bold">₹{booking.totalPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* QR Code Section */}
            {booking.qrCodeUrl && (
              <div className="p-4 bg-gray-50 rounded-lg border-2 border-gray-200 text-center">
                <p className="text-sm text-gray-600 font-semibold mb-4">Your Digital Ticket</p>
                <img
                  src={booking.qrCodeUrl}
                  alt="Booking QR Code"
                  className="w-48 h-48 mx-auto border-2 border-black rounded-lg"
                />
                <p className="text-xs text-gray-500 mt-3">Scan this QR code at the venue</p>
              </div>
            )}

            {/* Next Steps */}
            <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              <p className="font-semibold text-blue-900 mb-2">What&apos;s Next?</p>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>A confirmation email has been sent to {booking.customerEmail}</li>
                <li>Download or screenshot your QR code ticket</li>
                <li>Arrive at the venue 15 minutes early</li>
                <li>Present your QR code at the entrance</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button className="w-full bg-black text-white hover:bg-gray-800 h-11 font-semibold">
              Back to Home
            </Button>
          </Link>
          <Link href="/bookings">
            <Button className="w-full border-2 border-black text-black hover:bg-gray-100 h-11 font-semibold">
              View All Bookings
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
