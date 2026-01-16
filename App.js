import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ReservationProvider } from './src/context/ReservationContext';
import { DecisionSupportProvider } from './src/context/DecisionSupportContext';
import { theme } from './src/theme/theme';

// Auth Screens
import LandingScreen from './src/screens/LandingScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

// App Screens
import HomeScreen from './src/screens/HomeScreen';
import BookingScreen from './src/screens/BookingScreen';
import ReservationsScreen from './src/screens/ReservationsScreen';
import ManagementScreen from './src/screens/ManagementScreen';
import ReservationDetailScreen from './src/screens/ReservationDetailScreen';
import EditReservationScreen from './src/screens/EditReservationScreen';
import DecisionSupportScreen from './src/screens/DecisionSupportScreen';
import EquipmentManagementScreen from './src/screens/EquipmentManagementScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function BookingStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Booking" 
        component={BookingScreen}
        options={{ title: 'New Reservation' }}
      />
    </Stack.Navigator>
  );
}

function ReservationsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ReservationsList" 
        component={ReservationsScreen}
        options={{ title: 'My Reservations' }}
      />
      <Stack.Screen 
        name="ReservationDetail" 
        component={ReservationDetailScreen}
        options={{ title: 'Reservation Details' }}
      />
    </Stack.Navigator>
  );
}

function ManagementStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Management" 
        component={ManagementScreen}
        options={{ title: 'Manage Reservations' }}
      />
      <Stack.Screen 
        name="ReservationDetail" 
        component={ReservationDetailScreen}
        options={{ title: 'Reservation Details' }}
      />
      <Stack.Screen 
        name="EditReservation" 
        component={EditReservationScreen}
        options={{ title: 'Edit Reservation' }}
      />
      <Stack.Screen 
        name="EquipmentManagement" 
        component={EquipmentManagementScreen}
        options={{ title: 'Equipment Management' }}
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { isStaff } = useAuth();
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen 
        name="BookingTab" 
        component={BookingStack}
        options={{ title: 'Book' }}
      />
      <Tab.Screen 
        name="ReservationsTab" 
        component={ReservationsStack}
        options={{ title: 'My Bookings' }}
      />
      {isStaff && (
        <>
          <Tab.Screen 
            name="ManagementTab" 
            component={ManagementStack}
            options={{ title: 'Manage' }}
          />
          <Tab.Screen 
            name="DecisionSupport" 
            component={DecisionSupportScreen}
            options={{ title: 'Analytics' }}
          />
        </>
      )}
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Landing" component={LandingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function AppNavigator() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      {isAuthenticated ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <ReservationProvider>
          <DecisionSupportProvider>
            <AppNavigator />
          </DecisionSupportProvider>
        </ReservationProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
});
