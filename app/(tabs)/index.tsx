import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Play, Pause, RotateCcw } from 'lucide-react-native';
import { useTaxiSettings } from '@/hooks/useTaxiSettings';
import { useRideHistory } from '@/hooks/useRideHistory';
import * as Location from 'expo-location';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

export default function MeterScreen() {
  const adUnitId = __DEV__ ? TestIds.BANNER : "ca-app-pub-2574055800488724/5883085947";
  const { settings, loading } = useTaxiSettings();
  const { saveRide } = useRideHistory();

  const [isRunning, setIsRunning] = useState(false);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [previousLocation, setPreviousLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  const calculateFare = () => {
    if (!settings) return 0;

    const baseFare = settings.base_fare;
    const distanceFare = distance * settings.per_km_rate;
    const timeFare = (duration / 60) * settings.per_minute_rate;

    return baseFare + distanceFare + timeFare;
  };

  const totalFare = calculateFare();

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      if (isRunning) {
        locationSubscription.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (location) => {
            if (previousLocation) {
              const newDistance = calculateDistance(
                previousLocation.coords.latitude,
                previousLocation.coords.longitude,
                location.coords.latitude,
                location.coords.longitude
              );
              setDistance((prevDistance) => prevDistance + newDistance);
            }
            setPreviousLocation(location);
          }
        );
      } else {
        if (locationSubscription.current) {
          locationSubscription.current.remove();
        }
        setPreviousLocation(null);
      }
    })();

    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, [isRunning]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  }

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  }

  const handleStartStop = () => {
    if (!isRunning) {
      setStartTime(new Date());
      setIsRunning(true);
    } else {
      setIsRunning(false);

      if (settings && startTime && (distance > 0 || duration > 0)) {
        const distanceFare = distance * settings.per_km_rate;
        const timeFare = (duration / 60) * settings.per_minute_rate;

        saveRide({
          start_time: startTime.toISOString(),
          end_time: new Date().toISOString(),
          distance_km: Number(distance.toFixed(2)),
          duration_minutes: Number((duration / 60).toFixed(2)),
          base_fare: settings.base_fare,
          distance_fare: Number(distanceFare.toFixed(2)),
          time_fare: Number(timeFare.toFixed(2)),
          total_fare: Number(totalFare.toFixed(2)),
          currency: settings.currency
        });
      }
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setDistance(0);
    setDuration(0);
    setStartTime(null);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading || !settings) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
        <View style={styles.container}>
            <Text style={styles.loadingText}>{errorMsg}</Text>
        </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.meterSection}>
        <ScrollView contentContainerStyle={styles.meterContent}>
          <Text style={styles.title}>Rusba TAXIMETER</Text>

          <View style={styles.fareContainer}>
            <Text style={styles.currencySymbol}>{settings.currency}</Text>
            <Text style={styles.fareAmount}>{totalFare.toFixed(2)}</Text>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>DISTANCE</Text>
              <Text style={styles.statValue}>{distance.toFixed(2)} km</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>TIME</Text>
              <Text style={styles.statValue}>{formatTime(duration)}</Text>
            </View>
          </View>

          <View style={styles.ratesContainer}>
            <Text style={styles.rateText}>Base: {settings.currency}{settings.base_fare.toFixed(2)}</Text>
            <Text style={styles.rateText}>Per km: {settings.currency}{settings.per_km_rate.toFixed(2)}</Text>
            <Text style={styles.rateText}>Per min: {settings.currency}{settings.per_minute_rate.toFixed(2)}</Text>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.button, styles.resetButton]}
              onPress={handleReset}
              disabled={distance === 0 && duration === 0}
            >
              <RotateCcw size={32} color="#fff" />
              <Text style={styles.buttonText}>RESET</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, isRunning ? styles.stopButton : styles.startButton]}
              onPress={handleStartStop}
            >
              {isRunning ? <Pause size={40} color="#fff" /> : <Play size={40} color="#fff" />}
              <Text style={styles.buttonTextLarge}>{isRunning ? 'STOP' : 'START'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      <View style={styles.adSection}>
        <BannerAd
          unitId={adUnitId}
          size={BannerAdSize.FULL_BANNER}
          onAdFailedToLoad={(error) => console.error('AdMob Error: ', error)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#111827',
  },
  meterSection: {
    flex: 1,
    backgroundColor: '#1f2937',
  },
  meterContent: {
    alignItems: 'center',
    padding: 20,
    flexGrow: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 20,
    letterSpacing: 3,
  },
  fareContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  currencySymbol: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#10b981',
    marginTop: 10,
    marginRight: 5,
  },
  fareAmount: {
    fontSize: 80,
    fontWeight: 'bold',
    color: '#10b981',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#374151',
    borderRadius: 12,
    padding: 20,
    width: '100%',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#4b5563',
  },
  statLabel: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 8,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  ratesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  rateText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  controls: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  startButton: {
    backgroundColor: '#10b981',
  },
  stopButton: {
    backgroundColor: '#ef4444',
  },
  resetButton: {
    backgroundColor: '#6b7280',
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  buttonTextLarge: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },
  adSection: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    borderLeftWidth: 2,
    borderLeftColor: '#374151',
  },

  loadingText: {
    color: '#fff',
    fontSize: 18,
  },
});
