import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface TaxiSettings {
  id: string;
  user_id: string;
  base_fare: number;
  per_km_rate: number;
  per_minute_rate: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface RideHistory {
  id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  distance_km: number;
  duration_minutes: number;
  base_fare: number;
  distance_fare: number;
  time_fare: number;
  total_fare: number;
  currency: string;
  created_at: string;
}
