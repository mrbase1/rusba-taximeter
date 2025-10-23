import { useState, useEffect } from 'react';
import { supabase, TaxiSettings } from '@/lib/supabase';
import Constants from 'expo-constants';

const DEFAULT_SETTINGS = {
  base_fare: 3.0,
  per_km_rate: 2.5,
  per_minute_rate: 0.5,
  currency: '$'
};

export function useTaxiSettings() {
  const [settings, setSettings] = useState<TaxiSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = Constants.sessionId || 'default-user';

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('taxi_settings')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data) {
        const { data: newSettings, error: insertError } = await supabase
          .from('taxi_settings')
          .insert({
            user_id: userId,
            ...DEFAULT_SETTINGS
          })
          .select()
          .single();

        if (insertError) throw insertError;
        setSettings(newSettings);
      } else {
        setSettings(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates: Partial<Omit<TaxiSettings, 'id' | 'user_id' | 'created_at' | 'updated_at'>>) => {
    try {
      setError(null);

      const { data, error: updateError } = await supabase
        .from('taxi_settings')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (updateError) throw updateError;
      setSettings(data);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
      return false;
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return {
    settings,
    loading,
    error,
    updateSettings,
    reload: loadSettings
  };
}
