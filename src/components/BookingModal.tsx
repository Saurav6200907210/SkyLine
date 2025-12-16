import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Plane, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Flight } from '@/hooks/useFlights';
import { useWallet } from '@/hooks/useWallet';
import { useCreateBooking, BookingWithFlight } from '@/hooks/useBookings';
import { useAuth } from '@/hooks/useAuth';
import { downloadTicketPDF, uploadTicketToStorage } from '@/utils/pdfGenerator';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface BookingModalProps {
  flight: Flight;
  surgeActive: boolean;
  onClose: () => void;
}

export const BookingModal = ({ flight, surgeActive, onClose }: BookingModalProps) => {
  const { user, loading: authLoading } = useAuth();
  const { balance, isLoading: walletLoading, deductFromWallet, refetch: refetchWallet } = useWallet();
  const createBooking = useCreateBooking();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<BookingWithFlight | null>(null);

  // Use display fields for virtual flight variations
  const displayPrice = flight.display_price || flight.base_price;
  const displayAirline = flight.display_airline || flight.airline;
  const displayFlightId = flight.display_flight_id || flight.flight_id;

  const finalPrice = surgeActive
    ? Math.round(displayPrice * 1.1)
    : displayPrice;

  const insufficientBalance = balance < finalPrice;

  const generatePNR = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let pnr = '';
    for (let i = 0; i < 6; i++) {
      pnr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pnr;
  };

  const handleBooking = async () => {
    if (authLoading || walletLoading) {
      toast.error('Please wait while we set up your wallet');
      return;
    }

    if (!name.trim() || !email.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (insufficientBalance) {
      toast.error('Insufficient wallet balance');
      return;
    }

    setIsProcessing(true);

    try {
      // Try to ensure an anonymous session, but do not block booking if it fails
      const { data: currentSession } = await supabase.auth.getSession();
      if (!currentSession?.session) {
        await supabase.auth.signInAnonymously().catch((err) => {
          console.warn('Anonymous sign-in failed, will fallback to local booking:', err?.message || err);
        });
      }

      // Deduct from wallet
      await deductFromWallet(finalPrice);

      const pnr = generatePNR();

      // Get the base flight ID (without the virtual suffix) for database reference
      const baseFlightId = flight.id.includes('-') 
        ? flight.id.split('-')[0] 
        : flight.id;

      // Create booking (Supabase)
      const booking = await createBooking.mutateAsync({
        flight_id: baseFlightId,
        passenger_name: name,
        final_price: finalPrice,
        pnr,
        surge_applied: surgeActive,
        flight_meta: {
          flight_id: displayFlightId,
          airline: displayAirline,
          departure_city: flight.departure_city,
          arrival_city: flight.arrival_city,
          base_price: flight.base_price,
        },
      });

      // Upload ticket to storage (best-effort)
      const ticketUrl = await uploadTicketToStorage(
        supabase,
        user?.id || booking.user_id || 'guest',
        pnr,
        booking
      );

      if (ticketUrl) {
        await supabase
          .from('bookings')
          .update({ ticket_url: ticketUrl })
          .eq('id', booking.id);
        
        booking.ticket_url = ticketUrl;
      }

      setCompletedBooking(booking);
      setBookingComplete(true);
      refetchWallet();
      toast.success('Booking confirmed! Your ticket is ready.');
    } catch (error: any) {
      console.error('Booking error:', error);
      toast.error(error.message || 'Transaction failed. Please try again.');
      refetchWallet();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadTicket = () => {
    if (completedBooking) {
      downloadTicketPDF(completedBooking);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-card w-full max-w-lg overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 px-6 py-4 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Plane className="w-5 h-5 text-background" />
              </div>
              <div>
                <h3 className="font-display font-semibold">{bookingComplete ? 'Booking Confirmed!' : 'Complete Booking'}</h3>
                <p className="text-xs text-muted-foreground">{displayFlightId} • {displayAirline}</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-muted/50"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          <div className="p-6">
            {bookingComplete && completedBooking ? (
              /* Success State */
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center"
                >
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </motion.div>

                <h4 className="text-xl font-display font-bold mb-2">Thank You, {completedBooking.passenger_name}!</h4>
                <p className="text-muted-foreground mb-6">Your flight has been booked successfully.</p>

                <div className="glass-card p-4 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">PNR</p>
                      <p className="text-2xl font-display font-bold text-primary">{completedBooking.pnr}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Amount Paid</p>
                      <p className="text-xl font-bold">₹{completedBooking.final_price.toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold">{completedBooking.flights.departure_city}</p>
                    </div>
                    <Plane className="w-4 h-4 text-primary" />
                    <div className="text-right">
                      <p className="font-semibold">{completedBooking.flights.arrival_city}</p>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownloadTicket}
                  className="btn-accent w-full"
                >
                  Download Boarding Pass
                </motion.button>
              </motion.div>
            ) : (
              /* Booking Form */
              <>
                {/* Flight Summary */}
                <div className="glass-card p-4 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-center">
                      <p className="text-xl font-display font-bold">{flight.departure_city}</p>
                    </div>
                    <div className="flex-1 px-4 flex flex-col items-center">
                      <div className="w-full border-t border-dashed border-muted-foreground/30 relative">
                        <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-display font-bold">{flight.arrival_city}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Total:</span>
                      <span className={`text-xl font-display font-bold ${surgeActive ? 'text-destructive' : 'text-primary'}`}>
                        ₹{finalPrice.toLocaleString('en-IN')}
                      </span>
                      {surgeActive && (
                        <span className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive font-medium">
                          +10% Surge
                        </span>
                      )}
                    </div>
                    <div className="text-right text-sm">
                      <span className="text-muted-foreground">Balance: </span>
                      <span className={insufficientBalance ? 'text-destructive' : 'text-foreground'}>
                        ₹{balance.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Insufficient Balance Warning */}
                {insufficientBalance && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-3 p-4 mb-6 rounded-lg bg-destructive/10 border border-destructive/30"
                  >
                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-destructive">Insufficient Balance</p>
                      <p className="text-xs text-destructive/80">You need ₹{(finalPrice - balance).toLocaleString('en-IN')} more to complete this booking.</p>
                    </div>
                  </motion.div>
                )}

                {/* Passenger Details */}
                <div className="space-y-4 mb-6">
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <User className="w-3 h-3" />
                      Passenger Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter full name"
                      className="glass-input"
                      disabled={isProcessing}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email"
                      className="glass-input"
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onClose}
                    className="flex-1 px-6 py-4 rounded-xl border border-white/10 font-semibold hover:bg-muted/50 transition-colors"
                    disabled={isProcessing}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: insufficientBalance ? 1 : 1.02 }}
                    whileTap={{ scale: insufficientBalance ? 1 : 0.98 }}
                    onClick={handleBooking}
                    disabled={isProcessing || insufficientBalance || authLoading || walletLoading}
                    className={`flex-1 font-semibold flex items-center justify-center gap-2 ${
                      insufficientBalance
                        ? 'bg-muted text-muted-foreground cursor-not-allowed rounded-xl px-6 py-4'
                        : 'btn-glow'
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Confirm Booking'
                    )}
                  </motion.button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
