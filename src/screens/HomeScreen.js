import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { isWeb, getMaxWidth } from '../utils/responsive';
import { Card, Title, Paragraph, Button, Text, Chip } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useReservations } from '../context/ReservationContext';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme/theme';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { reservations, getReservationsByStatus } = useReservations();
  const { user, logout, isStaff } = useAuth();
  
  const pendingReservations = getReservationsByStatus('pending');
  const confirmedReservations = getReservationsByStatus('confirmed');
  const today = new Date().toISOString().split('T')[0];
  const todayReservations = reservations.filter((res) => res.date === today);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.contentWrapper}>
        <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.userInfo}>
            <Title style={styles.title}>Welcome, {user?.name || 'User'}</Title>
            <Chip
              style={[
                styles.roleChip,
                { backgroundColor: isStaff ? theme.colors.primary : theme.colors.accent },
              ]}
              textStyle={styles.roleChipText}
            >
              {user?.role?.toUpperCase() || 'CUSTOMER'}
            </Chip>
          </View>
          <Button
            mode="outlined"
            onPress={logout}
            style={styles.logoutButton}
            textColor="#FFFFFF"
            icon="logout"
          >
            Logout
          </Button>
        </View>
        <Paragraph style={styles.subtitle}>
          Manage your bookings and reservations
        </Paragraph>
      </View>

      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statNumber}>{reservations.length}</Title>
            <Paragraph style={styles.statLabel}>Total Reservations</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statNumber}>{todayReservations.length}</Title>
            <Paragraph style={styles.statLabel}>Today's Reservations</Paragraph>
          </Card.Content>
        </Card>
      </View>

      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statNumber}>{pendingReservations.length}</Title>
            <Paragraph style={styles.statLabel}>Pending</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Title style={styles.statNumber}>{confirmedReservations.length}</Title>
            <Paragraph style={styles.statLabel}>Confirmed</Paragraph>
          </Card.Content>
        </Card>
      </View>

      <Card style={styles.actionCard}>
        <Card.Content>
          <Title>Quick Actions</Title>
          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('BookingTab')}
              style={styles.button}
            >
              New Reservation
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('ReservationsTab')}
              style={styles.button}
            >
              View My Bookings
            </Button>
            {isStaff && (
              <>
                <Button
                  mode="outlined"
                  onPress={() => navigation.navigate('ManagementTab')}
                  style={styles.button}
                >
                  Manage All Reservations
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => navigation.navigate('DecisionSupport')}
                  style={styles.button}
                >
                  View Analytics & Insights
                </Button>
              </>
            )}
          </View>
        </Card.Content>
      </Card>

      {todayReservations.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title>Today's Reservations</Title>
            {todayReservations.slice(0, 3).map((reservation) => (
              <View key={reservation.id} style={styles.reservationItem}>
                <Text style={styles.reservationTime}>{reservation.time}</Text>
                <View style={styles.reservationDetails}>
                  <Text style={styles.reservationName}>{reservation.customerName}</Text>
                  <Text style={styles.reservationService}>
                    {reservation.service} • {reservation.guests} guests
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(reservation.status) },
                  ]}
                >
                  <Text style={styles.statusText}>{reservation.status}</Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}
      </View>
    </ScrollView>
  );
}

function getStatusColor(status) {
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
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentWrapper: {
    width: '100%',
    alignSelf: 'center',
    ...(isWeb && { maxWidth: getMaxWidth() }),
  },
  header: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  userInfo: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xs,
  },
  roleChip: {
    alignSelf: 'flex-start',
    height: 24,
  },
  roleChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  logoutButton: {
    borderColor: '#FFFFFF',
    marginLeft: theme.spacing.md,
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: theme.spacing.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
  },
  statLabel: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
  actionCard: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  buttonContainer: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  button: {
    marginVertical: theme.spacing.xs,
  },
  card: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  reservationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.background,
  },
  reservationTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.primary,
    width: 60,
  },
  reservationDetails: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  reservationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  reservationService: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
