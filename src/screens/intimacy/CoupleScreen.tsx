import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Text, Card, Button, Dialog, Portal, TextInput, Chip, useTheme } from 'react-native-paper';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { Challenge } from '../../types';
import SurveysScreen from './SurveysScreen';
import CustomGoalsScreen from './CustomGoalsScreen';
import { SensitiveDataMask } from '../../security';

const { width } = Dimensions.get('window');

const CoupleScreen: React.FC = () => {
  const theme = useTheme();
  const { 
    intimacyEntries, 
    challenges, 
    addIntimacyEntry, 
    completeChallenge, 
    getStreak, 
    getWeeklyIntimacyScore,
    customActivities,
    getCustomActivitiesForQuickLog,
    customGoals,
    getActiveGoals,
    updateCustomGoal
  } = useFamily();
  
  const [dialogVisible, setDialogVisible] = useState(false);
  const [challengeDialogVisible, setChallengeDialogVisible] = useState(false);
  const [showSurveys, setShowSurveys] = useState(false);
  const [showCustomGoals, setShowCustomGoals] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(customActivities[0] || { name: 'Intimate', points: 100, icon: 'heart', color: '#E91E63' });
  const [mood, setMood] = useState(7);
  const [connection, setConnection] = useState(7);
  const [notes, setNotes] = useState('');

  const streak = getStreak();
  const weeklyScore = getWeeklyIntimacyScore();

  if (showSurveys) {
    return (
      <View style={styles.container}>
        <View style={styles.surveysHeader}>
          <Button icon="arrow-left" onPress={() => setShowSurveys(false)}>
            Back to Couple Space
          </Button>
        </View>
        <SurveysScreen />
      </View>
    );
  }

  if (showCustomGoals) {
    return (
      <CustomGoalsScreen onClose={() => setShowCustomGoals(false)} />
    );
  }

  const handleLogActivity = () => {
    addIntimacyEntry({
      date: new Date(),
      points: selectedActivity.points,
      mood,
      connection,
      activity: selectedActivity.name,
      notes: notes || undefined,
      isPrivate: true,
    });
    setDialogVisible(false);
    setNotes('');
    setMood(7);
    setConnection(7);
  };

  const getDifficultyStyle = (difficulty: string) => ({
    backgroundColor: difficulty === 'easy' ? '#E8F5E9' : difficulty === 'medium' ? '#FFF3E0' : '#FFEBEE',
    textColor: difficulty === 'easy' ? '#2E7D32' : difficulty === 'medium' ? '#EF6C00' : '#C62828',
  });

  const ChallengeCard: React.FC<{ challenge: Challenge }> = ({ challenge }) => {
    const difficultyStyle = getDifficultyStyle(challenge.difficulty);
    return (
      <Card style={[styles.challengeCard, challenge.completed && styles.completedChallenge]}>
        <Card.Content>
          <View style={styles.challengeHeader}>
            <View style={styles.challengeIconContainer}>
              <View style={[styles.challengeIcon, { backgroundColor: challenge.completed ? '#E0E0E0' : '#FCE4EC' }]}>
                <Ionicons 
                  name={challenge.completed ? 'checkmark' : 'trophy-outline'} 
                  size={20} 
                  color={challenge.completed ? '#9E9E9E' : '#E91E63'} 
                />
              </View>
            </View>
            <View style={styles.challengeContent}>
              <Text style={[styles.challengeTitle, challenge.completed && styles.completedText]}>
                {challenge.title}
              </Text>
              <Text style={styles.challengeDescription}>{challenge.description}</Text>
              <View style={styles.challengeMeta}>
                <Chip compact style={[styles.categoryChip, { backgroundColor: difficultyStyle.backgroundColor }]}>
                  <Text style={[styles.difficultyText, { color: difficultyStyle.textColor }]}>
                    {challenge.difficulty}
                  </Text>
                </Chip>
                <Text style={styles.pointsTextSmall}>+{challenge.points} pts</Text>
              </View>
            </View>
            {!challenge.completed && (
              <Button
                mode="contained"
                compact
                style={styles.completeButton}
                onPress={() => completeChallenge(challenge.id)}
              >
                Complete
              </Button>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <SensitiveDataMask 
          title="Couple Space Protected" 
          subtitle="Authenticate to view your intimate moments"
          icon="heart"
        >
        {/* Header with gradient background */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>Good day, lovebirds!</Text>
                <Text style={styles.title}>Couple Space</Text>
              </View>
              <View style={styles.heartIconContainer}>
                <Ionicons name="heart" size={28} color="#E91E63" />
              </View>
            </View>
            <Text style={styles.subtitle}>Track your connection moments</Text>
          </View>
        </View>

        {/* Stats Cards - Horizontal Scroll */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.statsScroll}
          contentContainerStyle={styles.statsContainer}
        >
          <Card style={[styles.statCard, styles.streakCard]}>
            <Card.Content style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: '#FF572220' }]}>
                <Ionicons name="flame" size={24} color="#FF5722" />
              </View>
              <View style={styles.statTextContainer}>
                <Text style={styles.statValue}>{streak}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, styles.pointsCard]}>
            <Card.Content style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: '#FFC10720' }]}>
                <Ionicons name="star" size={24} color="#FFC107" />
              </View>
              <View style={styles.statTextContainer}>
                <Text style={styles.statValue}>{weeklyScore}</Text>
                <Text style={styles.statLabel}>Weekly Points</Text>
              </View>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, styles.moodCard]}>
            <Card.Content style={styles.statContent}>
              <View style={[styles.statIcon, { backgroundColor: '#E91E6320' }]}>
                <Ionicons name="heart" size={24} color="#E91E63" />
              </View>
              <View style={styles.statTextContainer}>
                <Text style={styles.statValue}>{intimacyEntries.length}</Text>
                <Text style={styles.statLabel}>Moments</Text>
              </View>
            </Card.Content>
          </Card>
        </ScrollView>

        {/* Connection Score Card */}
        {intimacyEntries.length > 0 && (
          <Card style={styles.connectionSummaryCard}>
            <Card.Content>
              <View style={styles.connectionHeader}>
                <Ionicons name="pulse-outline" size={24} color="#E91E63" />
                <Text style={styles.connectionTitle}>Recent Connection</Text>
              </View>
              <View style={styles.connectionRow}>
                <View style={styles.connectionItem}>
                  <Text style={styles.connectionValue}>
                    {(intimacyEntries.slice(0, 5).reduce((sum, e) => sum + e.mood, 0) / 
                      Math.min(5, intimacyEntries.length)).toFixed(1)}
                  </Text>
                  <Text style={styles.connectionLabel}>Avg Mood</Text>
                </View>
                <View style={styles.connectionDivider} />
                <View style={styles.connectionItem}>
                  <Text style={styles.connectionValue}>
                    {(intimacyEntries.slice(0, 5).reduce((sum, e) => sum + e.connection, 0) / 
                      Math.min(5, intimacyEntries.length)).toFixed(1)}
                  </Text>
                  <Text style={styles.connectionLabel}>Connection</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Quick Activities */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Quick Log</Text>
            <Text style={styles.sectionSubtitle}>Tap to log an activity</Text>
          </View>
          <Button 
            mode="text" 
            compact 
            onPress={() => setShowCustomGoals(true)}
            icon="cog"
          >
            Customize
          </Button>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.activitiesScroll}
          contentContainerStyle={styles.activitiesContainer}
        >
          {getCustomActivitiesForQuickLog().map((activity) => (
            <TouchableOpacity
              key={activity.id}
              style={styles.activityButton}
              onPress={() => {
                setSelectedActivity(activity);
                setDialogVisible(true);
              }}
            >
              <View style={[styles.activityIcon, { backgroundColor: activity.color + '15' }]}>
                <Ionicons name={activity.icon as any} size={28} color={activity.color} />
              </View>
              <Text style={styles.activityName}>{activity.name}</Text>
              <View style={[styles.pointsBadge, { backgroundColor: activity.color }]}>
                <Text style={styles.pointsBadgeText}>+{activity.points}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Active Goals */}
        {getActiveGoals().length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Goals</Text>
            </View>
            {getActiveGoals().slice(0, 3).map(goal => (
              <Card key={goal.id} style={styles.goalCard}>
                <Card.Content>
                  <View style={styles.goalRow}>
                    <View style={styles.goalInfo}>
                      <Text style={styles.goalTitle}>{goal.title}</Text>
                      <View style={styles.goalProgressBar}>
                        <View style={[styles.goalProgressFill, { width: `${Math.min(100, (goal.currentCount / goal.targetCount) * 100)}%` }]} />
                      </View>
                      <Text style={styles.goalProgressText}>
                        {goal.currentCount} / {goal.targetCount} {goal.targetFrequency}
                      </Text>
                    </View>
                    <Button 
                      mode="contained" 
                      compact 
                      onPress={() => updateCustomGoal(goal.id)}
                      style={styles.goalLogButton}
                    >
                      +1
                    </Button>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </>
        )}

        {/* Surveys & Content Card */}
        <Card style={styles.surveysCard}>
          <Card.Content>
            <View style={styles.surveysCardRow}>
              <View style={styles.surveysIconContainer}>
                <View style={styles.surveysIcon}>
                  <Ionicons name="compass-outline" size={28} color="#7C4DFF" />
                </View>
              </View>
              <View style={styles.surveysCardInfo}>
                <Text style={styles.surveysCardTitle}>Surveys & Discovery</Text>
                <Text style={styles.surveysCardDescription}>
                  Take quizzes, get conversation starters, and discover new ways to connect
                </Text>
              </View>
            </View>
            <Button 
              mode="contained" 
              onPress={() => setShowSurveys(true)}
              style={styles.exploreButton}
              contentStyle={styles.exploreButtonContent}
            >
              Explore
            </Button>
          </Card.Content>
        </Card>

        {/* Challenges */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Challenges</Text>
          <Button 
            compact 
            mode="text" 
            onPress={() => setChallengeDialogVisible(true)}
            textColor="#7C4DFF"
          >
            View All
          </Button>
        </View>
        <View style={styles.challengesContainer}>
          {challenges.filter(c => !c.completed).slice(0, 3).map((challenge) => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
          {challenges.filter(c => !c.completed).length === 0 && (
            <Card style={styles.allCompletedCard}>
              <Card.Content style={styles.allCompletedContent}>
                <Ionicons name="checkmark-circle" size={40} color="#4CAF50" />
                <Text style={styles.allCompletedText}>All challenges completed!</Text>
                <Text style={styles.allCompletedSubtext}>Great job, team!</Text>
              </Card.Content>
            </Card>
          )}
        </View>

        {/* Recent Entries */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Moments</Text>
          <Text style={styles.sectionSubtitle}>Your latest shared experiences</Text>
        </View>
        {intimacyEntries.slice(0, 5).map((entry, index) => (
          <Card key={entry.id} style={[styles.entryCard, index === 0 && styles.latestEntryCard]}>
            <Card.Content>
              <View style={styles.entryRow}>
                <View style={styles.entryLeft}>
                  <View style={[styles.entryIcon, { backgroundColor: '#FCE4EC' }]}>
                    <Ionicons name="heart" size={16} color="#E91E63" />
                  </View>
                  <View>
                    <Text style={styles.entryActivity}>{entry.activity}</Text>
                    <Text style={styles.entryDate}>
                      {new Date(entry.date).toLocaleDateString(undefined, { 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  </View>
                </View>
                <View style={[styles.pointsPill, { backgroundColor: '#E91E63' }]}>
                  <Text style={styles.pointsPillText}>+{entry.points}</Text>
                </View>
              </View>
              <View style={styles.entryMoodRow}>
                <View style={styles.moodBadge}>
                  <Ionicons name="happy-outline" size={14} color="#666" />
                  <Text style={styles.moodText}>Mood {entry.mood}/10</Text>
                </View>
                <View style={styles.moodBadge}>
                  <Ionicons name="link-outline" size={14} color="#666" />
                  <Text style={styles.moodText}>Connection {entry.connection}/10</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        ))}

        {intimacyEntries.length === 0 && (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="heart-outline" size={48} color="#E91E63" />
              </View>
              <Text style={styles.emptyText}>No moments yet</Text>
              <Text style={styles.emptySubtext}>Start logging your special experiences together!</Text>
            </Card.Content>
          </Card>
        )}

        <View style={{ height: 100 }} />
        </SensitiveDataMask>
      </ScrollView>

      {/* Log Activity Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Log {selectedActivity.name}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.pointsText}>+{selectedActivity.points} points</Text>
            
            <Text style={styles.sliderLabel}>Mood (1-10): {mood}</Text>
            <Slider
              value={mood}
              onValueChange={setMood}
              minimumValue={1}
              maximumValue={10}
              step={1}
              style={styles.slider}
            />
            
            <Text style={styles.sliderLabel}>Connection (1-10): {connection}</Text>
            <Slider
              value={connection}
              onValueChange={setConnection}
              minimumValue={1}
              maximumValue={10}
              step={1}
              style={styles.slider}
            />
            
            <TextInput
              label="Private Notes (optional)"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={styles.notesInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleLogActivity} mode="contained">Log Activity</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  // Header Styles
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FCE4EC',
  },
  headerContent: {
    gap: 4,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 14,
    color: '#E91E63',
    fontWeight: '500',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  heartIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  
  // Stats Styles
  statsScroll: {
    marginTop: -20,
  },
  statsContainer: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 8,
  },
  statCard: {
    width: 140,
    borderRadius: 16,
    elevation: 3,
  },
  streakCard: {
    backgroundColor: 'white',
    borderLeftWidth: 4,
    borderLeftColor: '#FF5722',
  },
  pointsCard: {
    backgroundColor: 'white',
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  moodCard: {
    backgroundColor: 'white',
    borderLeftWidth: 4,
    borderLeftColor: '#E91E63',
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  
  // Connection Summary Card
  connectionSummaryCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    backgroundColor: 'white',
    elevation: 2,
  },
  connectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  connectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  connectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  connectionItem: {
    alignItems: 'center',
    flex: 1,
  },
  connectionDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
  },
  connectionValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  connectionLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  
  // Section Header Styles
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#999',
  },
  
  // Activities Styles
  activitiesScroll: {
    maxHeight: 130,
  },
  activitiesContainer: {
    paddingHorizontal: 12,
    gap: 12,
  },
  activityButton: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 16,
    minWidth: 90,
    elevation: 2,
  },
  activityIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  pointsBadge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  pointsBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: 'white',
  },
  
  // Surveys Card Styles
  surveysCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 16,
    backgroundColor: '#F3E5F5',
    elevation: 2,
  },
  surveysIconContainer: {
    marginRight: 12,
  },
  surveysIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  surveysCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  surveysCardInfo: {
    flex: 1,
  },
  surveysCardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#7B1FA2',
  },
  surveysCardDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
    lineHeight: 18,
  },
  exploreButton: {
    borderRadius: 12,
    backgroundColor: '#7C4DFF',
  },
  exploreButtonContent: {
    paddingVertical: 6,
  },
  
  // Goals Styles
  goalCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    elevation: 2,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalInfo: {
    flex: 1,
    marginRight: 12,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  goalProgressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    marginBottom: 4,
  },
  goalProgressFill: {
    height: 6,
    backgroundColor: '#E91E63',
    borderRadius: 3,
  },
  goalProgressText: {
    fontSize: 12,
    color: '#666',
  },
  goalLogButton: {
    borderRadius: 8,
    backgroundColor: '#E91E63',
  },
  
  // Challenges Styles
  challengesContainer: {
    gap: 8,
  },
  challengeCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    elevation: 2,
  },
  completedChallenge: {
    opacity: 0.6,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  challengeIconContainer: {
    marginRight: 12,
  },
  challengeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeContent: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  challengeDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
    lineHeight: 18,
  },
  challengeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  categoryChip: {
    height: 24,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  pointsTextSmall: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E91E63',
  },
  completeButton: {
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#E91E63',
  },
  allCompletedCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#E8F5E9',
  },
  allCompletedContent: {
    alignItems: 'center',
    padding: 20,
  },
  allCompletedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginTop: 12,
  },
  allCompletedSubtext: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  
  // Entry Card Styles
  entryCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 16,
    elevation: 1,
  },
  latestEntryCard: {
    borderWidth: 2,
    borderColor: '#E91E63',
    elevation: 3,
  },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  entryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryActivity: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  entryDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  pointsPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsPillText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  entryMoodRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  moodText: {
    fontSize: 12,
    color: '#666',
  },
  
  // Empty State Styles
  emptyCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: 'white',
  },
  emptyContent: {
    alignItems: 'center',
    padding: 32,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FCE4EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  
  // Dialog Styles
  pointsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 16,
  },
  sliderLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: '#666',
  },
  slider: {
    marginBottom: 16,
  },
  notesInput: {
    marginTop: 8,
  },
  surveysHeader: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
});

export default CoupleScreen;
