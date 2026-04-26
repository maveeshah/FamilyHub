import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Text } from 'react-native-paper';
import { View, StyleSheet } from 'react-native';

import { RootStackParamList, MainTabParamList } from '../types';

// Import screens
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import FinancesScreen from '../screens/finances/FinancesScreen';
import CoupleScreen from '../screens/intimacy/CoupleScreen';
import HealthScreen from '../screens/health/HealthScreen';
import LeaderboardScreen from '../screens/dashboard/LeaderboardScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TabBarIcon: React.FC<{ name: any; color: string; badge?: number }> = ({ 
  name, 
  color, 
  badge 
}) => (
  <View style={styles.iconContainer}>
    <Ionicons name={name} size={24} color={color} />
    {badge ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>
    ) : null}
  </View>
);

const MainTabs: React.FC = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => {
          let iconName: any;
          let badge: number | undefined;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Finances':
              iconName = focused ? 'wallet' : 'wallet-outline';
              break;
            case 'Couple':
              iconName = focused ? 'heart' : 'heart-outline';
              break;
            case 'Health':
              iconName = focused ? 'barbell' : 'barbell-outline';
              break;
            case 'Leaderboard':
              iconName = focused ? 'trophy' : 'trophy-outline';
              break;
          }

          return <TabBarIcon name={iconName} color={color} badge={badge} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen 
        name="Finances" 
        component={FinancesScreen}
        options={{ tabBarLabel: 'Money' }}
      />
      <Tab.Screen 
        name="Couple" 
        component={CoupleScreen}
        options={{ tabBarLabel: 'Us' }}
      />
      <Tab.Screen 
        name="Health" 
        component={HealthScreen}
        options={{ tabBarLabel: 'Health' }}
      />
      <Tab.Screen 
        name="Leaderboard" 
        component={LeaderboardScreen}
        options={{ tabBarLabel: 'Score' }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} />
        {/* Add more screens here as needed */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -8,
    backgroundColor: '#FF4081',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tabBar: {
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabBarLabel: {
    fontSize: 12,
    marginTop: 4,
  },
});

export default AppNavigator;
