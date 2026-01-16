import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, FlatList } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Text,
  Chip,
  Searchbar,
  Button,
  TextInput,
  Dialog,
  Portal,
} from 'react-native-paper';
import { useReservations } from '../context/ReservationContext';
import { theme } from '../theme/theme';

const EQUIPMENT_TYPES = [
  'Sound System',
  'Projector & Screen',
  'Lighting Setup',
  'Stage & Platform',
  'Tables & Chairs',
  'Decorations',
  'Catering Equipment',
  'Photography Setup',
];

export default function EquipmentManagementScreen() {
  const { reservations } = useReservations();
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  // Calculate equipment usage from reservations
  const equipmentUsage = {};
  reservations.forEach((reservation) => {
    if (reservation.equipment && Array.isArray(reservation.equipment)) {
      reservation.equipment.forEach((eq) => {
        if (!equipmentUsage[eq]) {
          equipmentUsage[eq] = {
            name: eq,
            totalBookings: 0,
            upcomingBookings: 0,
            status: 'available', // In a real app, this would come from inventory DB
          };
        }
        equipmentUsage[eq].totalBookings++;
        
        // Check if booking is upcoming
        const bookingDate = new Date(reservation.date);
        const today = new Date();
        if (bookingDate >= today && reservation.status === 'confirmed') {
          equipmentUsage[eq].upcomingBookings++;
        }
      });
    }
  });

  // Add all equipment types with default values
  EQUIPMENT_TYPES.forEach((eq) => {
    if (!equipmentUsage[eq]) {
      equipmentUsage[eq] = {
        name: eq,
        totalBookings: 0,
        upcomingBookings: 0,
        status: 'available',
      };
    }
  });

  const equipmentList = Object.values(equipmentUsage).filter((eq) =>
    eq.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return theme.colors.success;
      case 'in-use':
        return theme.colors.warning;
      case 'maintenance':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const handleEquipmentPress = (equipment) => {
    setSelectedEquipment(equipment);
    setDialogVisible(true);
  };

  const renderEquipmentItem = ({ item }) => (
    <Card style={styles.card} onPress={() => handleEquipmentPress(item)}>
      <Card.Content>
        <View style={styles.equipmentHeader}>
          <View style={styles.equipmentInfo}>
            <Title style={styles.equipmentName}>{item.name}</Title>
            <Chip
              style={[styles.statusChip, { backgroundColor: getStatusColor(item.status) + '20' }]}
              textStyle={{ color: getStatusColor(item.status) }}
            >
              {item.status}
            </Chip>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.totalBookings}</Text>
            <Text style={styles.statLabel}>Total Bookings</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.upcomingBookings}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.headerTitle}>Equipment Management</Title>
        <Paragraph style={styles.headerSubtitle}>
          Track and manage party equipment inventory
        </Paragraph>
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search equipment..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      <View style={styles.summaryContainer}>
        <Card style={styles.summaryCard}>
          <Card.Content>
            <Text style={styles.summaryValue}>{equipmentList.length}</Text>
            <Text style={styles.summaryLabel}>Equipment Types</Text>
          </Card.Content>
        </Card>
        <Card style={styles.summaryCard}>
          <Card.Content>
            <Text style={styles.summaryValue}>
              {equipmentList.filter((e) => e.status === 'available').length}
            </Text>
            <Text style={styles.summaryLabel}>Available</Text>
          </Card.Content>
        </Card>
        <Card style={styles.summaryCard}>
          <Card.Content>
            <Text style={styles.summaryValue}>
              {equipmentList.reduce((sum, e) => sum + e.upcomingBookings, 0)}
            </Text>
            <Text style={styles.summaryLabel}>Upcoming Uses</Text>
          </Card.Content>
        </Card>
      </View>

      {equipmentList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No equipment found</Text>
        </View>
      ) : (
        <FlatList
          data={equipmentList}
          renderItem={renderEquipmentItem}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.listContent}
        />
      )}

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Equipment Details</Dialog.Title>
          <Dialog.Content>
            {selectedEquipment && (
              <>
                <View style={styles.dialogRow}>
                  <Text style={styles.dialogLabel}>Name:</Text>
                  <Text style={styles.dialogValue}>{selectedEquipment.name}</Text>
                </View>
                <View style={styles.dialogRow}>
                  <Text style={styles.dialogLabel}>Status:</Text>
                  <Chip
                    style={[
                      styles.dialogChip,
                      { backgroundColor: getStatusColor(selectedEquipment.status) + '20' },
                    ]}
                    textStyle={{ color: getStatusColor(selectedEquipment.status) }}
                  >
                    {selectedEquipment.status}
                  </Chip>
                </View>
                <View style={styles.dialogRow}>
                  <Text style={styles.dialogLabel}>Total Bookings:</Text>
                  <Text style={styles.dialogValue}>{selectedEquipment.totalBookings}</Text>
                </View>
                <View style={styles.dialogRow}>
                  <Text style={styles.dialogLabel}>Upcoming Bookings:</Text>
                  <Text style={styles.dialogValue}>{selectedEquipment.upcomingBookings}</Text>
                </View>
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  searchContainer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  searchbar: {
    elevation: 2,
  },
  summaryContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
  },
  listContent: {
    padding: theme.spacing.md,
  },
  card: {
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    elevation: 2,
  },
  equipmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  equipmentInfo: {
    flex: 1,
  },
  equipmentName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xs,
  },
  statusChip: {
    alignSelf: 'flex-start',
    height: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.background,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  dialogRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  dialogLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  dialogValue: {
    fontSize: 16,
    color: theme.colors.text,
  },
  dialogChip: {
    height: 28,
  },
});
