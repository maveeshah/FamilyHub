import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput as RNTextInput } from 'react-native';
import { Text, Card, Button, FAB, Dialog, Portal, TextInput, Chip, Avatar, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';

const workoutTypes = [
  { name: 'Running', icon: 'walk', caloriesPerMin: 10 },
  { name: 'Cycling', icon: 'bicycle', caloriesPerMin: 8 },
  { name: 'Swimming', icon: 'water', caloriesPerMin: 12 },
  { name: 'Weights', icon: 'barbell-outline', caloriesPerMin: 6 },
  { name: 'Yoga', icon: 'body', caloriesPerMin: 4 },
  { name: 'HIIT', icon: 'flame', caloriesPerMin: 15 },
];

const HealthScreen: React.FC = () => {
  const theme = useTheme();
  const { members, currentUser, weightEntries, workouts, meals, addWeightEntry, addWorkout, addMeal, getWorkoutStreak } = useFamily();
  
  const [weightDialogVisible, setWeightDialogVisible] = useState(false);
  const [workoutDialogVisible, setWorkoutDialogVisible] = useState(false);
  const [mealDialogVisible, setMealDialogVisible] = useState(false);
  
  const [weight, setWeight] = useState('');
  const [selectedWorkout, setSelectedWorkout] = useState(workoutTypes[0]);
  const [duration, setDuration] = useState('30');
  const [intensity, setIntensity] = useState<'low' | 'medium' | 'high'>('medium');
  
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  const currentMember = currentUser || members[0];
  const memberWeights = weightEntries.filter(e => e.memberId === currentMember?.id);
  const currentWeight = memberWeights[0]?.weight || currentMember?.currentWeight || 0;
  const targetWeight = currentMember?.targetWeight || 0;
  const weightDiff = targetWeight ? (currentWeight - targetWeight).toFixed(1) : null;
  const workoutStreak = currentMember ? getWorkoutStreak(currentMember.id) : 0;

  const handleLogWeight = () => {
    if (weight && currentMember) {
      addWeightEntry({
        weight: parseFloat(weight),
        date: new Date(),
        memberId: currentMember.id,
      });
      setWeightDialogVisible(false);
      setWeight('');
    }
  };

  const handleLogWorkout = () => {
    if (duration && currentMember) {
      const durationNum = parseInt(duration);
      const calories = durationNum * selectedWorkout.caloriesPerMin;
      addWorkout({
        type: selectedWorkout.name,
        duration: durationNum,
        calories,
        date: new Date(),
        memberId: currentMember.id,
        intensity,
      });
      setWorkoutDialogVisible(false);
      setDuration('30');
    }
  };

  const handleLogMeal = () => {
    if (mealName && calories && currentMember) {
      addMeal({
        name: mealName,
        calories: parseInt(calories),
        protein: parseInt(protein) || 0,
        carbs: parseInt(carbs) || 0,
        fat: parseInt(fat) || 0,
        date: new Date(),
        memberId: currentMember.id,
        mealType: 'snack',
      });
      setMealDialogVisible(false);
      setMealName('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
    }
  };

  const MemberSelector: React.FC = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.memberSelector}>
      {members.map((member) => (
        <Card
          key={member.id}
          style={[
            styles.memberCard,
            currentMember?.id === member.id && styles.selectedMemberCard,
          ]}
        >
          <Card.Content>
            <Avatar.Text
              size={40}
              label={member.gender === 'male' ? '👨' : '👩'}
            />
            <Text style={styles.memberName}>{member.name}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>Health Tracker</Text>
          <Text style={styles.subtitle}>Monitor your family's wellness</Text>
        </View>

        <MemberSelector />

        {/* Weight Card */}
        <Card style={styles.mainCard}>
          <Card.Content>
            <View style={styles.weightHeader}>
              <View>
                <Text style={styles.weightLabel}>Current Weight</Text>
                <Text style={styles.weightValue}>
                  {currentWeight ? `${currentWeight} kg` : 'Not set'}
                </Text>
              </View>
              <Button mode="outlined" onPress={() => setWeightDialogVisible(true)}>
                Update
              </Button>
            </View>
            {targetWeight && (
              <View style={styles.goalRow}>
                <Text style={styles.goalText}>Goal: {targetWeight} kg</Text>
                {weightDiff && (
                  <Chip 
                    style={[
                      styles.diffChip,
                      parseFloat(weightDiff) > 0 ? styles.overChip : styles.underChip,
                    ]}
                  >
                    {parseFloat(weightDiff) > 0 ? '+' : ''}{weightDiff} kg
                  </Chip>
                )}
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Ionicons name="flame" size={24} color="#FF5722" />
              <Text style={styles.statValue}>{workoutStreak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content>
              <Ionicons name="barbell-outline" size={24} color="#4CAF50" />
              <Text style={styles.statValue}>
                {workouts.filter(w => w.memberId === currentMember?.id).length}
              </Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Today's Calories */}
        <Card style={styles.caloriesCard}>
          <Card.Content>
            <Text style={styles.caloriesTitle}>Today's Nutrition</Text>
            <View style={styles.caloriesRow}>
              <View style={styles.calorieItem}>
                <Text style={styles.calorieValue}>
                  {meals
                    .filter(m => m.memberId === currentMember?.id && 
                      new Date(m.date).toDateString() === new Date().toDateString())
                    .reduce((sum, m) => sum + m.calories, 0)}
                </Text>
                <Text style={styles.calorieLabel}>Calories</Text>
              </View>
              <View style={styles.calorieItem}>
                <Text style={styles.calorieValue}>
                  {meals
                    .filter(m => m.memberId === currentMember?.id && 
                      new Date(m.date).toDateString() === new Date().toDateString())
                    .reduce((sum, m) => sum + m.protein, 0)}g
                </Text>
                <Text style={styles.calorieLabel}>Protein</Text>
              </View>
              <View style={styles.calorieItem}>
                <Text style={styles.calorieValue}>
                  {workouts
                    .filter(w => w.memberId === currentMember?.id && 
                      new Date(w.date).toDateString() === new Date().toDateString())
                    .reduce((sum, w) => sum + w.calories, 0)}
                </Text>
                <Text style={styles.calorieLabel}>Burned</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Recent Workouts */}
        <Text style={styles.sectionTitle}>Recent Workouts</Text>
        {workouts
          .filter(w => w.memberId === currentMember?.id)
          .slice(0, 5)
          .map((workout) => (
            <Card key={workout.id} style={styles.workoutCard}>
              <Card.Content>
                <View style={styles.workoutRow}>
                  <View>
                    <Text style={styles.workoutType}>{workout.type}</Text>
                    <Text style={styles.workoutDetails}>
                      {workout.duration} min • {workout.calories} cal
                    </Text>
                  </View>
                  <Chip compact>{workout.intensity}</Chip>
                </View>
              </Card.Content>
            </Card>
          ))}

        {workouts.filter(w => w.memberId === currentMember?.id).length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No workouts yet</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB Menu */}
      <View style={styles.fabContainer}>
        <FAB
          icon="scale"
          style={[styles.fab, styles.fabLeft]}
          onPress={() => setWeightDialogVisible(true)}
          label="Weight"
          small
        />
        <FAB
          icon="food"
          style={[styles.fab, styles.fabCenter]}
          onPress={() => setMealDialogVisible(true)}
          label="Meal"
          small
        />
        <FAB
          icon="dumbbell"
          style={styles.fab}
          onPress={() => setWorkoutDialogVisible(true)}
          label="Workout"
        />
      </View>

      {/* Weight Dialog */}
      <Portal>
        <Dialog visible={weightDialogVisible} onDismiss={() => setWeightDialogVisible(false)}>
          <Dialog.Title>Log Weight</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Weight (kg)"
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setWeightDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleLogWeight} mode="contained">Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Workout Dialog */}
      <Portal>
        <Dialog visible={workoutDialogVisible} onDismiss={() => setWorkoutDialogVisible(false)}>
          <Dialog.Title>Log Workout</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLabel}>Workout Type</Text>
            <View style={styles.workoutTypes}>
              {workoutTypes.map((type) => (
                <Chip
                  key={type.name}
                  selected={selectedWorkout.name === type.name}
                  onPress={() => setSelectedWorkout(type)}
                  style={styles.workoutChip}
                >
                  {type.name}
                </Chip>
              ))}
            </View>
            <TextInput
              label="Duration (minutes)"
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
              style={styles.dialogInput}
            />
            <Text style={styles.dialogLabel}>Intensity</Text>
            <View style={styles.intensityRow}>
              {(['low', 'medium', 'high'] as const).map((int) => (
                <Chip
                  key={int}
                  selected={intensity === int}
                  onPress={() => setIntensity(int)}
                  style={styles.intensityChip}
                >
                  {int}
                </Chip>
              ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setWorkoutDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleLogWorkout} mode="contained">Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Meal Dialog */}
      <Portal>
        <Dialog visible={mealDialogVisible} onDismiss={() => setMealDialogVisible(false)}>
          <Dialog.Title>Log Meal</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Meal name"
              value={mealName}
              onChangeText={setMealName}
              style={styles.dialogInput}
            />
            <TextInput
              label="Calories"
              value={calories}
              onChangeText={setCalories}
              keyboardType="numeric"
            />
            <View style={styles.macroRow}>
              <TextInput
                label="Protein (g)"
                value={protein}
                onChangeText={setProtein}
                keyboardType="numeric"
                style={styles.macroInput}
              />
              <TextInput
                label="Carbs (g)"
                value={carbs}
                onChangeText={setCarbs}
                keyboardType="numeric"
                style={styles.macroInput}
              />
              <TextInput
                label="Fat (g)"
                value={fat}
                onChangeText={setFat}
                keyboardType="numeric"
                style={styles.macroInput}
              />
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setMealDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleLogMeal} mode="contained">Save</Button>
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
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  memberSelector: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  memberCard: {
    marginRight: 8,
    borderRadius: 12,
  },
  selectedMemberCard: {
    borderColor: '#4CAF50',
    borderWidth: 2,
  },
  memberName: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  mainCard: {
    margin: 16,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
  },
  weightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weightLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  weightValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  goalText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  diffChip: {
    marginLeft: 8,
  },
  overChip: {
    backgroundColor: '#FFCDD2',
  },
  underChip: {
    backgroundColor: '#C8E6C9',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  caloriesCard: {
    margin: 16,
    borderRadius: 12,
  },
  caloriesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  caloriesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  calorieItem: {
    alignItems: 'center',
  },
  calorieValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  calorieLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  workoutCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
  },
  workoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutType: {
    fontSize: 16,
    fontWeight: '600',
  },
  workoutDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  fabContainer: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    flexDirection: 'row',
  },
  fab: {
    marginLeft: 8,
  },
  fabLeft: {
    backgroundColor: '#2196F3',
  },
  fabCenter: {
    backgroundColor: '#FF9800',
  },
  dialogLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: '#666',
  },
  workoutTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  workoutChip: {
    margin: 4,
  },
  dialogInput: {
    marginBottom: 16,
  },
  intensityRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  intensityChip: {
    marginRight: 8,
  },
  macroRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  macroInput: {
    flex: 1,
    marginRight: 8,
  },
});

export default HealthScreen;
