import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, Avatar, ProgressBar, useTheme, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { useAuth } from '../../context/AuthContext';
import { FamilyScore } from '../../types';
import { SyncStatusBar } from '../../components/organisms/SyncStatusBar';

const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const { family, members, familyScore, currentUser, refreshScore } = useFamily();
  const { logout } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    refreshScore();
    setRefreshing(false);
  }, [refreshScore]);

  const handleLogout = async () => {
    await logout();
  };

  const ScoreCard: React.FC<{ title: string; score: number; maxScore: number; icon: any; color: string }> = ({
    title,
    score,
    maxScore,
    icon,
    color,
  }) => (
    <Card style={styles.scoreCard}>
      <Card.Content>
        <View style={styles.scoreHeader}>
          <Ionicons name={icon} size={24} color={color} />
          <Text style={styles.scoreTitle}>{title}</Text>
        </View>
        <Text style={[styles.scoreValue, { color }]}>{score}</Text>
        <ProgressBar 
          progress={score / maxScore} 
          color={color} 
          style={styles.progressBar} 
        />
        <Text style={styles.scoreMax}>of {maxScore} points</Text>
      </Card.Content>
    </Card>
  );

  const FamilyMemberAvatar: React.FC<{ member: any }> = ({ member }) => {
    const getAvatarIcon = (gender: string, role: string) => {
      if (role === 'child') return '👶';
      return gender === 'male' ? '👨' : '👩';
    };

    return (
      <View style={styles.memberItem}>
        <Avatar.Text 
          size={50} 
          label={getAvatarIcon(member.gender, member.role)} 
          style={[
            styles.memberAvatar, 
            { backgroundColor: member.gender === 'male' ? '#E3F2FD' : '#FCE4EC' }
          ]} 
        />
        <Text style={styles.memberName}>{member.name}</Text>
        <Text style={styles.memberRole}>{member.role}</Text>
      </View>
    );
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Welcome back!</Text>
            <Text style={styles.familyName}>{family?.name || 'Your Family'}</Text>
          </View>
          <IconButton
            icon="logout"
            size={24}
            onPress={handleLogout}
            style={styles.logoutButton}
          />
        </View>
      </View>

      {/* Sync Status */}
      <SyncStatusBar compact={true} />

      {/* Total Score Card */}
      <Card style={styles.totalScoreCard}>
        <Card.Content>
          <View style={styles.totalScoreHeader}>
            <Text style={styles.totalScoreLabel}>Family Score</Text>
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>Top {familyScore.rankPercentile}%</Text>
            </View>
          </View>
          <Text style={styles.totalScoreValue}>{familyScore.totalScore.toLocaleString()}</Text>
          <Text style={styles.totalScoreSubtext}>Combined from all activities</Text>
        </Card.Content>
      </Card>

      {/* Score Breakdown */}
      <Text style={styles.sectionTitle}>Score Breakdown</Text>
      <View style={styles.scoresGrid}>
        <ScoreCard 
          title="Health" 
          score={familyScore.healthScore} 
          maxScore={1000} 
          icon="barbell-outline" 
          color="#4CAF50" 
        />
        <ScoreCard 
          title="Intimacy" 
          score={familyScore.intimacyScore} 
          maxScore={1000} 
          icon="heart" 
          color="#E91E63" 
        />
        <ScoreCard 
          title="Finance" 
          score={familyScore.financeScore} 
          maxScore={1000} 
          icon="wallet" 
          color="#2196F3" 
        />
      </View>

      {/* Weekly Progress */}
      <Card style={styles.progressCard}>
        <Card.Content>
          <Text style={styles.progressTitle}>Weekly Progress</Text>
          <View style={styles.progressContainer}>
            <ProgressBar 
              progress={familyScore.weeklyProgress / 100} 
              color={theme.colors.primary} 
              style={styles.weeklyProgressBar} 
            />
            <Text style={styles.progressText}>{familyScore.weeklyProgress}%</Text>
          </View>
          <Text style={styles.progressSubtext}>Keep it up! You're doing great this week.</Text>
        </Card.Content>
      </Card>

      {/* Family Members */}
      <Text style={styles.sectionTitle}>Family Members</Text>
      <View style={styles.membersContainer}>
        {members.map((member) => (
          <FamilyMemberAvatar key={member.id} member={member} />
        ))}
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsContainer}>
        <Button 
          mode="contained" 
          onPress={() => {}}
          style={styles.actionButton}
          icon="plus"
        >
          Log Expense
        </Button>
        <Button 
          mode="outlined" 
          onPress={() => {}}
          style={styles.actionButton}
          icon="heart"
        >
          Log Intimacy
        </Button>
        <Button 
          mode="outlined" 
          onPress={() => {}}
          style={styles.actionButton}
          icon="dumbbell"
        >
          Log Workout
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingTop: 50,
    backgroundColor: 'white',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  logoutButton: {
    margin: 0,
    marginTop: -8,
    marginRight: -8,
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  familyName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  totalScoreCard: {
    margin: 16,
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: '#7C4DFF',
  },
  totalScoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalScoreLabel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  rankBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rankText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  totalScoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  totalScoreSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
    color: '#333',
  },
  scoresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  scoreCard: {
    width: '31%',
    margin: '1%',
    borderRadius: 12,
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreTitle: {
    fontSize: 12,
    marginLeft: 4,
    color: '#666',
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginVertical: 8,
  },
  scoreMax: {
    fontSize: 10,
    color: '#999',
  },
  progressCard: {
    margin: 16,
    borderRadius: 12,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weeklyProgressBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  progressText: {
    marginLeft: 12,
    fontWeight: 'bold',
    fontSize: 16,
  },
  progressSubtext: {
    marginTop: 8,
    color: '#666',
    fontSize: 14,
  },
  membersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    flexWrap: 'wrap',
  },
  memberItem: {
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 16,
  },
  memberAvatar: {
    marginBottom: 8,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
  },
  memberRole: {
    fontSize: 12,
    color: '#666',
  },
  actionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  actionButton: {
    marginBottom: 12,
  },
});

export default DashboardScreen;
