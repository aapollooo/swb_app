import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Chip,
  Text,
  Button,
  Divider,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useReservations } from '../context/ReservationContext';
import { theme } from '../theme/theme';

export default function ReservationDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { reservationId } = route.params;
  const { getReservationById, updateReservation, deleteReservation } =
    useReservations();

  const reservation = getReservationById(reservationId);

  if (!reservation) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Reservation not found</Text>
      </View>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return theme.colors.success;
      case 'pending':
        return theme.colors.warning;
      case 'cancelled':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await updateReservation(reservationId, { status: newStatus });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteReservation(reservationId);
      navigation.goBack();
    } catch (error) {
      console.error('Error deleting reservation:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <Title style={styles.title}>Reservation Details</Title>
            <Chip
              style={[
                styles.statusChip,
                { backgroundColor: getStatusColor(reservation.status) },
              ]}
              textStyle={styles.statusText}
            >
              {reservation.status}
            </Chip>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Information</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Name:</Text>
              <Text style={styles.detailValue}>{reservation.customerName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email:</Text>
              <Text style={styles.detailValue}>{reservation.customerEmail}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Phone:</Text>
              <Text style={styles.detailValue}>{reservation.customerPhone}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Reservation Details</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Event Type:</Text>
              <Text style={styles.detailValue}>{reservation.service}</Text>
            </View>
            {reservation.packageName && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Package:</Text>
                <Chip style={styles.packageChip}>{reservation.packageName}</Chip>
              </View>
            )}
            {reservation.equipment && Array.isArray(reservation.equipment) && reservation.equipment.length > 0 && (
              <View style={styles.equipmentContainer}>
                <Text style={styles.detailLabel}>Equipment:</Text>
                <View style={styles.equipmentList}>
                  {reservation.equipment.map((eq, index) => (
                    <Chip key={index} style={styles.equipmentChip} textStyle={styles.equipmentChipText}>
                      {eq}
                    </Chip>
                  ))}
                </View>
              </View>
            )}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>{formatDate(reservation.date)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Time:</Text>
              <Text style={styles.detailValue}>{reservation.time}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Guests:</Text>
              <Text style={styles.detailValue}>{reservation.guests}</Text>
            </View>
            {reservation.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.detailLabel}>Special Notes:</Text>
                <Text style={styles.notesText}>{reservation.notes}</Text>
              </View>
            )}
          </View>

          <Divider style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Metadata</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Created:</Text>
              <Text style={styles.detailValue}>
                {formatDateTime(reservation.createdAt)}
              </Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.actionSection}>
            {reservation.status !== 'confirmed' && (
              <Button
                mode="contained"
                onPress={() => handleStatusChange('confirmed')}
                style={[styles.actionButton, styles.confirmButton]}
                contentStyle={styles.actionButtonContent}
              >
                Confirm Reservation
              </Button>
            )}

            {reservation.status !== 'cancelled' && (
              <Button
                mode="outlined"
                onPress={() => handleStatusChange('cancelled')}
                style={[styles.actionButton, styles.cancelButton]}
                contentStyle={styles.actionButtonContent}
              >
                Cancel Reservation
              </Button>
            )}

            <Button
              mode="contained"
              onPress={() =>
                navigation.navigate('EditReservation', {
                  reservationId: reservation.id,
                })
              }
              style={[styles.actionButton, styles.editButton]}
              contentStyle={styles.actionButtonContent}
            >
              Edit Reservation
            </Button>

            <Button
              mode="outlined"
              onPress={handleDelete}
              style={[styles.actionButton, styles.deleteButton]}
              contentStyle={styles.actionButtonContent}
              textColor={theme.colors.error}
            >
              Delete Reservation
            </Button>
          </View>
        </Card.Content>
      </Card>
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
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  statusChip: {
    height: 32,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  divider: {
    marginVertical: theme.spacing.md,
  },
  section: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    width: 100,
  },
  detailValue: {
    fontSize: 16,
    color: theme.colors.text,
    flex: 1,
  },
  notesContainer: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
  },
  notesText: {
    fontSize: 16,
    color: theme.colors.text,
    marginTop: theme.spacing.xs,
  },
  actionSection: {
    marginTop: theme.spacing.md,
  },
  actionButton: {
    marginBottom: theme.spacing.sm,
  },
  confirmButton: {
    backgroundColor: theme.colors.success,
  },
  cancelButton: {
    borderColor: theme.colors.error,
  },
  editButton: {
    backgroundColor: theme.colors.primary,
  },
  deleteButton: {
    borderColor: theme.colors.error,
  },
  actionButtonContent: {
    paddingVertical: theme.spacing.xs,
  },
  errorText: {
    fontSize: 18,
    color: theme.colors.error,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
  },
  packageChip: {
    backgroundColor: theme.colors.primary + '20',
    marginLeft: theme.spacing.sm,
  },
  equipmentContainer: {
    marginBottom: theme.spacing.sm,
  },
  equipmentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: theme.spacing.xs,
  },
  equipmentChip: {
    backgroundColor: theme.colors.accent + '20',
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  equipmentChipText: {
    fontSize: 12,
  },
});
