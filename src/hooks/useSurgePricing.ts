import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const SURGE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const SURGE_RESET_MS = 10 * 60 * 1000; // 10 minutes
const SURGE_THRESHOLD = 3;
const LOCAL_SURGE_KEY = 'skyline-local-surge';

interface SurgeTracking {
  id: string;
  user_id: string;
  flight_id: string;
  attempt_count: number;
  first_attempt_at: string;
  last_attempt_at: string;
}

type LocalSurgeRecord = {
  flight_id: string;
  attempt_count: number;
  first_attempt_at: number;
  last_attempt_at: number;
};

const readLocalSurge = (flightId: string): LocalSurgeRecord | null => {
  try {
    const raw = localStorage.getItem(LOCAL_SURGE_KEY);
    if (!raw) return null;
    const parsed: Record<string, LocalSurgeRecord> = JSON.parse(raw);
    return parsed[flightId] ?? null;
  } catch {
    return null;
  }
};

const writeLocalSurge = (flightId: string, record: LocalSurgeRecord) => {
  const raw = localStorage.getItem(LOCAL_SURGE_KEY);
  const parsed: Record<string, LocalSurgeRecord> = raw ? JSON.parse(raw) : {};
  parsed[flightId] = record;
  localStorage.setItem(LOCAL_SURGE_KEY, JSON.stringify(parsed));
  return record;
};

const computeLocalSurge = (record: LocalSurgeRecord | null, nowMs: number) => {
  if (!record) return { surgeActive: false, attempts: 0, countdown: null };
  const timeSinceFirst = nowMs - record.first_attempt_at;
  if (timeSinceFirst > SURGE_RESET_MS) {
    return { surgeActive: false, attempts: 0, countdown: null };
  }
  const surgeActive = record.attempt_count >= SURGE_THRESHOLD;
  const countdown = surgeActive
    ? Math.ceil((SURGE_RESET_MS - timeSinceFirst) / 1000)
    : null;
  return { surgeActive, attempts: record.attempt_count, countdown };
};

export const useSurgePricing = (flightId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: surgeData, isLoading } = useQuery({
    queryKey: ['surge', user?.id, flightId],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .from('surge_tracking')
        .select('*')
        .eq('user_id', user.id)
        .eq('flight_id', flightId)
        .maybeSingle();

      if (error) throw error;
      return data as SurgeTracking | null;
    },
    enabled: !!flightId, // allow fetch when guest too; returns null if no user
  });

  const trackAttemptMutation = useMutation({
    mutationFn: async () => {
      const now = new Date();
      const nowISO = now.toISOString();
      const nowMs = now.getTime();

      // Try Supabase when user exists
      if (user) {
        try {
          if (surgeData) {
            const firstAttemptTime = new Date(surgeData.first_attempt_at).getTime();
            const timeSinceFirst = nowMs - firstAttemptTime;

            // If outside reset window, reset
            if (timeSinceFirst > SURGE_RESET_MS) {
              const { data, error } = await supabase
                .from('surge_tracking')
                .update({
                  attempt_count: 1,
                  first_attempt_at: nowISO,
                  last_attempt_at: nowISO,
                })
                .eq('id', surgeData.id)
                .select()
                .single();

              if (error) throw error;
              return { data, surgeActive: false };
            }

            // Within window, increment
            const newCount = surgeData.attempt_count + 1;
            const { data, error } = await supabase
              .from('surge_tracking')
              .update({
                attempt_count: newCount,
                last_attempt_at: nowISO,
              })
              .eq('id', surgeData.id)
              .select()
              .single();

            if (error) throw error;
            return { data, surgeActive: newCount >= SURGE_THRESHOLD };
          }

          // First attempt
          const { data, error } = await supabase
            .from('surge_tracking')
            .insert({
              user_id: user.id,
              flight_id: flightId,
              attempt_count: 1,
              first_attempt_at: nowISO,
              last_attempt_at: nowISO,
            })
            .select()
            .single();

          if (error) throw error;
          return { data, surgeActive: false };
        } catch (err) {
          console.warn('Supabase surge tracking failed, falling back to local:', (err as any)?.message || err);
          // fall through to local
        }
      }

      // Local fallback for guest/offline
      const existing = readLocalSurge(flightId);
      if (existing) {
        const timeSinceFirst = nowMs - existing.first_attempt_at;
        if (timeSinceFirst > SURGE_RESET_MS) {
          const reset: LocalSurgeRecord = {
            flight_id: flightId,
            attempt_count: 1,
            first_attempt_at: nowMs,
            last_attempt_at: nowMs,
          };
          writeLocalSurge(flightId, reset);
          return { data: reset, surgeActive: false };
        }
        const newCount = existing.attempt_count + 1;
        const updated: LocalSurgeRecord = {
          ...existing,
          attempt_count: newCount,
          last_attempt_at: nowMs,
        };
        writeLocalSurge(flightId, updated);
        return { data: updated, surgeActive: newCount >= SURGE_THRESHOLD };
      } else {
        const first: LocalSurgeRecord = {
          flight_id: flightId,
          attempt_count: 1,
          first_attempt_at: nowMs,
          last_attempt_at: nowMs,
        };
        writeLocalSurge(flightId, first);
        return { data: first, surgeActive: false };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surge', user?.id, flightId] });
    },
  });

  const getSurgeStatus = () => {
    const nowMs = Date.now();

    // Prefer Supabase data when available
    if (surgeData) {
      const firstAttemptTime = new Date(surgeData.first_attempt_at).getTime();
      const timeSinceFirst = nowMs - firstAttemptTime;

      if (timeSinceFirst > SURGE_RESET_MS) {
        return { surgeActive: false, attempts: 0, countdown: null };
      }

      const surgeActive = surgeData.attempt_count >= SURGE_THRESHOLD;
      const countdown = surgeActive
        ? Math.ceil((SURGE_RESET_MS - timeSinceFirst) / 1000)
        : null;

      return {
        surgeActive,
        attempts: surgeData.attempt_count,
        countdown,
      };
    }

    // Fallback to local surge state
    const local = readLocalSurge(flightId);
    return computeLocalSurge(local, nowMs);
  };

  return {
    surgeData,
    isLoading,
    trackAttempt: trackAttemptMutation.mutateAsync,
    getSurgeStatus,
  };
};
