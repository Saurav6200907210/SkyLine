-- Create flights table
CREATE TABLE public.flights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flight_id TEXT NOT NULL UNIQUE,
  airline TEXT NOT NULL,
  departure_city TEXT NOT NULL,
  arrival_city TEXT NOT NULL,
  base_price NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create wallets table
CREATE TABLE public.wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  balance NUMERIC NOT NULL DEFAULT 50000,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  passenger_name TEXT NOT NULL,
  final_price NUMERIC NOT NULL,
  pnr TEXT NOT NULL UNIQUE,
  booked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ticket_url TEXT,
  surge_applied BOOLEAN DEFAULT false
);

-- Create surge_tracking table for dynamic pricing
CREATE TABLE public.surge_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  flight_id UUID NOT NULL REFERENCES public.flights(id) ON DELETE CASCADE,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  first_attempt_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_attempt_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surge_tracking ENABLE ROW LEVEL SECURITY;

-- Flights are publicly readable
CREATE POLICY "Anyone can view flights" ON public.flights
  FOR SELECT USING (true);

-- Wallet policies - users can only access their own wallet
CREATE POLICY "Users can view their own wallet" ON public.wallets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own wallet" ON public.wallets
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own wallet" ON public.wallets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Booking policies - users can only access their own bookings
CREATE POLICY "Users can view their own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Surge tracking policies
CREATE POLICY "Users can view their own surge tracking" ON public.surge_tracking
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own surge tracking" ON public.surge_tracking
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own surge tracking" ON public.surge_tracking
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own surge tracking" ON public.surge_tracking
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to update wallet timestamps
CREATE OR REPLACE FUNCTION public.update_wallet_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for wallet timestamp updates
CREATE TRIGGER update_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW
  EXECUTE FUNCTION public.update_wallet_updated_at();

-- Create function to auto-create wallet on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance)
  VALUES (NEW.id, 50000);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for auto wallet creation
CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_wallet();

-- Seed flights data
INSERT INTO public.flights (flight_id, airline, departure_city, arrival_city, base_price) VALUES
  ('SA101', 'Skyline Airways', 'Mumbai', 'Delhi', 2500),
  ('SA102', 'Skyline Airways', 'Delhi', 'Bangalore', 2800),
  ('SA103', 'Skyline Airways', 'Bangalore', 'Chennai', 2200),
  ('SA104', 'Skyline Airways', 'Chennai', 'Hyderabad', 2400),
  ('SA105', 'Skyline Airways', 'Hyderabad', 'Mumbai', 2600),
  ('SA106', 'Skyline Airways', 'Mumbai', 'Kolkata', 3000),
  ('SA107', 'Skyline Airways', 'Kolkata', 'Delhi', 2700),
  ('SA108', 'Skyline Airways', 'Delhi', 'Chennai', 2900),
  ('SA109', 'Skyline Airways', 'Bangalore', 'Hyderabad', 2100),
  ('SA110', 'Skyline Airways', 'Chennai', 'Kolkata', 2850),
  ('SA111', 'Skyline Airways', 'Mumbai', 'Bangalore', 2650),
  ('SA112', 'Skyline Airways', 'Delhi', 'Hyderabad', 2550),
  ('SA113', 'Skyline Airways', 'Kolkata', 'Chennai', 2750),
  ('SA114', 'Skyline Airways', 'Hyderabad', 'Delhi', 2450),
  ('SA115', 'Skyline Airways', 'Bangalore', 'Mumbai', 2350);

-- Create storage bucket for tickets
INSERT INTO storage.buckets (id, name, public) VALUES ('tickets', 'tickets', true);

-- Storage policies for tickets
CREATE POLICY "Users can upload their own tickets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'tickets' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view tickets" ON storage.objects
  FOR SELECT USING (bucket_id = 'tickets');