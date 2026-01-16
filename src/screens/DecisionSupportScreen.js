import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Text,
  Chip,
  Divider,
  List,
  IconButton,
} from 'react-native-paper';
import { useDecisionSupport } from '../context/DecisionSupportContext';
import { theme } from '../theme/theme';

export default function DecisionSupportScreen() {
  const { analytics, recommendations, getRevenueForecast, getOptimalPricing, loading } =
    useDecisionSupport();

  if (loading || !analytics) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  const forecast = getRevenueForecast();
  const pricing = getOptimalPricing();

  const getRecommendationColor = (type) => {
    switch (type) {
      case 'error':
        return theme.colors.error;
      case 'warning':
        return theme.colors.warning;
      case 'success':
        return theme.colors.success;
      default:
        return theme.colors.primary;
    }
  };

  const getRecommendationIcon = (type) => {
    switch (type) {
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert';
      case 'success':
        return 'check-circle';
      default:
        return 'information';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.headerTitle}>Decision Support System</Title>
        <Paragraph style={styles.headerSubtitle}>
          Analytics & Insights for Better Decisions
        </Paragraph>
      </View>

      {/* Key Metrics */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Key Performance Indicators</Title>
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{analytics.totalReservations}</Text>
              <Text style={styles.metricLabel}>Total Reservations</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{analytics.confirmedReservations}</Text>
              <Text style={styles.metricLabel}>Confirmed</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{analytics.pendingReservations}</Text>
              <Text style={styles.metricLabel}>Pending</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{analytics.confirmationRate}%</Text>
              <Text style={styles.metricLabel}>Confirmation Rate</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Revenue Analytics */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Revenue Analytics</Title>
          <View style={styles.revenueContainer}>
            <View style={styles.revenueItem}>
              <Text style={styles.revenueLabel}>Total Revenue</Text>
              <Text style={styles.revenueValue}>₱{analytics.revenue.toLocaleString()}</Text>
            </View>
            {forecast && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.revenueItem}>
                  <Text style={styles.revenueLabel}>3-Month Forecast</Text>
                  <Text style={styles.revenueValue}>
                    ₱{(forecast.forecast * forecast.growth).toLocaleString()}
                  </Text>
                </View>
              </>
            )}
          </View>
        </Card.Content>
      </Card>

      {/* Business Insights */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Business Insights</Title>
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>Most Popular Service:</Text>
            <Chip style={styles.insightChip}>{analytics.mostPopularService}</Chip>
          </View>
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>Peak Time:</Text>
            <Chip style={styles.insightChip}>{analytics.peakTime}</Chip>
          </View>
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>Most Popular Package:</Text>
            <Chip style={styles.insightChip}>{analytics.mostPopularPackage}</Chip>
          </View>
          <View style={styles.insightItem}>
            <Text style={styles.insightLabel}>Average Guests:</Text>
            <Chip style={styles.insightChip}>{analytics.avgGuests}</Chip>
          </View>
        </Card.Content>
      </Card>

      {/* Equipment Usage */}
      {Object.keys(analytics.equipmentUsage).length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Equipment Usage</Title>
            {Object.entries(analytics.equipmentUsage)
              .sort((a, b) => b[1] - a[1])
              .map(([equipment, count]) => (
                <View key={equipment} style={styles.equipmentRow}>
                  <Text style={styles.equipmentName}>{equipment}</Text>
                  <View style={styles.equipmentBarContainer}>
                    <View
                      style={[
                        styles.equipmentBar,
                        { width: `${(count / Math.max(...Object.values(analytics.equipmentUsage))) * 100}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.equipmentCount}>{count}</Text>
                </View>
              ))}
          </Card.Content>
        </Card>
      )}

      {/* Monthly Trends */}
      {Object.keys(analytics.monthlyData).length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Monthly Trends</Title>
            {Object.entries(analytics.monthlyData)
              .sort((a, b) => {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                return months.indexOf(a[0]) - months.indexOf(b[0]);
              })
              .map(([month, count]) => (
                <View key={month} style={styles.monthRow}>
                  <Text style={styles.monthName}>{month}</Text>
                  <View style={styles.monthBarContainer}>
                    <View
                      style={[
                        styles.monthBar,
                        { width: `${(count / Math.max(...Object.values(analytics.monthlyData))) * 100}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.monthCount}>{count}</Text>
                </View>
              ))}
          </Card.Content>
        </Card>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Recommendations</Title>
            {recommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationItem}>
                <View style={styles.recommendationHeader}>
                  <IconButton
                    icon={getRecommendationIcon(rec.type)}
                    iconColor={getRecommendationColor(rec.type)}
                    size={20}
                  />
                  <View style={styles.recommendationContent}>
                    <Text style={styles.recommendationTitle}>{rec.title}</Text>
                    <Text style={styles.recommendationMessage}>{rec.message}</Text>
                  </View>
                </View>
                <Chip
                  style={[
                    styles.priorityChip,
                    { backgroundColor: getRecommendationColor(rec.type) + '20' },
                  ]}
                  textStyle={{ color: getRecommendationColor(rec.type), fontSize: 10 }}
                >
                  {rec.priority.toUpperCase()} PRIORITY
                </Chip>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Pricing Recommendations */}
      {pricing && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Pricing Strategy</Title>
            <Paragraph style={styles.pricingText}>{pricing.suggestion}</Paragraph>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: theme.spacing.xl,
    color: theme.colors.textSecondary,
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
  card: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: theme.spacing.md,
    color: theme.colors.text,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  metricLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  revenueContainer: {
    marginTop: theme.spacing.sm,
  },
  revenueItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  revenueLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  revenueValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  divider: {
    marginVertical: theme.spacing.sm,
  },
  insightItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  insightLabel: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  insightChip: {
    backgroundColor: theme.colors.primary + '20',
  },
  equipmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  equipmentName: {
    fontSize: 14,
    color: theme.colors.text,
    width: 120,
  },
  equipmentBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 4,
    marginHorizontal: theme.spacing.sm,
    overflow: 'hidden',
  },
  equipmentBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  equipmentCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    width: 30,
    textAlign: 'right',
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  monthName: {
    fontSize: 14,
    color: theme.colors.text,
    width: 40,
  },
  monthBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 4,
    marginHorizontal: theme.spacing.sm,
    overflow: 'hidden',
  },
  monthBar: {
    height: '100%',
    backgroundColor: theme.colors.accent,
    borderRadius: 4,
  },
  monthCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    width: 30,
    textAlign: 'right',
  },
  recommendationItem: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  recommendationMessage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  priorityChip: {
    marginTop: theme.spacing.sm,
    alignSelf: 'flex-start',
  },
  pricingText: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
});
