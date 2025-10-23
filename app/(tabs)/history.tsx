import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Trash2, RefreshCw } from 'lucide-react-native';
import { useRideHistory } from '@/hooks/useRideHistory';

export default function HistoryScreen() {
  const { rides, loading, error, deleteRide, reload } = useRideHistory();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatDuration = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>RIDE HISTORY</Text>
          <Text style={styles.subtitle}>{rides.length} rides recorded</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={reload}>
          <RefreshCw size={24} color="#10b981" />
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <ScrollView style={styles.scrollView}>
        {rides.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No rides recorded yet</Text>
            <Text style={styles.emptySubtext}>Start a ride from the Meter screen to track your trips</Text>
          </View>
        ) : (
          <View style={styles.ridesList}>
            {rides.map((ride) => (
              <View key={ride.id} style={styles.rideCard}>
                <View style={styles.rideHeader}>
                  <Text style={styles.rideDate}>{formatDate(ride.start_time)}</Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteRide(ride.id)}
                  >
                    <Trash2 size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                <View style={styles.rideFareContainer}>
                  <Text style={styles.rideFare}>
                    {ride.currency}{ride.total_fare.toFixed(2)}
                  </Text>
                </View>

                <View style={styles.rideStats}>
                  <View style={styles.rideStat}>
                    <Text style={styles.rideStatLabel}>Distance</Text>
                    <Text style={styles.rideStatValue}>{ride.distance_km} km</Text>
                  </View>

                  <View style={styles.rideStatDivider} />

                  <View style={styles.rideStat}>
                    <Text style={styles.rideStatLabel}>Duration</Text>
                    <Text style={styles.rideStatValue}>{formatDuration(ride.duration_minutes)}</Text>
                  </View>
                </View>

                <View style={styles.fareBreakdown}>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Base Fare</Text>
                    <Text style={styles.breakdownValue}>{ride.currency}{ride.base_fare.toFixed(2)}</Text>
                  </View>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Distance Fare</Text>
                    <Text style={styles.breakdownValue}>{ride.currency}{ride.distance_fare.toFixed(2)}</Text>
                  </View>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Time Fare</Text>
                    <Text style={styles.breakdownValue}>{ride.currency}{ride.time_fare.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 30,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10b981',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 5,
  },
  refreshButton: {
    padding: 10,
  },
  errorContainer: {
    backgroundColor: '#7f1d1d',
    padding: 15,
    marginHorizontal: 30,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 14,
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
  },
  emptyText: {
    fontSize: 20,
    color: '#6b7280',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#4b5563',
    textAlign: 'center',
  },
  ridesList: {
    padding: 30,
    paddingTop: 10,
    gap: 20,
  },
  rideCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#374151',
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  rideDate: {
    fontSize: 14,
    color: '#9ca3af',
  },
  deleteButton: {
    padding: 5,
  },
  rideFareContainer: {
    marginBottom: 15,
  },
  rideFare: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#10b981',
  },
  rideStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingVertical: 15,
    backgroundColor: '#374151',
    borderRadius: 8,
  },
  rideStat: {
    flex: 1,
    alignItems: 'center',
  },
  rideStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#4b5563',
  },
  rideStatLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 5,
  },
  rideStatValue: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
  fareBreakdown: {
    gap: 8,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#9ca3af',
  },
  breakdownValue: {
    fontSize: 14,
    color: '#d1d5db',
    fontWeight: '600',
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
});
