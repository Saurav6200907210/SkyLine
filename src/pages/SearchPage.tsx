import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, SearchX } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SearchForm } from '@/components/SearchForm';
import { FlightCard } from '@/components/FlightCard';
import { BookingModal } from '@/components/BookingModal';
import { WalletDisplay } from '@/components/WalletDisplay';
import { useFlights, Flight } from '@/hooks/useFlights';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useState<{ from: string; to: string } | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [surgeActive, setSurgeActive] = useState(false);

  const { data: flights = [], isLoading } = useFlights(
    searchParams?.from,
    searchParams?.to
  );

  const handleSearch = (from: string, to: string, _date: string) => {
    setSearchParams({ from, to });
  };

  const handleBook = (flight: Flight, surge: boolean) => {
    setSelectedFlight(flight);
    setSurgeActive(surge);
  };

  const handleCloseModal = () => {
    setSelectedFlight(null);
    setSurgeActive(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="pt-28 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
              Find Your <span className="text-gradient">Perfect Flight</span>
            </h1>
            <p className="text-muted-foreground">
              Search from our premium selection of flights
            </p>
          </motion.div>

          <div className="lg:hidden mb-6">
            <WalletDisplay />
          </div>

          <div className="mb-8">
            <SearchForm onSearch={handleSearch} />
          </div>

          <AnimatePresence mode="wait">
            {searchParams && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {isLoading ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass-card p-12 text-center"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-6"
                    >
                      <Plane className="w-10 h-10 text-primary" />
                    </motion.div>
                    <h3 className="text-xl font-display font-semibold mb-2">
                      Searching Flights...
                    </h3>
                    <p className="text-muted-foreground">
                      Finding the best options for you
                    </p>
                  </motion.div>
                ) : flights.length > 0 ? (
                  <>
                    <div className="flex items-center gap-2 mb-6">
                      <Plane className="w-5 h-5 text-primary" />
                      <h2 className="text-xl font-display font-semibold">
                        Available Flights
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {flights.map((flight, index) => (
                        <FlightCard
                          key={flight.id}
                          flight={flight}
                          index={index}
                          onBook={handleBook}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card p-12 text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6">
                      <SearchX className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-display font-semibold mb-2">
                      No Flights Available for This Route
                    </h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Sorry, we don't have any flights from {searchParams.from} to {searchParams.to}. 
                      Please try a different route.
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!searchParams && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-12 text-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-6"
              >
                <Plane className="w-10 h-10 text-primary" />
              </motion.div>
              <h3 className="text-xl font-display font-semibold mb-2">
                Start Your Search
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Select your departure and arrival cities above to discover available flights.
              </p>
            </motion.div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {selectedFlight && (
          <BookingModal
            flight={selectedFlight}
            surgeActive={surgeActive}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchPage;
