-- Enable anonymous users in auth
-- Update RLS policies to work with anonymous auth

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can update their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can insert their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can view their own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can create their own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can view their own surge tracking" ON public.surge_tracking;
DROP POLICY IF EXISTS "Users can insert their own surge tracking" ON public.surge_tracking;
DROP POLICY IF EXISTS "Users can update their own surge tracking" ON public.surge_tracking;
DROP POLICY IF EXISTS "Users can delete their own surge tracking" ON public.surge_tracking;

-- Recreate policies to work with auth.uid() (works for both regular and anonymous users)
CREATE POLICY "Users can view their own wallet" ON public.wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own wallet" ON public.wallets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own wallet" ON public.wallets FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own bookings" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own surge tracking" ON public.surge_tracking FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own surge tracking" ON public.surge_tracking FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own surge tracking" ON public.surge_tracking FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own surge tracking" ON public.surge_tracking FOR DELETE USING (auth.uid() = user_id);