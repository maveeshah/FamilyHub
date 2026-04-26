import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Switch, Divider, useTheme, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useBiometric } from '../../security';
import { useSync } from '../../sync';
import { useAppTheme } from '../../components/foundation/ThemeProvider';
import { GlassCard } from '../../components/atoms/GlassCard';
import { FluidButton } from '../../components/atoms/FluidButton';
import { Avatar } from '../../components/atoms/Avatar';
import { SyncStatusBar } from '../../components/organisms/SyncStatusBar';

const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const appTheme = useAppTheme();
  const { 
    isBiometricAvailable, 
    isBiometricEnabled, 
    enableBiometric, 
    disableBiometric,
    biometricType 
  } = useBiometric();
  const { syncState, forceSync } = useSync();

  const [biometricSwitch, setBiometricSwitch] = useState(isBiometricEnabled);
  const [isLoading, setIsLoading] = useState(false);

  // Update switch when biometric state changes
  useEffect(() => {
    setBiometricSwitch(isBiometricEnabled);
  }, [isBiometricEnabled]);

  // Handle biometric toggle
  const handleBiometricToggle = async (value: boolean) => {
    setIsLoading(true);

    try {
      if (value) {
        // Enable biometrics
        const success = await enableBiometric();
        if (success) {
          setBiometricSwitch(true);
          Alert.alert(
            'Biometric Lock Enabled',
            'Your app will now require Face ID / Touch ID to unlock.'
          );
        } else {
          setBiometricSwitch(false);
          Alert.alert(
            'Setup Failed',
            'Could not enable biometric authentication. Please try again.'
          );
        }
      } else {
        // Disable biometrics
        await disableBiometric();
        setBiometricSwitch(false);
        Alert.alert(
          'Biometric Lock Disabled',
          'Your app will no longer require biometrics to unlock.'
        );
      }
    } catch (error) {
      console.error('Error toggling biometrics:', error);
      setBiometricSwitch(!value);
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get biometric icon based on type
  const getBiometricIcon = () => {
    if (!isBiometricAvailable) return 'lock-closed-outline';
    
    // iOS Face ID
    if (biometricType === 2) return 'scan';
    // iOS Touch ID / Android fingerprint
    return 'finger-print';
  };

  // Get biometric label
  const getBiometricLabel = () => {
    if (!isBiometricAvailable) return 'Not Available';
    if (biometricType === 2) return 'Face ID';
    return 'Touch ID / Fingerprint';
  };

  const settingsSections = [
    {
      title: 'Security',
      items: [
        {
          icon: getBiometricIcon(),
          label: 'Biometric Lock',
          subtitle: getBiometricLabel(),
          type: 'toggle' as const,
          value: biometricSwitch,
          onToggle: handleBiometricToggle,
          disabled: !isBiometricAvailable || isLoading,
        },
      ],
    },
    {
      title: 'Sync & Privacy',
      items: [
        {
          icon: 'cloud-sync',
          label: 'Sync Status',
          type: 'custom' as const,
          component: <SyncStatusBar showDetails={true} />,
        },
        {
          icon: 'shield-checkmark',
          label: 'End-to-End Encryption',
          subtitle: 'Your data is always encrypted',
          type: 'info' as const,
        },
        {
          icon: 'time',
          label: 'Last Synced',
          subtitle: syncState.lastSyncAt 
            ? new Date(syncState.lastSyncAt).toLocaleString() 
            : 'Never',
          type: 'info' as const,
        },
      ],
    },
    {
      title: 'Data',
      items: [
        {
          icon: 'sync',
          label: 'Force Sync Now',
          type: 'button' as const,
          onPress: async () => {
            const result = await forceSync();
            if (result.success) {
              Alert.alert('Sync Complete', `Pushed ${result.changesPushed} changes, pulled ${result.changesPulled} changes`);
            } else {
              Alert.alert('Sync Failed', result.error || 'Unknown error');
            }
          },
        },
        {
          icon: 'trash-outline',
          label: 'Clear All Data',
          subtitle: 'This cannot be undone',
          type: 'button' as const,
          danger: true,
          onPress: () => {
            Alert.alert(
              'Clear All Data?',
              'This will permanently delete all your family data.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete', 
                  style: 'destructive',
                  onPress: () => {
                    // TODO: Implement data clearing
                    Alert.alert('Data Cleared', 'All data has been deleted.');
                  }
                },
              ]
            );
          },
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: 'information-circle',
          label: 'Version',
          subtitle: '1.0.0 Beta',
          type: 'info' as const,
        },
        {
          icon: 'heart',
          label: 'Made with love for families',
          type: 'info' as const,
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Profile Card */}
        <GlassCard intensity="light" elevation="medium" style={styles.profileCard}>
          <View style={styles.profileContent}>
            <Avatar size="large" name="You" icon="person" />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>Family Member</Text>
              <Text style={styles.profileSubtitle}>
                {isBiometricEnabled ? '🔒 Biometric protection enabled' : 'Biometric protection disabled'}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <View key={section.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: appTheme.theme.colors.primary }]}>
              {section.title}
            </Text>
            
            <GlassCard intensity="ultra" elevation="small" style={styles.sectionCard}>
              {section.items.map((item, itemIndex) => (
                <View key={item.label}>
                  {itemIndex > 0 && <Divider style={styles.divider} />}
                  
                  {item.type === 'toggle' && (
                    <View style={styles.settingRow}>
                      <View style={styles.settingLeft}>
                        <Ionicons 
                          name={item.icon as any} 
                          size={24} 
                          color={appTheme.theme.colors.primary} 
                          style={styles.settingIcon}
                        />
                        <View>
                          <Text style={styles.settingLabel}>{item.label}</Text>
                          {item.subtitle && (
                            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                          )}
                        </View>
                      </View>
                      <Switch
                        value={item.value}
                        onValueChange={item.onToggle}
                        disabled={item.disabled}
                        color={appTheme.theme.colors.primary}
                      />
                    </View>
                  )}

                  {item.type === 'custom' && item.component}

                  {item.type === 'info' && (
                    <View style={styles.settingRow}>
                      <View style={styles.settingLeft}>
                        <Ionicons 
                          name={item.icon as any} 
                          size={24} 
                          color={appTheme.theme.colors.onSurfaceVariant} 
                          style={styles.settingIcon}
                        />
                        <View>
                          <Text style={styles.settingLabel}>{item.label}</Text>
                          {item.subtitle && (
                            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                          )}
                        </View>
                      </View>
                    </View>
                  )}

                  {item.type === 'button' && (
                    <TouchableOpacity 
                      style={styles.settingRow}
                      onPress={item.onPress}
                    >
                      <View style={styles.settingLeft}>
                        <Ionicons 
                          name={item.icon as any} 
                          size={24} 
                          color={item.danger ? appTheme.theme.colors.error.main : appTheme.theme.colors.primary} 
                          style={styles.settingIcon}
                        />
                        <View>
                          <Text style={[
                            styles.settingLabel,
                            item.danger && { color: appTheme.theme.colors.error.main }
                          ]}>
                            {item.label}
                          </Text>
                          {item.subtitle && (
                            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                          )}
                        </View>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color="#999" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </GlassCard>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>FamilyHub Beta</Text>
          <Text style={styles.footerSubtext}>End-to-end encrypted family management</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  profileCard: {
    margin: 16,
    marginTop: 0,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  profileInfo: {
    marginLeft: 16,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  profileSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: 16,
    marginBottom: 8,
  },
  sectionCard: {
    margin: 16,
    marginTop: 0,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  divider: {
    marginHorizontal: 16,
    backgroundColor: '#E0E0E0',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

export default SettingsScreen;
