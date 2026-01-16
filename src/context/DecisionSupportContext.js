import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { useReservations } from './ReservationContext';

const DecisionSupportContext = createContext();

export const useDecisionSupport = () => {
  const context = useContext(DecisionSupportContext);
  if (!context) {
    throw new Error('useDecisionSupport must be used within DecisionSupportProvider');
  }
  return context;
};

export const DecisionSupportProvider = ({ children }) => {
  const { reservations } = useReservations();
  const [analytics, setAnalytics] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (reservations.length > 0) {
      calculateAnalytics();
      generateRecommendations();
    } else {
      setLoading(false);
    }
  }, [reservations]);

  const calculateAnalytics = () => {
    const totalReservations = reservations.length;
    const confirmedReservations = reservations.filter((r) => r.status === 'confirmed').length;
    const pendingReservations = reservations.filter((r) => r.status === 'pending').length;
    const cancelledReservations = reservations.filter((r) => r.status === 'cancelled').length;

    // Calculate revenue (if packages have prices)
    const revenue = reservations
      .filter((r) => r.status === 'confirmed')
      .reduce((sum, r) => {
        const packagePrice = getPackagePrice(r.package);
        return sum + packagePrice;
      }, 0);

    // Service popularity
    const serviceCounts = {};
    reservations.forEach((r) => {
      serviceCounts[r.service] = (serviceCounts[r.service] || 0) + 1;
    });
    const mostPopularService = Object.entries(serviceCounts).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0] || 'N/A';

    // Peak times
    const timeSlots = {};
    reservations.forEach((r) => {
      const hour = parseInt(r.time.split(':')[0]);
      const slot = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
      timeSlots[slot] = (timeSlots[slot] || 0) + 1;
    });
    const peakTime = Object.entries(timeSlots).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    // Average guests per reservation
    const totalGuests = reservations.reduce((sum, r) => sum + (r.guests || 0), 0);
    const avgGuests = totalReservations > 0 ? (totalGuests / totalReservations).toFixed(1) : 0;

    // Monthly trends
    const monthlyData = {};
    reservations.forEach((r) => {
      const month = new Date(r.date).toLocaleString('default', { month: 'short' });
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    // Equipment usage
    const equipmentUsage = {};
    reservations.forEach((r) => {
      if (r.equipment && Array.isArray(r.equipment)) {
        r.equipment.forEach((eq) => {
          equipmentUsage[eq] = (equipmentUsage[eq] || 0) + 1;
        });
      }
    });

    // Package popularity
    const packageCounts = {};
    reservations.forEach((r) => {
      const pkg = r.packageName || 'Custom';
      packageCounts[pkg] = (packageCounts[pkg] || 0) + 1;
    });
    const mostPopularPackage = Object.entries(packageCounts).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0] || 'N/A';

    setAnalytics({
      totalReservations,
      confirmedReservations,
      pendingReservations,
      cancelledReservations,
      revenue,
      mostPopularService,
      peakTime,
      avgGuests,
      monthlyData,
      equipmentUsage,
      mostPopularPackage,
      confirmationRate: totalReservations > 0 
        ? ((confirmedReservations / totalReservations) * 100).toFixed(1) 
        : 0,
      cancellationRate: totalReservations > 0 
        ? ((cancelledReservations / totalReservations) * 100).toFixed(1) 
        : 0,
    });
    setLoading(false);
  };

  const getPackagePrice = (packageId) => {
    const prices = {
      basic: 500,
      premium: 1200,
      deluxe: 2500,
      custom: 800, // Average custom package
    };
    return prices[packageId] || 0;
  };

  const generateRecommendations = () => {
    const recs = [];

    // Check for pending reservations that need attention
    const pendingCount = reservations.filter((r) => r.status === 'pending').length;
    if (pendingCount > 5) {
      recs.push({
        type: 'warning',
        title: 'High Pending Reservations',
        message: `You have ${pendingCount} pending reservations. Consider reviewing and confirming them soon.`,
        priority: 'high',
      });
    }

    // Check for cancellation rate
    const cancelledCount = reservations.filter((r) => r.status === 'cancelled').length;
    const cancellationRate = reservations.length > 0 
      ? (cancelledCount / reservations.length) * 100 
      : 0;
    
    if (cancellationRate > 20) {
      recs.push({
        type: 'error',
        title: 'High Cancellation Rate',
        message: `Your cancellation rate is ${cancellationRate.toFixed(1)}%. Consider reviewing your booking process.`,
        priority: 'high',
      });
    }

    // Peak time recommendation
    const timeSlots = {};
    reservations.forEach((r) => {
      const hour = parseInt(r.time.split(':')[0]);
      const slot = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';
      timeSlots[slot] = (timeSlots[slot] || 0) + 1;
    });
    const peakTime = Object.entries(timeSlots).sort((a, b) => b[1] - a[1])[0]?.[0];
    
    if (peakTime) {
      recs.push({
        type: 'info',
        title: 'Peak Time Optimization',
        message: `${peakTime} is your busiest time. Consider offering special packages or promotions during off-peak hours.`,
        priority: 'medium',
      });
    }

    // Equipment recommendation
    const equipmentUsage = {};
    reservations.forEach((r) => {
      if (r.equipment && Array.isArray(r.equipment)) {
        r.equipment.forEach((eq) => {
          equipmentUsage[eq] = (equipmentUsage[eq] || 0) + 1;
        });
      }
    });
    const mostUsedEquipment = Object.entries(equipmentUsage).sort((a, b) => b[1] - a[1])[0]?.[0];
    
    if (mostUsedEquipment) {
      recs.push({
        type: 'success',
        title: 'Equipment Investment',
        message: `${mostUsedEquipment} is frequently requested. Consider maintaining extra inventory.`,
        priority: 'low',
      });
    }

    // Service recommendation
    const serviceCounts = {};
    reservations.forEach((r) => {
      serviceCounts[r.service] = (serviceCounts[r.service] || 0) + 1;
    });
    const leastPopularService = Object.entries(serviceCounts).sort((a, b) => a[1] - b[1])[0]?.[0];
    
    if (leastPopularService && reservations.length > 10) {
      recs.push({
        type: 'info',
        title: 'Service Promotion',
        message: `${leastPopularService} has lower bookings. Consider promoting it with special offers.`,
        priority: 'medium',
      });
    }

    setRecommendations(recs);
  };

  const getRevenueForecast = (months = 3) => {
    if (!analytics) return null;
    
    const avgMonthlyRevenue = analytics.revenue / Math.max(1, Object.keys(analytics.monthlyData).length);
    return {
      current: analytics.revenue,
      forecast: avgMonthlyRevenue * months,
      growth: analytics.confirmationRate > 70 ? 1.15 : 1.0, // 15% growth if confirmation rate is good
    };
  };

  const getOptimalPricing = () => {
    if (!analytics) return null;
    
    const packageCounts = {};
    reservations.forEach((r) => {
      const pkg = r.package || 'custom';
      packageCounts[pkg] = (packageCounts[pkg] || 0) + 1;
    });
    
    const mostPopular = Object.entries(packageCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    
    return {
      recommended: mostPopular,
      suggestion: mostPopular === 'basic' 
        ? 'Consider promoting premium packages for higher revenue'
        : mostPopular === 'premium'
        ? 'Premium packages are popular. Consider introducing a mid-tier option.'
        : 'Current package distribution looks balanced.',
    };
  };

  const value = {
    analytics,
    recommendations,
    loading,
    getRevenueForecast,
    getOptimalPricing,
    refreshAnalytics: calculateAnalytics,
  };

  return (
    <DecisionSupportContext.Provider value={value}>
      {children}
    </DecisionSupportContext.Provider>
  );
};
