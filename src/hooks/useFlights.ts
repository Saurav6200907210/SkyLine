import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { INDIAN_CITIES, INDIAN_AIRLINES } from '@/data/indianCities';

export interface Flight {
  id: string;
  flight_id: string;
  airline: string;
  departure_city: string;
  arrival_city: string;
  base_price: number;
  created_at: string;
  // Virtual fields for display
  display_price?: number;
  display_airline?: string;
  display_flight_id?: string;
  display_departure_time?: string;
  display_arrival_time?: string;
  display_duration?: string;
}

// Generate unique price variation within realistic range
const generateUniquePrice = (basePrice: number, index: number): number => {
  const variations = [-300, -200, -150, -100, -50, 0, 100, 200, 350, 500];
  const variation = variations[index % variations.length];
  const price = basePrice + variation;
  return Math.max(2000, Math.min(3500, price));
};

// Generate flight ID for virtual flights
const generateFlightId = (airline: string, index: number): string => {
  const prefixes: Record<string, string> = {
    'IndiGo': '6E',
    'Air India': 'AI',
    'Vistara': 'UK',
    'Akasa Air': 'QP',
    'SpiceJet': 'SG',
    'AirAsia India': 'I5',
    'Alliance Air': '9I',
    'Star Air': 'S5',
    'FlyBig': 'S9',
    'Air India Express': 'IX',
  };
  const prefix = prefixes[airline] || 'XX';
  return `${prefix}${1000 + index}`;
};

// Generate realistic flight timings
const generateFlightTiming = (index: number): { departure: string; arrival: string; duration: string } => {
  // Base departure hours spread across the day (6 AM to 9 PM)
  const departureHours = [6, 7, 8, 10, 11, 13, 15, 17, 19, 21];
  const departureMinutes = [0, 15, 30, 45, 5, 20, 35, 50, 10, 25];
  
  const depHour = departureHours[index % departureHours.length];
  const depMin = departureMinutes[index % departureMinutes.length];
  
  // Flight duration between 1h 30m and 3h 15m
  const durationMinutes = 90 + (index * 15) % 105; // 90 to 195 minutes
  const durationHours = Math.floor(durationMinutes / 60);
  const durationMins = durationMinutes % 60;
  
  const arrivalTotalMinutes = depHour * 60 + depMin + durationMinutes;
  const arrHour = Math.floor(arrivalTotalMinutes / 60) % 24;
  const arrMin = arrivalTotalMinutes % 60;
  
  const formatTime = (h: number, m: number) => 
    `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  
  return {
    departure: formatTime(depHour, depMin),
    arrival: formatTime(arrHour, arrMin),
    duration: `${durationHours}h ${durationMins}m`,
  };
};

// Default base price for routes not in database
const DEFAULT_BASE_PRICE = 2500;

export const useFlights = (departureCity?: string, arrivalCity?: string) => {
  return useQuery({
    queryKey: ['flights', departureCity, arrivalCity],
    queryFn: async (): Promise<Flight[]> => {
      if (!departureCity || !arrivalCity) {
        return [];
      }

      // Try to fetch matching flights from database
      const { data: matchingFlights, error } = await supabase
        .from('flights')
        .select('*')
        .eq('departure_city', departureCity)
        .eq('arrival_city', arrivalCity);

      if (error) throw error;

      // Get base price from database or use default
      const basePrice = matchingFlights && matchingFlights.length > 0
        ? matchingFlights[0].base_price
        : DEFAULT_BASE_PRICE;

      // Create a template flight for routes not in database
      const templateFlight = matchingFlights && matchingFlights.length > 0
        ? matchingFlights[0]
        : {
            id: `virtual-${departureCity}-${arrivalCity}`,
            flight_id: 'TEMPLATE',
            airline: 'Template',
            departure_city: departureCity,
            arrival_city: arrivalCity,
            base_price: basePrice,
            created_at: new Date().toISOString(),
          };

      // ALWAYS generate exactly 10 flights with different airlines, prices, and timings
      const generatedFlights: Flight[] = [];
      
      for (let i = 0; i < 10; i++) {
        const airline = INDIAN_AIRLINES[i % INDIAN_AIRLINES.length];
        const uniquePrice = generateUniquePrice(basePrice, i);
        const timing = generateFlightTiming(i);
        
        generatedFlights.push({
          ...templateFlight,
          id: `${templateFlight.id}-${i}`,
          display_airline: airline,
          display_price: uniquePrice,
          display_flight_id: generateFlightId(airline, i),
          display_departure_time: timing.departure,
          display_arrival_time: timing.arrival,
          display_duration: timing.duration,
          departure_city: departureCity,
          arrival_city: arrivalCity,
        });
      }

      return generatedFlights;
    },
    enabled: !!(departureCity && arrivalCity),
  });
};

// Use shared Indian cities list - single source of truth
export const useCities = () => {
  return useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      return [...INDIAN_CITIES].sort();
    },
    staleTime: Infinity,
  });
};
