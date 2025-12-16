import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Clock, AlertTriangle, Zap, Timer } from 'lucide-react';
import { Flight } from '@/hooks/useFlights';
import { useSurgePricing } from '@/hooks/useSurgePricing';
import { useAuth } from '@/hooks/useAuth';

interface FlightCardProps {
  flight: Flight;
  index: number;
  onBook: (flight: Flight, surgeActive: boolean) => void;
}

export const FlightCard = ({ flight, index, onBook }: FlightCardProps) => {
  const { user } = useAuth();
  const { surgeData, trackAttempt, getSurgeStatus } = useSurgePricing(flight.id);
  const [localSurgeStatus, setLocalSurgeStatus] = useState(getSurgeStatus());
  const [countdown, setCountdown] = useState<number | null>(null);

  // Use display fields for virtual flight variations, fallback to base fields
  const displayAirline = flight.display_airline || flight.airline;
  const displayFlightId = flight.display_flight_id || flight.flight_id;
  const displayBasePrice = flight.display_price || flight.base_price;

  const surgeActive = localSurgeStatus.surgeActive;
  const currentPrice = surgeActive
    ? Math.round(displayBasePrice * 1.1)
    : displayBasePrice;

  useEffect(() => {
    const status = getSurgeStatus();
    setLocalSurgeStatus(status);
    setCountdown(status.countdown);
  }, [surgeData]);

  useEffect(() => {
    if (countdown && countdown > 0) {
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev && prev > 1) return prev - 1;
          setLocalSurgeStatus({ surgeActive: false, attempts: 0, countdown: null });
          return null;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [countdown]);

  const handleBookClick = async () => {
    try {
      const result = await trackAttempt();
      const attempts = (result as any)?.data?.attempt_count ?? localSurgeStatus.attempts + 1;
      setLocalSurgeStatus({
        surgeActive: result.surgeActive,
        attempts,
        countdown: result.surgeActive ? 600 : null,
      });
      onBook(flight, result.surgeActive);
    } catch (err) {
      console.error('Error tracking attempt:', err);
      onBook(flight, false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className={`glass-card card-3d overflow-hidden ${
        surgeActive ? 'surge-pulse border-destructive/50' : ''
      }`}
    >
      {/* Surge Warning Banner */}
      <AnimatePresence>
        {surgeActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-gradient-to-r from-destructive/20 to-destructive/10 px-4 py-2 flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-destructive text-sm font-medium">
              <AlertTriangle className="w-4 h-4" />
              <span>Surge Pricing Active (+10%)</span>
            </div>
            {countdown && (
              <div className="flex items-center gap-1 text-destructive text-sm">
                <Timer className="w-4 h-4" />
                <span>Resets in {formatCountdown(countdown)}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-6">
        {/* Airline Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
              <Plane className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">{displayAirline}</p>
              <p className="text-xs text-muted-foreground">{displayFlightId}</p>
            </div>
          </div>
          <div className="text-right">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentPrice}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className={`text-2xl font-display font-bold ${
                  surgeActive ? 'text-destructive' : 'text-primary'
                }`}
              >
                ₹{currentPrice.toLocaleString('en-IN')}
              </motion.p>
            </AnimatePresence>
            {surgeActive && (
              <p className="text-xs text-muted-foreground line-through">
                ₹{displayBasePrice.toLocaleString('en-IN')}
              </p>
            )}
          </div>
        </div>

        {/* Route with Timings */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-center">
            <p className="text-2xl font-display font-bold">{flight.departure_city}</p>
            <p className="text-lg font-semibold text-primary">{flight.display_departure_time || '06:00'}</p>
          </div>

          <div className="flex-1 px-4 relative">
            <div className="border-t border-dashed border-muted-foreground/30" />
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary"
            >
              <Plane className="w-4 h-4" />
            </motion.div>
            <p className="text-xs text-muted-foreground text-center mt-2">{flight.display_duration || '2h 0m'}</p>
          </div>

          <div className="text-center">
            <p className="text-2xl font-display font-bold">{flight.arrival_city}</p>
            <p className="text-lg font-semibold text-primary">{flight.display_arrival_time || '08:00'}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Direct Flight • {flight.display_duration || '2h 0m'}</span>
          </div>

          {user && localSurgeStatus.attempts > 0 && !surgeActive && (
            <div className="flex items-center gap-1 text-xs text-accent">
              <Zap className="w-3 h-3" />
              <span>{3 - localSurgeStatus.attempts} attempts before surge</span>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBookClick}
            className={`px-6 py-2 rounded-lg font-semibold text-sm ${
              surgeActive
                ? 'bg-destructive text-destructive-foreground'
                : 'bg-gradient-to-r from-primary to-secondary text-background'
            }`}
          >
            Book Now
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
