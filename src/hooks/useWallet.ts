import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const INITIAL_BALANCE = 50000;
const LOCAL_WALLET_KEY = 'skyline-local-wallet';

const readLocalWallet = () => {
  try {
    const raw = localStorage.getItem(LOCAL_WALLET_KEY);
    if (!raw) return { user_id: 'guest', balance: INITIAL_BALANCE };
    return JSON.parse(raw) as { user_id: string; balance: number };
  } catch {
    return { user_id: 'guest', balance: INITIAL_BALANCE };
  }
};

const writeLocalWallet = (wallet: { user_id: string; balance: number }) => {
  localStorage.setItem(LOCAL_WALLET_KEY, JSON.stringify(wallet));
  return wallet;
};

export const useWallet = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: wallet, isLoading } = useQuery({
    queryKey: ['wallet', user?.id ?? 'guest'],
    queryFn: async () => {
      // For unauthenticated (guest) users, keep a virtual balance locally
      if (!user) {
        const local = readLocalWallet();
        return local;
      }

      // Fetch wallet for the signed-in (anonymous) user
      try {
        const { data, error } = await supabase
          .from('wallets')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;

        // If wallet doesn't exist, create one with the default balance
        if (!data) {
          const { data: created, error: insertError } = await supabase
            .from('wallets')
            .insert({ user_id: user.id, balance: INITIAL_BALANCE })
            .select()
            .single();

          if (insertError) throw insertError;
          writeLocalWallet({ user_id: user.id, balance: created.balance });
          return created;
        }

        writeLocalWallet({ user_id: user.id, balance: data.balance });
        return data;
      } catch (err) {
        // Fall back to local wallet if Supabase is unavailable
        const local = readLocalWallet();
        return local;
      }
    },
  });

  const deductMutation = useMutation({
    mutationFn: async (amount: number) => {
      const currentWallet = wallet ?? readLocalWallet();
      if (!currentWallet) throw new Error('No wallet found');

      const newBalance = currentWallet.balance - amount;
      if (newBalance < 0) throw new Error('Insufficient balance');

      // Update local cache first for instant UI
      const updatedLocal = { ...currentWallet, balance: newBalance };
      writeLocalWallet(updatedLocal);
      queryClient.setQueryData(['wallet', user?.id ?? 'guest'], updatedLocal);

      // For guest users, just return after local update
      if (!user || currentWallet.user_id === 'guest') {
        return updatedLocal;
      }

      // Try to persist in Supabase; if it fails, keep local balance
      const { data, error } = await supabase
        .from('wallets')
        .update({ balance: newBalance })
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        console.warn('Supabase wallet update failed, keeping local balance:', error.message);
        return updatedLocal;
      }

      writeLocalWallet({ user_id: user.id, balance: data.balance });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', user?.id ?? 'guest'] });
    },
  });

  return {
    balance: wallet?.balance ?? INITIAL_BALANCE,
    isLoading,
    deductFromWallet: deductMutation.mutateAsync,
    refetch: () => queryClient.invalidateQueries({ queryKey: ['wallet', user?.id ?? 'guest'] }),
  };
};
