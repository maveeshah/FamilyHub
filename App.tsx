import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FamilyProvider, useFamily } from './src/context/FamilyContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useAppTheme } from './src/components/foundation/ThemeProvider';
import { BiometricProvider, AppLock } from './src/security';
import { SyncProvider } from './src/sync';

// Import actual screens
import DashboardScreen from './src/screens/dashboard/DashboardScreen';
import FinancesScreen from './src/screens/finances/FinancesScreen';
import CoupleScreen from './src/screens/intimacy/CoupleScreen';
import HealthScreen from './src/screens/health/HealthScreen';
import LeaderboardScreen from './src/screens/dashboard/LeaderboardScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import FamilySetupScreen from './src/screens/auth/FamilySetupScreen';

// Simple Tab Navigation with themed colors
const TabBar = ({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) => {
  const { theme } = useAppTheme();
  
  return (
    <View style={[styles.tabBar, { 
      backgroundColor: theme.colors.surface,
      borderTopColor: theme.colors.outline,
    }]}>
      {['Home', 'Money', 'Us', 'Health', 'Score'].map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && { borderTopColor: theme.colors.primary }]}
          onPress={() => setActiveTab(tab)}
        >
          <Text style={[styles.tabText, { color: theme.colors.onSurfaceVariant }, 
            activeTab === tab && { color: theme.colors.primary, fontWeight: '600' }
          ]}>{tab}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// Loading Screen with themed colors
const LoadingScreen: React.FC = () => {
  const { theme } = useAppTheme();
  
  return (
    <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>Loading...</Text>
    </View>
  );
};

// Main App Content
const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Home');
  const { isAuthenticated, isLoading, hasCompletedSetup } = useAuth();
  const { family } = useFamily();

  // Show loading screen while checking auth state
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Show family setup if authenticated but no family set up
  if (!hasCompletedSetup || !family) {
    return <FamilySetupScreen />;
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'Home': return <DashboardScreen />;
      case 'Money': return <FinancesScreen />;
      case 'Us': return <CoupleScreen />;
      case 'Health': return <HealthScreen />;
      case 'Score': return <LeaderboardScreen />;
      default: return <DashboardScreen />;
    }
  };

  return (
    <View style={styles.mainContainer}>
      <View style={styles.screenContainer}>
        {renderScreen()}
      </View>
      <TabBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </View>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FamilyProvider>
          <BiometricProvider enableAppLock={true}>
            <SyncProvider autoSync={true}>
              <AppLock>
                <AppContent />
              </AppLock>
            </SyncProvider>
          </BiometricProvider>
        </FamilyProvider>
      </AuthProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  screenContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '500',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    height: 60,
    paddingBottom: 8,
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  activeTab: {
    borderTopWidth: 2,
    borderTopColor: '#7C4DFF',
  },
  tabText: {
    fontSize: 12,
    color: '#666',
  },
  activeTabText: {
    color: '#7C4DFF',
    fontWeight: '600',
  },
});
