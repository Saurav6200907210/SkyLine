import { motion } from 'framer-motion';
import { Wallet, TrendingDown, Loader2 } from 'lucide-react';
import { useWallet } from '@/hooks/useWallet';

export const WalletDisplay = () => {
  const { balance, isLoading } = useWallet();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 flex items-center gap-4"
    >
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
        <Wallet className="w-6 h-6 text-primary" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider">Wallet Balance</p>
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        ) : (
          <motion.p
            key={balance}
            initial={{ scale: 1.2, color: 'hsl(189, 100%, 50%)' }}
            animate={{ scale: 1, color: 'hsl(210, 40%, 98%)' }}
            transition={{ duration: 0.5 }}
            className="text-2xl font-display font-bold"
          >
            ₹{balance.toLocaleString('en-IN')}
          </motion.p>
        )}
      </div>
      {balance < 10000 && !isLoading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="ml-auto flex items-center gap-1 text-destructive text-sm"
        >
          <TrendingDown className="w-4 h-4" />
          Low Balance
        </motion.div>
      )}
    </motion.div>
  );
};
