import { motion } from 'framer-motion';
import { History, Plane, Ticket, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { BookingCard } from '@/components/BookingCard';
import { WalletDisplay } from '@/components/WalletDisplay';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/hooks/useAuth';

const HistoryPage = () => {
  const { loading: authLoading } = useAuth();
  const { data: bookings = [], isLoading } = useBookings();

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="pt-28 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <History className="w-5 h-5 text-primary" />
                </div>
                <h1 className="text-3xl md:text-4xl font-display font-bold">
                  My <span className="text-gradient">Bookings</span>
                </h1>
              </div>
              <p className="text-muted-foreground">
                View and manage your flight reservations
              </p>
            </div>

            <div className="lg:hidden">
              <WalletDisplay />
            </div>
          </motion.div>

          {authLoading || isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : bookings.length > 0 ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-2 mb-6"
              >
                <Ticket className="w-5 h-5 text-primary" />
                <span className="text-sm text-muted-foreground">
                  {bookings.length} booking{bookings.length !== 1 ? 's' : ''} • Click card to flip
                </span>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookings.map((booking, index) => (
                  <BookingCard key={booking.id} booking={booking} index={index} />
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card p-6 mt-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                      Total Spent
                    </p>
                    <p className="text-2xl font-display font-bold text-gradient">
                      ₹{bookings.reduce((sum, b) => sum + b.final_price, 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                      Surge Bookings
                    </p>
                    <p className="text-2xl font-display font-bold text-destructive">
                      {bookings.filter((b) => b.surge_applied).length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                      Cities Visited
                    </p>
                    <p className="text-2xl font-display font-bold text-accent">
                      {new Set(bookings.flatMap((b) => [b.flights?.departure_city, b.flights?.arrival_city])).size}
                    </p>
                  </div>
                </div>
              </motion.div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-12 text-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6"
              >
                <Plane className="w-10 h-10 text-muted-foreground" />
              </motion.div>
              <h3 className="text-xl font-display font-semibold mb-2">
                No Bookings Yet
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">
                You haven't made any flight bookings. Start exploring our premium flight options today!
              </p>
              <Link to="/search">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-glow"
                >
                  Book Your First Flight
                </motion.button>
              </Link>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;
