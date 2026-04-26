import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Button, TextInput, Card, Chip, ProgressBar, useTheme, Avatar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { useAuth } from '../../context/AuthContext';
import { Member } from '../../types';

interface SetupMember {
  name: string;
  age: string;
  gender: 'male' | 'female';
  role: 'parent' | 'child';
  weightGoal?: 'lose' | 'maintain' | 'gain';
  currentWeight?: string;
  targetWeight?: string;
}

const FamilySetupScreen: React.FC = () => {
  const theme = useTheme();
  const { setFamily } = useFamily();
  const { completeSetup } = useAuth();
  
  const [step, setStep] = useState(1);
  const [familyName, setFamilyName] = useState('');
  const [members, setMembers] = useState<SetupMember[]>([
    { name: '', age: '', gender: 'male', role: 'parent' },
    { name: '', age: '', gender: 'female', role: 'parent' },
  ]);

  const totalSteps = 4;

  const updateMember = (index: number, updates: Partial<SetupMember>) => {
    const updatedMembers = [...members];
    updatedMembers[index] = { ...updatedMembers[index], ...updates };
    setMembers(updatedMembers);
  };

  const addChild = () => {
    setMembers([...members, { name: '', age: '', gender: 'female', role: 'child' }]);
  };

  const removeMember = (index: number) => {
    if (members.length > 2) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const handleComplete = async () => {
    const validMembers: Member[] = members
      .filter(m => m.name && m.age)
      .map((m, index) => ({
        id: Date.now().toString() + index,
        name: m.name,
        age: parseInt(m.age),
        gender: m.gender,
        role: m.role,
        avatar: m.gender === 'male' ? '👨' : '👩',
        weightGoal: m.weightGoal,
        currentWeight: m.currentWeight ? parseFloat(m.currentWeight) : undefined,
        targetWeight: m.targetWeight ? parseFloat(m.targetWeight) : undefined,
      }));

    setFamily({
      id: Date.now().toString(),
      name: familyName || 'Our Family',
      members: validMembers,
      createdAt: new Date(),
      code: Math.random().toString(36).substring(2, 8).toUpperCase(),
    });

    // Mark setup as complete in auth context
    await completeSetup();
  };

  const renderStep1 = () => (
    <View>
      <Text style={styles.stepTitle}>Let's Set Up Your Family</Text>
      <Text style={styles.stepDescription}>
        This information will help personalize your experience
      </Text>

      <Card style={styles.inputCard}>
        <Card.Content>
          <TextInput
            label="Family Name"
            value={familyName}
            onChangeText={setFamilyName}
            style={styles.input}
            placeholder="e.g., The Johnsons"
            mode="outlined"
          />
        </Card.Content>
      </Card>

      <Text style={styles.sectionLabel}>Family Members</Text>
      
      {members.map((member, index) => (
        <Card key={index} style={styles.memberCard}>
          <Card.Content>
            <View style={styles.memberHeader}>
              <View style={styles.memberTitleRow}>
                <Avatar.Text 
                  size={36} 
                  label={member.gender === 'male' ? '👨' : '👩'}
                  style={{ backgroundColor: member.role === 'parent' ? '#E3F2FD' : '#FCE4EC' }}
                />
                <Text style={styles.memberLabel}>
                  {member.role === 'parent' ? 'Parent' : 'Child'} {index + 1}
                </Text>
              </View>
              {members.length > 2 && member.role === 'child' && (
                <TouchableOpacity onPress={() => removeMember(index)}>
                  <Ionicons name="close-circle" size={24} color="#F44336" />
                </TouchableOpacity>
              )}
            </View>
            
            <TextInput
              label="Name"
              value={member.name}
              onChangeText={(text) => updateMember(index, { name: text })}
              style={styles.input}
              mode="outlined"
            />
            
            <View style={styles.rowInputs}>
              <TextInput
                label="Age"
                value={member.age}
                onChangeText={(text) => updateMember(index, { age: text })}
                keyboardType="numeric"
                style={[styles.input, styles.halfInput]}
                mode="outlined"
              />
              
              <View style={styles.genderContainer}>
                <Text style={styles.label}>Gender</Text>
                <View style={styles.genderButtons}>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      member.gender === 'male' && styles.selectedGenderMale,
                    ]}
                    onPress={() => updateMember(index, { gender: 'male' })}
                  >
                    <Text style={styles.genderEmoji}>👨</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      member.gender === 'female' && styles.selectedGenderFemale,
                    ]}
                    onPress={() => updateMember(index, { gender: 'female' })}
                  >
                    <Text style={styles.genderEmoji}>👩</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Card.Content>
        </Card>
      ))}

      <Button
        mode="outlined"
        onPress={addChild}
        style={styles.addButton}
        icon="plus"
      >
        Add Child
      </Button>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.stepTitle}>Health Goals</Text>
      <Text style={styles.stepDescription}>
        Set weight goals for each family member
      </Text>

      {members.filter(m => m.role === 'parent').map((member, index) => (
        <Card key={index} style={styles.goalCard}>
          <Card.Content>
            <View style={styles.goalHeader}>
              <Avatar.Text 
                size={40} 
                label={member.gender === 'male' ? '👨' : '👩'}
              />
              <Text style={styles.goalMemberName}>{member.name || `Parent ${index + 1}`}</Text>
            </View>
            
            <Text style={styles.label}>Weight Goal</Text>
            <View style={styles.goalChips}>
              {(['lose', 'maintain', 'gain'] as const).map((goal) => (
                <Chip
                  key={goal}
                  selected={member.weightGoal === goal}
                  onPress={() => updateMember(index, { weightGoal: goal })}
                  style={[
                    styles.goalChip,
                    member.weightGoal === goal && { backgroundColor: '#E3F2FD' }
                  ]}
                >
                  {goal.charAt(0).toUpperCase() + goal.slice(1)} Weight
                </Chip>
              ))}
            </View>

            <View style={styles.weightInputs}>
              <TextInput
                label="Current (kg)"
                value={member.currentWeight}
                onChangeText={(text) => updateMember(index, { currentWeight: text })}
                keyboardType="decimal-pad"
                style={[styles.input, styles.halfInput]}
                mode="outlined"
              />
              <TextInput
                label="Target (kg)"
                value={member.targetWeight}
                onChangeText={(text) => updateMember(index, { targetWeight: text })}
                keyboardType="decimal-pad"
                style={[styles.input, styles.halfInput]}
                mode="outlined"
              />
            </View>
          </Card.Content>
        </Card>
      ))}
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.stepTitle}>App Features</Text>
      <Text style={styles.stepDescription}>
        Features enabled for your family
      </Text>

      {[
        { icon: 'wallet', color: '#4CAF50', title: 'Finance Tracking', desc: 'Track expenses and budgets' },
        { icon: 'heart', color: '#E91E63', title: 'Couple Space', desc: 'Intimacy tracking and challenges' },
        { icon: 'barbell-outline', color: '#2196F3', title: 'Health Tracking', desc: 'Weight, workouts, and nutrition' },
        { icon: 'trophy', color: '#FF9800', title: 'Leaderboard', desc: 'Compare with other families' },
      ].map((feature, idx) => (
        <Card key={idx} style={styles.featureCard}>
          <Card.Content>
            <View style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
                <Ionicons name={feature.icon as any} size={28} color={feature.color} />
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.desc}</Text>
              </View>
              <Chip style={styles.enabledChip} textStyle={{ color: '#4CAF50' }}>✓ Enabled</Chip>
            </View>
          </Card.Content>
        </Card>
      ))}
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.reviewContainer}>
      <Text style={styles.stepTitle}>Review & Start</Text>
      
      <Card style={styles.reviewCard}>
        <Card.Content>
          <View style={styles.reviewHeader}>
            <Ionicons name="home" size={32} color="#7C4DFF" />
            <Text style={styles.reviewFamilyName}>{familyName || 'Our Family'}</Text>
          </View>
          <Text style={styles.reviewSubtitle}>{members.filter(m => m.name).length} members</Text>
          
          {members.filter(m => m.name).map((member, index) => (
            <View key={index} style={styles.reviewMember}>
              <Avatar.Text 
                size={40} 
                label={member.gender === 'male' ? '👨' : '👩'}
                style={{ backgroundColor: member.role === 'parent' ? '#E3F2FD' : '#FCE4EC' }}
              />
              <View style={styles.reviewMemberInfo}>
                <Text style={styles.reviewMemberName}>{member.name}</Text>
                <Text style={styles.reviewMemberDetails}>
                  {member.age} years • {member.role === 'parent' ? 'Parent' : 'Child'}
                </Text>
                {member.weightGoal && (
                  <Text style={styles.reviewMemberGoal}>
                    Goal: {member.weightGoal} weight
                  </Text>
                )}
              </View>
            </View>
          ))}
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        onPress={handleComplete}
        style={styles.startButton}
        contentStyle={styles.startButtonContent}
      >
        Start Using FamilyHub
      </Button>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>Step {step} of {totalSteps}</Text>
        <ProgressBar 
          progress={step / totalSteps} 
          color={theme.colors.primary} 
          style={styles.progressBar} 
        />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}

        <View style={styles.buttonContainer}>
          {step > 1 && (
            <Button
              mode="outlined"
              onPress={() => setStep(step - 1)}
              style={styles.button}
            >
              Back
            </Button>
          )}
          {step < totalSteps && (
            <Button
              mode="contained"
              onPress={() => setStep(step + 1)}
              style={styles.button}
            >
              Next
            </Button>
          )}
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  progressHeader: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  stepDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  inputCard: {
    marginBottom: 20,
    borderRadius: 12,
    elevation: 2,
  },
  input: {
    backgroundColor: 'white',
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 12,
    color: '#333',
  },
  memberCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  memberTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginLeft: 12,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  genderContainer: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedGenderMale: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  selectedGenderFemale: {
    backgroundColor: '#FCE4EC',
    borderColor: '#E91E63',
  },
  genderEmoji: {
    fontSize: 24,
  },
  addButton: {
    marginTop: 8,
    marginBottom: 24,
    borderRadius: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 8,
  },
  goalCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  goalMemberName: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  goalChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  goalChip: {
    marginRight: 8,
    borderRadius: 20,
  },
  weightInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  featureCard: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureInfo: {
    flex: 1,
    marginLeft: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  enabledChip: {
    backgroundColor: '#E8F5E9',
  },
  reviewContainer: {
    alignItems: 'center',
  },
  reviewCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    marginBottom: 24,
    elevation: 4,
  },
  reviewHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  reviewFamilyName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 12,
    color: '#333',
  },
  reviewSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  reviewMember: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  reviewMemberInfo: {
    marginLeft: 12,
    flex: 1,
  },
  reviewMemberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  reviewMemberDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  reviewMemberGoal: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 2,
    fontWeight: '500',
  },
  startButton: {
    width: '100%',
    borderRadius: 12,
  },
  startButtonContent: {
    paddingVertical: 8,
  },
});

export default FamilySetupScreen;
