import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Save } from 'lucide-react-native';
import { useTaxiSettings } from '@/hooks/useTaxiSettings';

export default function SettingsScreen() {
  const { settings, loading, error, updateSettings } = useTaxiSettings();

  const [baseFare, setBaseFare] = useState('');
  const [perKmRate, setPerKmRate] = useState('');
  const [perMinuteRate, setPerMinuteRate] = useState('');
  const [currency, setCurrency] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  useState(() => {
    if (settings) {
      setBaseFare(settings.base_fare.toString());
      setPerKmRate(settings.per_km_rate.toString());
      setPerMinuteRate(settings.per_minute_rate.toString());
      setCurrency(settings.currency);
    }
  });

  const handleSave = async () => {
    const success = await updateSettings({
      base_fare: parseFloat(baseFare) || 0,
      per_km_rate: parseFloat(perKmRate) || 0,
      per_minute_rate: parseFloat(perMinuteRate) || 0,
      currency: currency || '$'
    });

    if (success) {
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } else {
      setSaveMessage('Failed to save settings');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>SETTINGS</Text>
        <Text style={styles.subtitle}>Configure your taximeter rates</Text>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {saveMessage && (
          <View style={[styles.messageContainer, saveMessage.includes('success') ? styles.successContainer : styles.errorContainer]}>
            <Text style={styles.messageText}>{saveMessage}</Text>
          </View>
        )}

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Currency Symbol</Text>
            <TextInput
              style={styles.input}
              value={currency}
              onChangeText={setCurrency}
              placeholder="$"
              placeholderTextColor="#6b7280"
              maxLength={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Base Fare</Text>
            <Text style={styles.description}>Initial charge when ride starts</Text>
            <TextInput
              style={styles.input}
              value={baseFare}
              onChangeText={setBaseFare}
              placeholder="3.00"
              placeholderTextColor="#6b7280"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Per Kilometer Rate</Text>
            <Text style={styles.description}>Charge per kilometer traveled</Text>
            <TextInput
              style={styles.input}
              value={perKmRate}
              onChangeText={setPerKmRate}
              placeholder="2.50"
              placeholderTextColor="#6b7280"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Per Minute Rate</Text>
            <Text style={styles.description}>Charge per minute (waiting time)</Text>
            <TextInput
              style={styles.input}
              value={perMinuteRate}
              onChangeText={setPerMinuteRate}
              placeholder="0.50"
              placeholderTextColor="#6b7280"
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.previewContainer}>
            <Text style={styles.previewTitle}>Rate Preview</Text>
            <Text style={styles.previewText}>
              Base: {currency}{parseFloat(baseFare) || 0} + Distance: {currency}{parseFloat(perKmRate) || 0}/km + Time: {currency}{parseFloat(perMinuteRate) || 0}/min
            </Text>
            <Text style={styles.previewExample}>
              Example: 10 km, 20 min = {currency}{((parseFloat(baseFare) || 0) + (parseFloat(perKmRate) || 0) * 10 + (parseFloat(perMinuteRate) || 0) * 20).toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Save size={24} color="#fff" />
            <Text style={styles.saveButtonText}>SAVE SETTINGS</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>About</Text>
          <Text style={styles.infoText}>
            All settings are saved to your device and synced with the cloud. Changes will take effect immediately on the meter screen.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  content: {
    padding: 30,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    marginBottom: 30,
  },
  errorContainer: {
    backgroundColor: '#7f1d1d',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 14,
  },
  messageContainer: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  successContainer: {
    backgroundColor: '#065f46',
  },
  messageText: {
    color: '#a7f3d0',
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    gap: 25,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f3f4f6',
  },
  description: {
    fontSize: 14,
    color: '#9ca3af',
  },
  input: {
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#fff',
  },
  previewContainer: {
    backgroundColor: '#1f2937',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b981',
    marginTop: 10,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
    marginBottom: 10,
  },
  previewText: {
    fontSize: 14,
    color: '#d1d5db',
    marginBottom: 5,
  },
  previewExample: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  saveButton: {
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 8,
    gap: 10,
    marginTop: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  infoContainer: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#1f2937',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#6b7280',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f3f4f6',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#9ca3af',
    lineHeight: 20,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
});
