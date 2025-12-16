import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface BookingWithFlight {
  id: string;
  user_id: string;
  flight_id: string;
  passenger_name: string;
  final_price: number;
  pnr: string;
  booked_at: string;
  ticket_url: string | null;
  surge_applied: boolean;
  flights: {
    id: string;
    flight_id: string;
    airline: string;
    departure_city: string;
    arrival_city: string;
    base_price: number;
  };
}

const LOCAL_BOOKINGS_KEY = 'skyline-local-bookings';

const readLocalBookings = (): BookingWithFlight[] => {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKINGS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as BookingWithFlight[];
  } catch {
    return [];
  }
};

const writeLocalBooking = (booking: BookingWithFlight) => {
  const existing = readLocalBookings();
  const updated = [booking, ...existing];
  localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(updated));
  return booking;
};

export const useBookings = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['bookings', user?.id ?? 'guest'],
    queryFn: async () => {
      const localBookings = readLocalBookings();

      const { data: userResult } = await supabase.auth.getUser();
      let activeUser = user ?? userResult.user;
      if (!activeUser) {
        const { data: signInData } = await supabase.auth.signInAnonymously();
        activeUser = signInData?.user ?? null;
      }

      // If Supabase auth still unavailable, return local-only bookings
      if (!activeUser) {
        return localBookings;
      }

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          flights (
            id,
            flight_id,
            airline,
            departure_city,
            arrival_city,
            base_price
          )
        `)
        .eq('user_id', activeUser.id)
        .order('booked_at', { ascending: false });

      if (error) {
        console.warn('Falling back to local bookings due to Supabase error', error.message);
        return localBookings;
      }

      const remote = (data as BookingWithFlight[]) ?? [];
      // Merge local + remote, newest first
      return [...remote, ...localBookings].sort(
        (a, b) => new Date(b.booked_at).getTime() - new Date(a.booked_at).getTime()
      );
    },
  });
};

export const useCreateBooking = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (booking: {
      flight_id: string;
      passenger_name: string;
      final_price: number;
      pnr: string;
      ticket_url?: string;
      surge_applied: boolean;
      flight_meta?: {
        flight_id: string;
        airline: string;
        departure_city: string;
        arrival_city: string;
        base_price: number;
      };
    }) => {
      // Ensure an anonymous user exists so we can link bookings and wallet
      let activeUser = user ?? (await supabase.auth.getUser()).data.user;
      if (!activeUser) {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (!error && data?.user) {
          activeUser = data.user;
        }
      }

      try {
        if (!activeUser) {
          throw new Error('No Supabase session');
        }

        const { data, error } = await supabase
          .from('bookings')
          .insert({
            ...booking,
            user_id: activeUser.id,
          })
          .select(`
            *,
            flights (
              id,
              flight_id,
              airline,
              departure_city,
              arrival_city,
              base_price
            )
          `)
          .single();

        if (error) throw error;
        return data as BookingWithFlight;
      } catch (error: any) {
        // Fallback: store locally so the UI still shows the booking and wallet stays consistent
        const meta = booking.flight_meta;
        if (!meta) throw error; // we need meta to build local booking

        const localBooking: BookingWithFlight = {
          id: `local-${Date.now()}`,
          user_id: activeUser?.id ?? 'guest',
          flight_id: booking.flight_id,
          passenger_name: booking.passenger_name,
          final_price: booking.final_price,
          pnr: booking.pnr,
          surge_applied: booking.surge_applied,
          ticket_url: null,
          booked_at: new Date().toISOString(),
          flights: {
            id: meta.flight_id,
            flight_id: meta.flight_id,
            airline: meta.airline,
            departure_city: meta.departure_city,
            arrival_city: meta.arrival_city,
            base_price: meta.base_price,
          },
        };

        writeLocalBooking(localBooking);
        console.warn('Stored booking locally due to Supabase error:', error?.message || error);
        return localBooking;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings', user?.id ?? 'guest'] });
    },
  });
};
