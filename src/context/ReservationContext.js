import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { useAuth } from './AuthContext';

const ReservationContext = createContext();

export const useReservations = () => {
  const context = useContext(ReservationContext);
  if (!context) {
    throw new Error('useReservations must be used within ReservationProvider');
  }
  return context;
};

// Helper function to map database fields (snake_case) to frontend format (camelCase)
const mapReservationFromDB = (dbReservation) => {
  return {
    id: dbReservation.id,
    userId: dbReservation.user_id,
    customerName: dbReservation.customer_name,
    customerEmail: dbReservation.customer_email,
    customerPhone: dbReservation.customer_phone,
    service: dbReservation.service,
    package: dbReservation.package || null,
    packageName: dbReservation.package_name || null,
    equipment: dbReservation.equipment ? (typeof dbReservation.equipment === 'string' ? JSON.parse(dbReservation.equipment) : dbReservation.equipment) : [],
    date: dbReservation.date,
    time: dbReservation.time,
    guests: dbReservation.guests,
    status: dbReservation.status,
    notes: dbReservation.notes || '',
    createdAt: dbReservation.created_at,
    updatedAt: dbReservation.updated_at,
  };
};

// Helper function to map frontend format (camelCase) to database fields (snake_case)
const mapReservationToDB = (reservation) => {
  return {
    customer_name: reservation.customerName,
    customer_email: reservation.customerEmail,
    customer_phone: reservation.customerPhone,
    service: reservation.service,
    package: reservation.package || null,
    package_name: reservation.packageName || null,
    equipment: reservation.equipment && Array.isArray(reservation.equipment) ? JSON.stringify(reservation.equipment) : null,
    date: reservation.date,
    time: reservation.time,
    guests: reservation.guests,
    status: reservation.status || 'pending',
    notes: reservation.notes || '',
  };
};

export const ReservationProvider = ({ children }) => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadReservations();

      // Subscribe to reservation changes
      const subscription = supabase
        .channel('reservations_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'reservations' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              setReservations((prev) => [...prev, mapReservationFromDB(payload.new)]);
            } else if (payload.eventType === 'UPDATE') {
              setReservations((prev) =>
                prev.map((res) =>
                  res.id === payload.new.id ? mapReservationFromDB(payload.new) : res
                )
              );
            } else if (payload.eventType === 'DELETE') {
              setReservations((prev) => prev.filter((res) => res.id !== payload.old.id));
            }
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    } else {
      setReservations([]);
      setLoading(false);
    }
  }, [user]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('reservations')
        .select('*')
        .order('created_at', { ascending: false });

      // If user is customer, only show their reservations
      if (user?.role === 'customer') {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;

      setReservations((data || []).map(mapReservationFromDB));
    } catch (error) {
      console.error('Error loading reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const addReservation = async (reservation) => {
    try {
      const dbReservation = mapReservationToDB(reservation);
      dbReservation.user_id = user.id;

      const { data, error } = await supabase
        .from('reservations')
        .insert([dbReservation])
        .select()
        .single();

      if (error) throw error;

      return mapReservationFromDB(data);
    } catch (error) {
      console.error('Error adding reservation:', error);
      throw error;
    }
  };

  const updateReservation = async (id, updates) => {
    try {
      const updateData = {};
      if (updates.customerName !== undefined) updateData.customer_name = updates.customerName;
      if (updates.customerEmail !== undefined) updateData.customer_email = updates.customerEmail;
      if (updates.customerPhone !== undefined) updateData.customer_phone = updates.customerPhone;
      if (updates.service !== undefined) updateData.service = updates.service;
      if (updates.package !== undefined) updateData.package = updates.package;
      if (updates.packageName !== undefined) updateData.package_name = updates.packageName;
      if (updates.equipment !== undefined) updateData.equipment = Array.isArray(updates.equipment) ? JSON.stringify(updates.equipment) : updates.equipment;
      if (updates.date !== undefined) updateData.date = updates.date;
      if (updates.time !== undefined) updateData.time = updates.time;
      if (updates.guests !== undefined) updateData.guests = updates.guests;
      if (updates.status !== undefined) updateData.status = updates.status;
      if (updates.notes !== undefined) updateData.notes = updates.notes;

      const { data, error } = await supabase
        .from('reservations')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      return mapReservationFromDB(data);
    } catch (error) {
      console.error('Error updating reservation:', error);
      throw error;
    }
  };

  const deleteReservation = async (id) => {
    try {
      const { error } = await supabase.from('reservations').delete().eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting reservation:', error);
      throw error;
    }
  };

  const getReservationById = (id) => {
    return reservations.find((res) => res.id === id);
  };

  const getReservationsByDate = (date) => {
    return reservations.filter((res) => res.date === date);
  };

  const getReservationsByStatus = (status) => {
    return reservations.filter((res) => res.status === status);
  };

  const value = {
    reservations,
    loading,
    addReservation,
    updateReservation,
    deleteReservation,
    getReservationById,
    getReservationsByDate,
    getReservationsByStatus,
  };

  return (
    <ReservationContext.Provider value={value}>
      {children}
    </ReservationContext.Provider>
  );
};
