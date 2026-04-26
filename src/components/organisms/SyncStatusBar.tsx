import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useSync } from '../../sync';
import { useAppTheme } from '../foundation/ThemeProvider';
import { GlassCard } from '../atoms/GlassCard';
import { Spacing } from '../foundation/spacing';

interface SyncStatusBarProps {
  showDetails?: boolean;
  compact?: boolean;
}

export const SyncStatusBar: React.FC<SyncStatusBarProps> = ({
  showDetails = false,
  compact = false,
}) => {
  const { theme } = useAppTheme();
  const { syncState, lastSyncFormatted, isOnline, forceSync } = useSync();
  const [expanded, setExpanded] = useState(false);

  const handleSync = async () => {
    await forceSync();
  };

  const getStatusIcon = () => {
    if (syncState.isSyncing) {
      return 'sync';
    }
    if (!isOnline) {
      return 'cloud-offline';
    }
    if (syncState.hasPendingChanges) {
      return 'cloud-upload';
    }
    return 'cloud-done';
  };

  const getStatusColor = () => {
    if (syncState.isSyncing) {
      return theme.colors.info.main;
    }
    if (!isOnline) {
      return theme.colors.error.main;
    }
    if (syncState.hasPendingChanges) {
      return theme.colors.warning.main;
    }
    return theme.colors.success.main;
  };

  const getStatusText = () => {
    if (syncState.isSyncing) {
      return 'Syncing...';
    }
    if (!isOnline) {
      return 'Offline';
    }
    if (syncState.hasPendingChanges) {
      return 'Changes pending';
    }
    if (lastSyncFormatted) {
      return `Synced ${lastSyncFormatted}`;
    }
    return 'Ready to sync';
  };

  if (compact) {
    return (
      <TouchableOpacity onPress={handleSync} disabled={syncState.isSyncing}>
        <View style={styles.compactContainer}>
          <Ionicons
            name={getStatusIcon() as any}
            size={16}
            color={getStatusColor()}
            style={syncState.isSyncing && styles.rotating}
          />
          <Text
            style={[
              styles.compactText,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {getStatusText()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => showDetails && setExpanded(!expanded)}
      onLongPress={handleSync}
      disabled={syncState.isSyncing}
    >
      <GlassCard
        intensity="ultra"
        elevation="small"
        borderRadius="lg"
        style={styles.container}
      >
        <View style={styles.content}>
          <Ionicons
            name={getStatusIcon() as any}
            size={20}
            color={getStatusColor()}
            style={[styles.icon, syncState.isSyncing && styles.rotating]}
          />
          <View style={styles.textContainer}>
            <Text
              style={[
                styles.statusText,
                { color: theme.colors.onSurface },
              ]}
            >
              {getStatusText()}
            </Text>
            {syncState.lastError && (
              <Text
                style={[
                  styles.errorText,
                  { color: theme.colors.error.main },
                ]}
              >
                {syncState.lastError}
              </Text>
            )}
          </View>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={theme.colors.onSurfaceVariant}
          />
        </View>

        {expanded && showDetails && (
          <View style={styles.details}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>
                Online Status
              </Text>
              <Text style={[styles.detailValue, { color: isOnline ? theme.colors.success.main : theme.colors.error.main }]}>
                {isOnline ? 'Connected' : 'Disconnected'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>
                Last Sync
              </Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {lastSyncFormatted || 'Never'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.colors.onSurfaceVariant }]}>
                Pending Changes
              </Text>
              <Text style={[styles.detailValue, { color: theme.colors.onSurface }]}>
                {syncState.hasPendingChanges ? 'Yes' : 'No'}
              </Text>
            </View>
            {syncState.isSyncing && (
              <Text style={[styles.syncingText, { color: theme.colors.info.main }]}>
                Syncing in progress...
              </Text>
            )}
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: Spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  textContainer: {
    flex: 1,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    marginTop: 2,
  },
  rotating: {
    // In a real app, add rotation animation here
    opacity: 0.7,
  },
  details: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 12,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '500',
  },
  syncingText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: Spacing.sm,
    fontStyle: 'italic',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactText: {
    fontSize: 12,
    marginLeft: 4,
  },
});

export default SyncStatusBar;
