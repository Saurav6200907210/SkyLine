import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plane, Calendar, Download, RotateCcw, ExternalLink } from 'lucide-react';
import { BookingWithFlight } from '@/hooks/useBookings';
import { downloadTicketPDF } from '@/utils/pdfGenerator';

interface BookingCardProps {
  booking: BookingWithFlight;
  index: number;
}

export const BookingCard = ({ booking, index }: BookingCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleDownload = () => {
    if (booking.ticket_url) {
      window.open(booking.ticket_url, '_blank');
    } else {
      downloadTicketPDF(booking);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="relative h-64 cursor-pointer"
      style={{ perspective: '1000px' }}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="relative w-full h-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 glass-card p-6 flex flex-col justify-between"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <Plane className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">{booking.flights.airline}</p>
                <p className="text-xs text-muted-foreground">{booking.flights.flight_id}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-display font-bold text-primary">{booking.pnr}</p>
              <p className="text-xs text-muted-foreground">PNR</p>
            </div>
          </div>

          {/* Route */}
          <div className="flex items-center justify-between">
            <div className="text-center">
              <p className="text-xl font-display font-bold">{booking.flights.departure_city}</p>
            </div>
            <div className="flex-1 px-4">
              <div className="border-t border-dashed border-muted-foreground/30 relative">
                <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-xl font-display font-bold">{booking.flights.arrival_city}</p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              {new Date(booking.booked_at).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </div>
            <div className="flex items-center gap-2">
              {booking.surge_applied && (
                <span className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive">
                  Surge
                </span>
              )}
              <span className="font-bold">₹{booking.final_price.toLocaleString('en-IN')}</span>
            </div>
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-primary"
            >
              <RotateCcw className="w-4 h-4" />
            </motion.div>
          </div>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 glass-card p-6 flex flex-col justify-between"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Passenger Details</p>
            <p className="text-xl font-display font-bold">{booking.passenger_name}</p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Route</p>
            <p className="font-semibold">{booking.flights.departure_city} → {booking.flights.arrival_city}</p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Booking ID</p>
            <p className="text-xs font-mono text-muted-foreground">{booking.id.slice(0, 20)}...</p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.stopPropagation();
              handleDownload();
            }}
            className="btn-accent flex items-center justify-center gap-2 py-3"
          >
            {booking.ticket_url ? (
              <>
                <ExternalLink className="w-4 h-4" />
                View Ticket
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download Ticket
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
