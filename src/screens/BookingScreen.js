import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { isWeb, getMaxWidth } from '../utils/responsive';
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  RadioButton,
  Text,
  Snackbar,
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useReservations } from '../context/ReservationContext';
import { theme } from '../theme/theme';

// Party Services
const SERVICES = [
  'Birthday Party Package',
  'Wedding Reception',
  'Corporate Event',
  'Anniversary Celebration',
  'Graduation Party',
  'Custom Event',
];

// Party Equipment
const EQUIPMENT = [
  'Sound System',
  'Projector & Screen',
  'Lighting Setup',
  'Stage & Platform',
  'Tables & Chairs',
  'Decorations',
  'Catering Equipment',
  'Photography Setup',
];

// Party Packages
const PACKAGES = [
  {
    id: 'basic',
    name: 'Basic Package',
    description: 'Essential party needs',
    price: 500,
    includes: ['Tables & Chairs', 'Basic Sound System', 'Basic Decorations'],
  },
  {
    id: 'premium',
    name: 'Premium Package',
    description: 'Complete party solution',
    price: 1200,
    includes: ['All Equipment', 'Professional Sound System', 'Full Lighting', 'Stage Setup', 'Decorations'],
  },
  {
    id: 'deluxe',
    name: 'Deluxe Package',
    description: 'Luxury party experience',
    price: 2500,
    includes: ['All Premium Features', 'Photography Setup', 'Catering Equipment', 'Custom Decorations', 'Event Coordinator'],
  },
  {
    id: 'custom',
    name: 'Custom Package',
    description: 'Tailored to your needs',
    price: 0,
    includes: ['Select your own equipment'],
  },
];

export default function BookingScreen({ navigation }) {
  const { addReservation } = useReservations();
  const [submitting, setSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [service, setService] = useState(SERVICES[0]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const [guests, setGuests] = useState('2');
  const [notes, setNotes] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const formatTime = (time) => {
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const validateForm = () => {
    if (!customerName.trim()) {
      setSnackbarMessage('Please enter customer name');
      setSnackbarVisible(true);
      return false;
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setSnackbarMessage('Please enter a valid email address');
      setSnackbarVisible(true);
      return false;
    }
    if (!customerPhone.trim()) {
      setSnackbarMessage('Please enter phone number');
      setSnackbarVisible(true);
      return false;
    }
    if (parseInt(guests) < 1) {
      setSnackbarMessage('Number of guests must be at least 1');
      setSnackbarVisible(true);
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const reservation = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        service,
        package: selectedPackage?.id || null,
        packageName: selectedPackage?.name || null,
        equipment: selectedEquipment,
        date: formatDate(date),
        time: formatTime(time),
        guests: parseInt(guests),
        notes: notes.trim(),
        status: 'pending',
      };

      await addReservation(reservation);
      setSnackbarMessage('Reservation created successfully!');
      setSnackbarVisible(true);

      // Reset form
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setService(SERVICES[0]);
      setSelectedPackage(null);
      setSelectedEquipment([]);
      setGuests('2');
      setNotes('');
      setDate(new Date());
      setTime(new Date());

      // Navigate to reservations after a delay
      setTimeout(() => {
        navigation.navigate('ReservationsTab');
      }, 1500);
    } catch (error) {
      setSnackbarMessage('Failed to create reservation. Please try again.');
      setSnackbarVisible(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.contentWrapper}>
        <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>New Reservation</Title>
          <Paragraph style={styles.subtitle}>
            Fill in the details to create a new reservation
          </Paragraph>

          <TextInput
            label="Customer Name *"
            value={customerName}
            onChangeText={setCustomerName}
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Email *"
            value={customerEmail}
            onChangeText={setCustomerEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <TextInput
            label="Phone Number *"
            value={customerPhone}
            onChangeText={setCustomerPhone}
            mode="outlined"
            keyboardType="phone-pad"
            style={styles.input}
          />

          <View style={styles.dateTimeContainer}>
            <Button
              mode="outlined"
              onPress={() => setShowDatePicker(true)}
              style={styles.dateButton}
            >
              Date: {formatDate(date)}
            </Button>

            <Button
              mode="outlined"
              onPress={() => setShowTimePicker(true)}
              style={styles.dateButton}
            >
              Time: {formatTime(time)}
            </Button>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={time}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}

          <Text style={styles.label}>Event Type *</Text>
          <RadioButton.Group
            onValueChange={(value) => setService(value)}
            value={service}
          >
            {SERVICES.map((srv) => (
              <View key={srv} style={styles.radioOption}>
                <RadioButton value={srv} />
                <Text style={styles.radioLabel}>{srv}</Text>
              </View>
            ))}
          </RadioButton.Group>

          <Text style={styles.label}>Party Package</Text>
          <View style={styles.packageContainer}>
            {PACKAGES.map((pkg) => (
              <TouchableOpacity
                key={pkg.id}
                style={[
                  styles.packageCard,
                  selectedPackage?.id === pkg.id && styles.packageCardSelected,
                ]}
                onPress={() => setSelectedPackage(pkg)}
              >
                <Text style={styles.packageName}>{pkg.name}</Text>
                <Text style={styles.packageDescription}>{pkg.description}</Text>
                {pkg.price > 0 && (
                  <Text style={styles.packagePrice}>₱{pkg.price.toLocaleString()}</Text>
                )}
                {selectedPackage?.id === pkg.id && (
                  <Text style={styles.selectedBadge}>Selected</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {selectedPackage?.id === 'custom' && (
            <>
              <Text style={styles.label}>Select Equipment *</Text>
              <View style={styles.equipmentContainer}>
                {EQUIPMENT.map((item) => {
                  const isSelected = selectedEquipment.includes(item);
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.equipmentChip,
                        isSelected && styles.equipmentChipSelected,
                      ]}
                      onPress={() => {
                        if (isSelected) {
                          setSelectedEquipment(selectedEquipment.filter((e) => e !== item));
                        } else {
                          setSelectedEquipment([...selectedEquipment, item]);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.equipmentText,
                          isSelected && styles.equipmentTextSelected,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          <TextInput
            label="Number of Guests *"
            value={guests}
            onChangeText={setGuests}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
          />

          <TextInput
            label="Special Notes"
            value={notes}
            onChangeText={setNotes}
            mode="outlined"
            multiline
            numberOfLines={4}
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.submitButton}
            contentStyle={styles.submitButtonContent}
          >
            Create Reservation
          </Button>
        </Card.Content>
      </Card>
      </View>
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentWrapper: {
    width: '100%',
    alignSelf: 'center',
    ...(isWeb && { 
      maxWidth: getMaxWidth(),
      paddingHorizontal: theme.spacing.lg 
    }),
  },
  card: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  dateButton: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
    color: theme.colors.text,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  radioLabel: {
    fontSize: 16,
    marginLeft: theme.spacing.xs,
  },
  submitButton: {
    marginTop: theme.spacing.lg,
    paddingVertical: theme.spacing.xs,
  },
  submitButtonContent: {
    paddingVertical: theme.spacing.sm,
  },
  packageContainer: {
    marginBottom: theme.spacing.md,
  },
  packageCard: {
    borderWidth: 2,
    borderColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
  },
  packageCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.background,
  },
  packageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  packageDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  packagePrice: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
  },
  selectedBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
    textAlign: 'right',
  },
  equipmentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  equipmentChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.textSecondary,
    backgroundColor: theme.colors.surface,
    marginRight: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  equipmentChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  equipmentText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  equipmentTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
