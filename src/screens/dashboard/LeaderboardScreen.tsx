import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Avatar, Chip, ProgressBar, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';

const LeaderboardScreen: React.FC = () => {
  const theme = useTheme();
  const { familyScore, getLeaderboard, family } = useFamily();

  const leaderboard = getLeaderboard();
  const currentFamily = leaderboard.find(l => l.isCurrentFamily);

  const RankItem: React.FC<{ 
    rank: number; 
    familyName: string; 
    score: number; 
    isCurrent: boolean;
  }> = ({ rank, familyName, score, isCurrent }) => (
    <Card style={[styles.rankCard, isCurrent && styles.currentFamilyCard]}>
      <Card.Content>
        <View style={styles.rankRow}>
          <View style={styles.rankLeft}>
            <View style={[styles.rankBadge, rank <= 3 && styles.topRankBadge]}>
              <Text style={[styles.rankNumber, rank <= 3 && styles.topRankNumber]}>
                {rank}
              </Text>
            </View>
            <Avatar.Text 
              size={40} 
              label={familyName.charAt(0)} 
              style={isCurrent ? styles.currentAvatar : {}}
            />
            <View style={styles.familyInfo}>
              <Text style={styles.familyName}>
                {familyName} {isCurrent && '(You)'}
              </Text>
              <Text style={styles.scoreText}>{score.toLocaleString()} points</Text>
            </View>
          </View>
          {isCurrent && (
            <Chip style={styles.youChip} textStyle={styles.youChipText}>
              Your Family
            </Chip>
          )}
        </View>
        {isCurrent && (
          <ProgressBar 
            progress={score / 3000} 
            color={theme.colors.primary} 
            style={styles.progressBar} 
          />
        )}
      </Card.Content>
    </Card>
  );

  const AchievementBadge: React.FC<{ icon: string; title: string; unlocked: boolean }> = ({
    icon,
    title,
    unlocked,
  }) => (
    <View style={[styles.achievementBadge, unlocked && styles.unlockedBadge]}>
      <Ionicons name={icon as any} size={24} color={unlocked ? '#FFD700' : '#ccc'} />
      <Text style={[styles.achievementText, unlocked && styles.unlockedText]}>{title}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.subtitle}>See how your family ranks</Text>
      </View>

      {/* Family Stats Card */}
      <Card style={styles.statsCard}>
        <Card.Content>
          <View style={styles.statsHeader}>
            <Text style={styles.statsTitle}>Your Family Stats</Text>
            <Chip style={styles.percentileChip}>
              Top {familyScore.rankPercentile}%
            </Chip>
          </View>
          <Text style={styles.totalScore}>{familyScore.totalScore.toLocaleString()}</Text>
          <Text style={styles.totalLabel}>Total Family Score</Text>
          
          <View style={styles.scoreBreakdown}>
            <View style={styles.scoreItem}>
              <Ionicons name="barbell-outline" size={20} color="#4CAF50" />
              <Text style={styles.scoreValue}>{familyScore.healthScore}</Text>
              <Text style={styles.scoreLabel}>Health</Text>
            </View>
            <View style={styles.scoreItem}>
              <Ionicons name="heart" size={20} color="#E91E63" />
              <Text style={styles.scoreValue}>{familyScore.intimacyScore}</Text>
              <Text style={styles.scoreLabel}>Intimacy</Text>
            </View>
            <View style={styles.scoreItem}>
              <Ionicons name="wallet" size={20} color="#2196F3" />
              <Text style={styles.scoreValue}>{familyScore.financeScore}</Text>
              <Text style={styles.scoreLabel}>Finance</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Weekly Progress */}
      <Card style={styles.progressCard}>
        <Card.Content>
          <Text style={styles.progressTitle}>Weekly Goal Progress</Text>
          <View style={styles.progressRow}>
            <ProgressBar 
              progress={familyScore.weeklyProgress / 100} 
              color={theme.colors.primary} 
              style={styles.weeklyProgressBar} 
            />
            <Text style={styles.progressPercent}>{familyScore.weeklyProgress}%</Text>
          </View>
          <Text style={styles.progressSubtitle}>
            {familyScore.weeklyProgress >= 100 
              ? '🎉 Goal reached! Amazing work!' 
              : `You're ${100 - familyScore.weeklyProgress}% away from your weekly goal`}
          </Text>
        </Card.Content>
      </Card>

      {/* Achievements */}
      <Text style={styles.sectionTitle}>Recent Achievements</Text>
      <View style={styles.achievementsRow}>
        <AchievementBadge icon="flame" title="7-Day Streak" unlocked={true} />
        <AchievementBadge icon="heart" title="100 Points" unlocked={true} />
        <AchievementBadge icon="wallet" title="Budget Master" unlocked={familyScore.financeScore > 500} />
        <AchievementBadge icon="trophy" title="Top 10%" unlocked={familyScore.rankPercentile <= 10} />
      </View>

      {/* Leaderboard */}
      <Text style={styles.sectionTitle}>Family Rankings</Text>
      <View style={styles.leaderboardContainer}>
        {leaderboard.map((entry) => (
          <RankItem
            key={entry.familyId}
            rank={entry.rank}
            familyName={entry.familyName}
            score={entry.score}
            isCurrent={entry.isCurrentFamily}
          />
        ))}
      </View>

      {/* Tips */}
      <Card style={styles.tipsCard}>
        <Card.Content>
          <Text style={styles.tipsTitle}>💡 Tips to Rank Higher</Text>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.tipText}>Log daily workouts for health points</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={20} color="#E91E63" />
            <Text style={styles.tipText}>Complete couple challenges for intimacy points</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={20} color="#2196F3" />
            <Text style={styles.tipText}>Track expenses and savings for finance points</Text>
          </View>
        </Card.Content>
      </Card>

      <View style={{ height: 50 }} />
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
    paddingTop: 40,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsCard: {
    margin: 16,
    borderRadius: 16,
    backgroundColor: '#7C4DFF',
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsTitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  percentileChip: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  totalScore: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  scoreBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  scoreLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  progressCard: {
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weeklyProgressBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  progressPercent: {
    marginLeft: 12,
    fontWeight: 'bold',
    fontSize: 16,
  },
  progressSubtitle: {
    marginTop: 8,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  achievementsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  achievementBadge: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
    opacity: 0.5,
  },
  unlockedBadge: {
    backgroundColor: '#FFF8E1',
    opacity: 1,
  },
  achievementText: {
    fontSize: 10,
    marginTop: 4,
    color: '#999',
  },
  unlockedText: {
    color: '#333',
    fontWeight: '600',
  },
  leaderboardContainer: {
    paddingHorizontal: 16,
  },
  rankCard: {
    marginBottom: 8,
    borderRadius: 12,
  },
  currentFamilyCard: {
    borderColor: '#7C4DFF',
    borderWidth: 2,
  },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  topRankBadge: {
    backgroundColor: '#FFD700',
  },
  rankNumber: {
    fontWeight: 'bold',
    color: '#666',
  },
  topRankNumber: {
    color: '#333',
  },
  familyInfo: {
    marginLeft: 12,
    flex: 1,
  },
  familyName: {
    fontSize: 16,
    fontWeight: '600',
  },
  scoreText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  currentAvatar: {
    backgroundColor: '#7C4DFF',
  },
  youChip: {
    backgroundColor: '#7C4DFF',
  },
  youChipText: {
    color: 'white',
  },
  progressBar: {
    marginTop: 12,
    height: 6,
    borderRadius: 3,
  },
  tipsCard: {
    margin: 16,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipText: {
    marginLeft: 8,
    fontSize: 14,
  },
});

export default LeaderboardScreen;
