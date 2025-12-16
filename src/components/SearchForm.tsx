import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, ArrowRight, Plane, Loader2 } from 'lucide-react';
import { useCities } from '@/hooks/useFlights';

interface SearchFormProps {
  onSearch: (from: string, to: string, date: string) => void;
}

export const SearchForm = ({ onSearch }: SearchFormProps) => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const { data: cities = [], isLoading: citiesLoading } = useCities();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(from, to, date);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      onSubmit={handleSubmit}
      className="glass-card p-6 md:p-8"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Plane className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-display font-semibold">Search Flights</h2>
          <p className="text-sm text-muted-foreground">Find your next adventure</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* From City */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            Departure City
          </label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="glass-input cursor-pointer"
            required
            disabled={citiesLoading}
          >
            <option value="" className="bg-card">{citiesLoading ? 'Loading...' : 'Select city'}</option>
            {cities.map((city) => (
              <option key={city} value={city} className="bg-card">
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Arrow indicator */}
        <div className="hidden md:flex items-end justify-center pb-3">
          <motion.div
            animate={{ x: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-primary"
          >
            <ArrowRight className="w-6 h-6" />
          </motion.div>
        </div>

        {/* To City */}
        <div className="space-y-2 md:col-start-3">
          <label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            Arrival City
          </label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="glass-input cursor-pointer"
            required
            disabled={citiesLoading}
          >
            <option value="" className="bg-card">{citiesLoading ? 'Loading...' : 'Select city'}</option>
            {cities.filter((city) => city !== from).map((city) => (
              <option key={city} value={city} className="bg-card">
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Date */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Calendar className="w-3 h-3" />
            Travel Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="glass-input"
            required
          />
        </div>

        {/* Search Button */}
        <div className="flex items-end">
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-glow w-full flex items-center justify-center gap-2"
          >
            <Search className="w-5 h-5" />
            Search Flights
          </motion.button>
        </div>
      </div>
    </motion.form>
  );
};
