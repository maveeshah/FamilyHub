import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Button, Dialog, Portal, TextInput, Chip, useTheme, IconButton, Switch } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { CustomActivity, CustomCoupleGoal } from '../../types';
import { SensitiveDataMask } from '../../security';

const PRESET_ICONS = [
  'heart', 'heart-outline', 'flame', 'star', 'moon', 'wine', 'cafe', 'rose',
  'sparkles', 'flower', 'gift', 'time', 'chatbubble', 'call', 'mail',
  'videocam', 'musical-notes', 'restaurant', 'car', 'airplane', 'home',
  'bed', 'sunny', 'moon-outline', 'happy', 'sparkles-outline'
];

const COLORS = [
  '#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3',
  '#03A9F4', '#00BCD4', '#009688', '#4CAF50', '#8BC34A',
  '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800', '#FF5722',
  '#795548', '#9E9E9E', '#607D8B'
];

interface CustomGoalsScreenProps {
  onClose: () => void;
}

const CustomGoalsScreen: React.FC<CustomGoalsScreenProps> = ({ onClose }) => {
  const theme = useTheme();
  const { 
    customGoals, 
    customActivities, 
    addCustomGoal, 
    addCustomActivity, 
    deleteCustomGoal, 
    deleteCustomActivity,
    updateCustomGoal
  } = useFamily();

  const [activeTab, setActiveTab] = useState<'activities' | 'goals'>('activities');
  
  // Activity dialog state
  const [activityDialogVisible, setActivityDialogVisible] = useState(false);
  const [activityName, setActivityName] = useState('');
  const [activityPoints, setActivityPoints] = useState('50');
  const [activityCategory, setActivityCategory] = useState<'intimacy' | 'romance' | 'affection' | 'communication' | 'other'>('intimacy');
  const [selectedIcon, setSelectedIcon] = useState('heart');
  const [selectedColor, setSelectedColor] = useState('#E91E63');
  const [isExplicit, setIsExplicit] = useState(false);

  // Goal dialog state
  const [goalDialogVisible, setGoalDialogVisible] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [goalTargetCount, setGoalTargetCount] = useState('10');
  const [goalFrequency, setGoalFrequency] = useState<'weekly' | 'monthly'>('weekly');
  const [goalPoints, setGoalPoints] = useState('25');
  const [goalIsExplicit, setGoalIsExplicit] = useState(false);

  const handleSaveActivity = () => {
    if (!activityName.trim() || !activityPoints) return;
    
    addCustomActivity({
      name: activityName.trim(),
      points: parseInt(activityPoints) || 50,
      category: activityCategory,
      icon: selectedIcon,
      color: selectedColor,
      isExplicit: isExplicit,
    });
    
    setActivityDialogVisible(false);
    resetActivityForm();
  };

  const handleSaveGoal = () => {
    if (!goalTitle.trim()) return;
    
    addCustomGoal({
      title: goalTitle.trim(),
      description: goalDescription.trim() || undefined,
      category: 'intimacy',
      targetFrequency: goalFrequency,
      targetCount: parseInt(goalTargetCount) || 10,
      pointsPerCompletion: parseInt(goalPoints) || 25,
      isActive: true,
      isExplicit: goalIsExplicit,
    });
    
    setGoalDialogVisible(false);
    resetGoalForm();
  };

  const resetActivityForm = () => {
    setActivityName('');
    setActivityPoints('50');
    setActivityCategory('intimacy');
    setSelectedIcon('heart');
    setSelectedColor('#E91E63');
    setIsExplicit(false);
  };

  const resetGoalForm = () => {
    setGoalTitle('');
    setGoalDescription('');
    setGoalTargetCount('10');
    setGoalFrequency('weekly');
    setGoalPoints('25');
    setGoalIsExplicit(false);
  };

  const handleDeleteActivity = (activity: CustomActivity) => {
    if (activity.isDefault) {
      Alert.alert('Cannot Delete', 'Default activities cannot be deleted.');
      return;
    }
    Alert.alert(
      'Delete Activity',
      `Are you sure you want to delete "${activity.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteCustomActivity(activity.id)
        }
      ]
    );
  };

  const handleDeleteGoal = (goal: CustomCoupleGoal) => {
    Alert.alert(
      'Delete Goal',
      `Are you sure you want to delete "${goal.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteCustomGoal(goal.id)
        }
      ]
    );
  };

  const ActivityCard: React.FC<{ activity: CustomActivity }> = ({ activity }) => (
    <Card style={styles.itemCard}>
      <Card.Content>
        <View style={styles.itemRow}>
          <View style={[styles.activityIcon, { backgroundColor: activity.color + '20' }]}>
            <Ionicons name={activity.icon as any} size={24} color={activity.color} />
          </View>
          <View style={styles.itemContent}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemName}>{activity.name}</Text>
              {activity.isExplicit && (
                <Chip compact style={styles.explicitChip} textStyle={styles.explicitChipText}>
                  Private
                </Chip>
              )}
            </View>
            <View style={styles.itemMeta}>
              <Chip compact style={styles.categoryChip}>{activity.category}</Chip>
              <Text style={styles.pointsText}>+{activity.points} pts</Text>
            </View>
          </View>
          {!activity.isDefault && (
            <IconButton
              icon="delete"
              size={20}
              onPress={() => handleDeleteActivity(activity)}
              style={styles.deleteButton}
            />
          )}
        </View>
      </Card.Content>
    </Card>
  );

  const GoalCard: React.FC<{ goal: CustomCoupleGoal }> = ({ goal }) => (
    <Card style={styles.itemCard}>
      <Card.Content>
        <View style={styles.goalHeader}>
          <View style={styles.goalInfo}>
            <Text style={styles.itemName}>{goal.title}</Text>
            {goal.isExplicit && (
              <Chip compact style={styles.explicitChip} textStyle={styles.explicitChipText}>
                Private
              </Chip>
            )}
          </View>
          <View style={styles.goalProgress}>
            <Text style={styles.progressText}>{goal.currentCount}/{goal.targetCount}</Text>
          </View>
        </View>
        {goal.description && (
          <Text style={styles.goalDescription}>{goal.description}</Text>
        )}
        <View style={styles.goalFooter}>
          <Text style={styles.frequencyText}>{goal.targetFrequency} • +{goal.pointsPerCompletion} pts</Text>
          <View style={styles.goalActions}>
            <Button 
              compact 
              mode="outlined" 
              onPress={() => updateCustomGoal(goal.id)}
              style={styles.logButton}
            >
              Log +1
            </Button>
            <IconButton
              icon="delete"
              size={18}
              onPress={() => handleDeleteGoal(goal)}
            />
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <SensitiveDataMask
        title="Private Goals & Activities"
        subtitle="Authenticate to manage your personal goals"
        icon="lock-closed"
      >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <IconButton icon="arrow-left" onPress={onClose} />
          <Text style={styles.headerTitle}>Custom Goals & Activities</Text>
          <View style={styles.placeholder} />
        </View>
        
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'activities' && styles.activeTab]}
            onPress={() => setActiveTab('activities')}
          >
            <Text style={[styles.tabText, activeTab === 'activities' && styles.activeTabText]}>
              Activities
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'goals' && styles.activeTab]}
            onPress={() => setActiveTab('goals')}
          >
            <Text style={[styles.tabText, activeTab === 'goals' && styles.activeTabText]}>
              Goals
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'activities' ? (
          <>
            <Text style={styles.sectionSubtitle}>
              Create custom activities to track what matters to you
            </Text>
            {customActivities.map(activity => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </>
        ) : (
          <>
            <Text style={styles.sectionSubtitle}>
              Set targets for your relationship goals
            </Text>
            {customGoals.map(goal => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
            {customGoals.length === 0 && (
              <Card style={styles.emptyCard}>
                <Card.Content style={styles.emptyContent}>
                  <Ionicons name="trophy-outline" size={48} color="#999" />
                  <Text style={styles.emptyText}>No goals yet</Text>
                  <Text style={styles.emptySubtext}>
                    Create custom goals to track your progress together
                  </Text>
                </Card.Content>
              </Card>
            )}
          </>
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>

      <Button
        mode="contained"
        onPress={() => activeTab === 'activities' ? setActivityDialogVisible(true) : setGoalDialogVisible(true)}
        style={styles.fab}
        icon="plus"
      >
        Create {activeTab === 'activities' ? 'Activity' : 'Goal'}
      </Button>

      {/* Add Activity Dialog */}
      <Portal>
        <Dialog visible={activityDialogVisible} onDismiss={() => setActivityDialogVisible(false)} style={styles.dialog}>
          <Dialog.Title>Create Custom Activity</Dialog.Title>
          <ScrollView>
            <Dialog.Content>
              <TextInput
                label="Activity Name"
                value={activityName}
                onChangeText={setActivityName}
                placeholder="e.g., Morning Kiss, Massage..."
                style={styles.input}
              />
              
              <TextInput
                label="Points"
                value={activityPoints}
                onChangeText={setActivityPoints}
                keyboardType="numeric"
                style={styles.input}
              />

              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryChips}>
                {(['intimacy', 'romance', 'affection', 'communication', 'other'] as const).map(cat => (
                  <Chip
                    key={cat}
                    selected={activityCategory === cat}
                    onPress={() => setActivityCategory(cat)}
                    style={styles.categoryChip}
                  >
                    {cat}
                  </Chip>
                ))}
              </View>

              <Text style={styles.label}>Icon</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
                {PRESET_ICONS.map(icon => (
                  <TouchableOpacity
                    key={icon}
                    style={[styles.iconButton, selectedIcon === icon && styles.selectedIconButton]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <Ionicons name={icon as any} size={24} color={selectedIcon === icon ? selectedColor : '#666'} />
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Color</Text>
              <View style={styles.colorGrid}>
                {COLORS.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorButton, { backgroundColor: color }, selectedColor === color && styles.selectedColorButton]}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Mark as private</Text>
                <Switch value={isExplicit} onValueChange={setIsExplicit} />
              </View>
              <Text style={styles.helperText}>
                Private activities won't appear in regular logs
              </Text>
            </Dialog.Content>
          </ScrollView>
          <Dialog.Actions>
            <Button onPress={() => setActivityDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSaveActivity} mode="contained" disabled={!activityName.trim()}>
              Create
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Add Goal Dialog */}
      <Portal>
        <Dialog visible={goalDialogVisible} onDismiss={() => setGoalDialogVisible(false)} style={styles.dialog}>
          <Dialog.Title>Create Custom Goal</Dialog.Title>
          <ScrollView>
            <Dialog.Content>
              <TextInput
                label="Goal Title"
                value={goalTitle}
                onChangeText={setGoalTitle}
                placeholder="e.g., Weekly Date Nights..."
                style={styles.input}
              />
              
              <TextInput
                label="Description (optional)"
                value={goalDescription}
                onChangeText={setGoalDescription}
                placeholder="What do you want to achieve?"
                style={styles.input}
                multiline
                numberOfLines={2}
              />

              <View style={styles.rowInputs}>
                <TextInput
                  label="Target"
                  value={goalTargetCount}
                  onChangeText={setGoalTargetCount}
                  keyboardType="numeric"
                  style={[styles.input, styles.halfInput]}
                />
                <TextInput
                  label="Points"
                  value={goalPoints}
                  onChangeText={setGoalPoints}
                  keyboardType="numeric"
                  style={[styles.input, styles.halfInput]}
                />
              </View>

              <Text style={styles.label}>Frequency</Text>
              <View style={styles.frequencyChips}>
                {(['weekly', 'monthly'] as const).map(freq => (
                  <Chip
                    key={freq}
                    selected={goalFrequency === freq}
                    onPress={() => setGoalFrequency(freq)}
                    style={styles.frequencyChip}
                  >
                    {freq}
                  </Chip>
                ))}
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Mark as private</Text>
                <Switch value={goalIsExplicit} onValueChange={setGoalIsExplicit} />
              </View>
              <Text style={styles.helperText}>
                Private goals are hidden from main views
              </Text>
            </Dialog.Content>
          </ScrollView>
          <Dialog.Actions>
            <Button onPress={() => setGoalDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSaveGoal} mode="contained" disabled={!goalTitle.trim()}>
              Create
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      </SensitiveDataMask>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 50,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 48,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#E91E63',
  },
  tabText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#E91E63',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  itemCard: {
    marginBottom: 12,
    borderRadius: 16,
    elevation: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  explicitChip: {
    backgroundColor: '#FCE4EC',
    height: 22,
  },
  explicitChipText: {
    fontSize: 10,
    color: '#E91E63',
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  categoryChip: {
    height: 24,
  },
  pointsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E91E63',
  },
  deleteButton: {
    margin: 0,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  goalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalProgress: {
    backgroundColor: '#FCE4EC',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  goalDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  frequencyText: {
    fontSize: 13,
    color: '#666',
  },
  goalActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logButton: {
    borderRadius: 8,
  },
  emptyCard: {
    borderRadius: 16,
    marginTop: 20,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    left: 24,
    borderRadius: 12,
    backgroundColor: '#E91E63',
  },
  dialog: {
    maxHeight: '80%',
  },
  input: {
    marginBottom: 16,
  },
  halfInput: {
    flex: 1,
    marginHorizontal: 4,
  },
  rowInputs: {
    flexDirection: 'row',
    marginHorizontal: -4,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  frequencyChips: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  frequencyChip: {
    flex: 1,
  },
  iconScroll: {
    maxHeight: 80,
    marginBottom: 16,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  selectedIconButton: {
    backgroundColor: '#FCE4EC',
    borderWidth: 2,
    borderColor: '#E91E63',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  colorButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  selectedColorButton: {
    borderWidth: 3,
    borderColor: '#333',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    marginBottom: 16,
  },
});

export default CustomGoalsScreen;
