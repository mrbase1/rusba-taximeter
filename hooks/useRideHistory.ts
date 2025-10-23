import { useState, useEffect } from 'react';
import { supabase, RideHistory } from '@/lib/supabase';
import Constants from 'expo-constants';

export function useRideHistory() {
  const [rides, setRides] = useState<RideHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = Constants.sessionId || 'default-user';

  const loadRides = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('ride_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (fetchError) throw fetchError;
      setRides(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ride history');
    } finally {
      setLoading(false);
    }
  };

  const saveRide = async (ride: Omit<RideHistory, 'id' | 'user_id' | 'created_at'>) => {
    try {
      setError(null);

      const { data, error: insertError } = await supabase
        .from('ride_history')
        .insert({
          user_id: userId,
          ...ride
        })
        .select()
        .single();

      if (insertError) throw insertError;
      await loadRides();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save ride');
      return false;
    }
  };

  const deleteRide = async (rideId: string) => {
    try {
      setError(null);

      const { error: deleteError } = await supabase
        .from('ride_history')
        .delete()
        .eq('id', rideId)
        .eq('user_id', userId);

      if (deleteError) throw deleteError;
      await loadRides();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete ride');
      return false;
    }
  };

  useEffect(() => {
    loadRides();
  }, []);

  return {
    rides,
    loading,
    error,
    saveRide,
    deleteRide,
    reload: loadRides
  };
}
