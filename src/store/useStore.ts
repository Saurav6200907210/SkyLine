import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Flight {
  id: string;
  airline: string;
  departureCity: string;
  arrivalCity: string;
  basePrice: number;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  aircraft: string;
}

export interface Booking {
  id: string;
  pnr: string;
  flight: Flight;
  passengerName: string;
  passengerEmail: string;
  finalPrice: number;
  bookingDate: string;
  surgeApplied: boolean;
}

export interface SurgePricing {
  flightId: string;
  attempts: number;
  firstAttemptTime: number;
  surgeActive: boolean;
  surgeExpiry: number | null;
}

interface AppState {
  walletBalance: number;
  bookings: Booking[];
  surgePricing: SurgePricing[];
  
  // Actions
  deductFromWallet: (amount: number) => boolean;
  addBooking: (booking: Booking) => void;
  trackFlightAttempt: (flightId: string) => SurgePricing;
  getSurgeStatus: (flightId: string) => SurgePricing | null;
  cleanExpiredSurges: () => void;
}

const INITIAL_WALLET = 50000;
const SURGE_WINDOW = 5 * 60 * 1000; // 5 minutes
const SURGE_RESET = 10 * 60 * 1000; // 10 minutes
const SURGE_THRESHOLD = 3;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      walletBalance: INITIAL_WALLET,
      bookings: [],
      surgePricing: [],

      deductFromWallet: (amount: number) => {
        const { walletBalance } = get();
        if (walletBalance >= amount) {
          set({ walletBalance: walletBalance - amount });
          return true;
        }
        return false;
      },

      addBooking: (booking: Booking) => {
        set((state) => ({
          bookings: [booking, ...state.bookings],
        }));
      },

      trackFlightAttempt: (flightId: string) => {
        const now = Date.now();
        const { surgePricing, cleanExpiredSurges } = get();
        
        // Clean expired surges first
        cleanExpiredSurges();
        
        const existing = surgePricing.find((s) => s.flightId === flightId);
        
        if (existing) {
          // Check if within surge window
          const withinWindow = now - existing.firstAttemptTime < SURGE_WINDOW;
          
          if (withinWindow) {
            const newAttempts = existing.attempts + 1;
            const shouldActivateSurge = newAttempts >= SURGE_THRESHOLD;
            
            const updated: SurgePricing = {
              ...existing,
              attempts: newAttempts,
              surgeActive: shouldActivateSurge,
              surgeExpiry: shouldActivateSurge ? now + SURGE_RESET : null,
            };
            
            set((state) => ({
              surgePricing: state.surgePricing.map((s) =>
                s.flightId === flightId ? updated : s
              ),
            }));
            
            return updated;
          } else {
            // Reset if outside window
            const reset: SurgePricing = {
              flightId,
              attempts: 1,
              firstAttemptTime: now,
              surgeActive: false,
              surgeExpiry: null,
            };
            
            set((state) => ({
              surgePricing: state.surgePricing.map((s) =>
                s.flightId === flightId ? reset : s
              ),
            }));
            
            return reset;
          }
        } else {
          // First attempt
          const newSurge: SurgePricing = {
            flightId,
            attempts: 1,
            firstAttemptTime: now,
            surgeActive: false,
            surgeExpiry: null,
          };
          
          set((state) => ({
            surgePricing: [...state.surgePricing, newSurge],
          }));
          
          return newSurge;
        }
      },

      getSurgeStatus: (flightId: string) => {
        const { surgePricing, cleanExpiredSurges } = get();
        cleanExpiredSurges();
        return surgePricing.find((s) => s.flightId === flightId) || null;
      },

      cleanExpiredSurges: () => {
        const now = Date.now();
        set((state) => ({
          surgePricing: state.surgePricing.filter(
            (s) => !s.surgeExpiry || s.surgeExpiry > now
          ),
        }));
      },
    }),
    {
      name: 'skyline-storage',
    }
  )
);
