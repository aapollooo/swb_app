import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Platform } from 'react-native';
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
import { useNavigation, useRoute } from '@react-navigation/native';
import { useReservations } from '../context/ReservationContext';
import { theme } from '../theme/theme';

const SERVICES = [
  'Table for 2',
  'Table for 4',
  'Table for 6',
  'Private Room',
  'Outdoor Seating',
];

const STATUSES = ['pending', 'confirmed', 'cancelled'];

export default function EditReservationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { reservationId } = route.params;
  const { getReservationById, updateReservation } = useReservations();

  const reservation = getReservationById(reservationId);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [service, setService] = useState(SERVICES[0]);
  const [guests, setGuests] = useState('2');
  const [status, setStatus] = useState('pending');
  const [notes, setNotes] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    if (reservation) {
      setCustomerName(reservation.customerName);
      setCustomerEmail(reservation.customerEmail);
      setCustomerPhone(reservation.customerPhone);
      setService(reservation.service);
      setGuests(reservation.guests.toString());
      setStatus(reservation.status);
      setNotes(reservation.notes || '');
      
      // Parse date and time
      const [year, month, day] = reservation.date.split('-');
      setDate(new Date(year, month - 1, day));
      
      const [hours, minutes] = reservation.time.split(':');
      const timeDate = new Date();
      timeDate.setHours(parseInt(hours), parseInt(minutes));
      setTime(timeDate);
    }
  }, [reservation]);

  if (!reservation) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Reservation not found</Text>
      </View>
    );
  }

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

    try {
      const updates = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        service,
        date: formatDate(date),
        time: formatTime(time),
        guests: parseInt(guests),
        status,
        notes: notes.trim(),
      };

      await updateReservation(reservationId, updates);
      setSnackbarMessage('Reservation updated successfully!');
      setSnackbarVisible(true);

      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error) {
      setSnackbarMessage('Failed to update reservation. Please try again.');
      setSnackbarVisible(true);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Edit Reservation</Title>
          <Paragraph style={styles.subtitle}>
            Update the reservation details below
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

          <Text style={styles.label}>Service Type *</Text>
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

          <TextInput
            label="Number of Guests *"
            value={guests}
            onChangeText={setGuests}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
          />

          <Text style={styles.label}>Status *</Text>
          <RadioButton.Group
            onValueChange={(value) => setStatus(value)}
            value={status}
          >
            {STATUSES.map((stat) => (
              <View key={stat} style={styles.radioOption}>
                <RadioButton value={stat} />
                <Text style={styles.radioLabel}>
                  {stat.charAt(0).toUpperCase() + stat.slice(1)}
                </Text>
              </View>
            ))}
          </RadioButton.Group>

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
            Update Reservation
          </Button>
        </Card.Content>
      </Card>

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
  errorText: {
    fontSize: 18,
    color: theme.colors.error,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
  },
});
