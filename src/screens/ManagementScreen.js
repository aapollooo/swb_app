import React, { useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Chip,
  Searchbar,
  Text,
  IconButton,
  Menu,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useReservations } from '../context/ReservationContext';
import { theme } from '../theme/theme';

export default function ManagementScreen() {
  const navigation = useNavigation();
  const { reservations, deleteReservation, updateReservation } = useReservations();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [menuVisible, setMenuVisible] = useState({});

  const filteredReservations = reservations.filter((reservation) => {
    const matchesSearch =
      reservation.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reservation.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reservation.service.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus =
      filterStatus === 'all' || reservation.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateReservation(id, { status: newStatus });
      setMenuVisible({ ...menuVisible, [id]: false });
    } catch (error) {
      console.error('Error updating status:', error);
      setMenuVisible({ ...menuVisible, [id]: false });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteReservation(id);
      setMenuVisible({ ...menuVisible, [id]: false });
    } catch (error) {
      console.error('Error deleting reservation:', error);
      setMenuVisible({ ...menuVisible, [id]: false });
    }
  };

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
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderReservation = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Title style={styles.customerName}>{item.customerName}</Title>
            <Paragraph style={styles.service}>{item.service}</Paragraph>
          </View>
          <View style={styles.cardHeaderRight}>
            <Chip
              style={[
                styles.statusChip,
                { backgroundColor: getStatusColor(item.status) },
              ]}
              textStyle={styles.statusText}
            >
              {item.status}
            </Chip>
            <Menu
              visible={menuVisible[item.id] || false}
              onDismiss={() => setMenuVisible({ ...menuVisible, [item.id]: false })}
              anchor={
                <IconButton
                  icon="dots-vertical"
                  size={20}
                  onPress={() =>
                    setMenuVisible({ ...menuVisible, [item.id]: true })
                  }
                />
              }
            >
              <Menu.Item
                onPress={() =>
                  navigation.navigate('ReservationDetail', {
                    reservationId: item.id,
                  })
                }
                title="View Details"
                leadingIcon="eye"
              />
              <Menu.Item
                onPress={() =>
                  navigation.navigate('EditReservation', {
                    reservationId: item.id,
                  })
                }
                title="Edit"
                leadingIcon="pencil"
              />
              <Menu.Item
                onPress={() => handleStatusChange(item.id, 'confirmed')}
                title="Confirm"
                leadingIcon="check"
                disabled={item.status === 'confirmed'}
              />
              <Menu.Item
                onPress={() => handleStatusChange(item.id, 'cancelled')}
                title="Cancel"
                leadingIcon="close"
                disabled={item.status === 'cancelled'}
              />
              <Menu.Item
                onPress={() => handleDelete(item.id)}
                title="Delete"
                leadingIcon="delete"
                titleStyle={{ color: theme.colors.error }}
              />
            </Menu>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Date:</Text>
          <Text style={styles.detailValue}>
            {formatDate(item.date)} at {item.time}
          </Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Guests:</Text>
          <Text style={styles.detailValue}>{item.guests}</Text>
        </View>

        {item.packageName && (
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Package:</Text>
            <Chip style={styles.packageChip}>{item.packageName}</Chip>
          </View>
        )}

        {item.equipment && Array.isArray(item.equipment) && item.equipment.length > 0 && (
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Equipment:</Text>
            <View style={styles.equipmentTags}>
              {item.equipment.slice(0, 3).map((eq, idx) => (
                <Chip key={idx} style={styles.equipmentTag} textStyle={styles.equipmentTagText}>
                  {eq}
                </Chip>
              ))}
              {item.equipment.length > 3 && (
                <Text style={styles.moreEquipment}>+{item.equipment.length - 3} more</Text>
              )}
            </View>
          </View>
        )}

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Contact:</Text>
          <Text style={styles.detailValue}>{item.customerEmail}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Phone:</Text>
          <Text style={styles.detailValue}>{item.customerPhone}</Text>
        </View>

        {item.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notesText}>{item.notes}</Text>
          </View>
        )}

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              item.status === 'confirmed' && styles.actionButtonDisabled,
            ]}
            onPress={() => handleStatusChange(item.id, 'confirmed')}
            disabled={item.status === 'confirmed'}
          >
            <Text
              style={[
                styles.actionButtonText,
                item.status === 'confirmed' && styles.actionButtonTextDisabled,
              ]}
            >
              Confirm
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.actionButtonSecondary,
              item.status === 'cancelled' && styles.actionButtonDisabled,
            ]}
            onPress={() => handleStatusChange(item.id, 'cancelled')}
            disabled={item.status === 'cancelled'}
          >
            <Text
              style={[
                styles.actionButtonText,
                styles.actionButtonTextSecondary,
                item.status === 'cancelled' && styles.actionButtonTextDisabled,
              ]}
            >
              Cancel
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonEdit]}
            onPress={() =>
              navigation.navigate('EditReservation', {
                reservationId: item.id,
              })
            }
          >
            <Text style={[styles.actionButtonText, styles.actionButtonTextEdit]}>
              Edit
            </Text>
          </TouchableOpacity>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search reservations..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      <View style={styles.filterContainer}>
        {['all', 'pending', 'confirmed', 'cancelled'].map((status) => (
          <Chip
            key={status}
            selected={filterStatus === status}
            onPress={() => setFilterStatus(status)}
            style={styles.filterChip}
            mode={filterStatus === status ? 'flat' : 'outlined'}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Chip>
        ))}
      </View>

      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Total: {filteredReservations.length} reservations
        </Text>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('EquipmentManagement')}
          style={styles.equipmentButton}
          icon="package-variant"
        >
          Equipment Management
        </Button>
      </View>

      {filteredReservations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No reservations found</Text>
        </View>
      ) : (
        <FlatList
          data={filteredReservations}
          renderItem={renderReservation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  searchContainer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  searchbar: {
    elevation: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
  },
  filterChip: {
    marginRight: theme.spacing.xs,
  },
  statsBar: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  equipmentButton: {
    backgroundColor: theme.colors.accent,
  },
  listContent: {
    padding: theme.spacing.md,
  },
  card: {
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  cardHeaderLeft: {
    flex: 1,
  },
  cardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: theme.spacing.xs,
  },
  service: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  statusChip: {
    height: 28,
    marginRight: theme.spacing.xs,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.xs,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  notesContainer: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.sm,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  notesText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.success,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  actionButtonSecondary: {
    backgroundColor: theme.colors.error,
  },
  actionButtonEdit: {
    backgroundColor: theme.colors.primary,
  },
  actionButtonDisabled: {
    backgroundColor: theme.colors.background,
    opacity: 0.5,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonTextSecondary: {
    color: '#FFFFFF',
  },
  actionButtonTextEdit: {
    color: '#FFFFFF',
  },
  actionButtonTextDisabled: {
    color: theme.colors.textSecondary,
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
  packageChip: {
    backgroundColor: theme.colors.primary + '20',
    height: 24,
  },
  equipmentTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    alignItems: 'center',
  },
  equipmentTag: {
    backgroundColor: theme.colors.accent + '20',
    height: 24,
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  equipmentTagText: {
    fontSize: 10,
  },
  moreEquipment: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
});
