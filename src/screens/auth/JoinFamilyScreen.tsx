import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Button, TextInput, Card, ProgressBar, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { useAuth } from '../../context/AuthContext';
import { useAppTheme } from '../../components/foundation/ThemeProvider';
import { GlassCard } from '../../components/atoms/GlassCard';
import { FluidButton } from '../../components/atoms/FluidButton';
import { joinFamilyWithCode, parseInviteCode, validateInviteCodeDetailed, getWordSuggestions } from '../../sync/encryption';
import { syncEngine } from '../../sync';

const JoinFamilyScreen: React.FC = () => {
  const theme = useTheme();
  const appTheme = useAppTheme();
  const { setFamily } = useFamily();
  const { completeSetup } = useAuth();

  const [inviteCode, setInviteCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wordSuggestions, setWordSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Handle input change with word suggestions
  const handleInputChange = (text: string) => {
    setInviteCode(text);
    setError(null);

    // Get last word being typed
    const words = text.toLowerCase().split(/[\s\-_]+/);
    const currentWord = words[words.length - 1];

    if (currentWord.length >= 2) {
      const suggestions = getWordSuggestions(currentWord);
      setWordSuggestions(suggestions);
      setShowSuggestions(suggestions.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  // Handle word suggestion selection
  const handleSuggestionSelect = (word: string) => {
    const words = inviteCode.toLowerCase().split(/[\s\-_]+/);
    words[words.length - 1] = word;
    const newCode = words.join('-');
    setInviteCode(newCode);
    setShowSuggestions(false);
  };

  // Handle join family
  const handleJoinFamily = async () => {
    setIsJoining(true);
    setError(null);

    try {
      const result = await joinFamilyWithCode(inviteCode);

      if (!result.success) {
        setError(result.error || 'Could not join family');
        setIsJoining(false);
        return;
      }

      // Initialize sync engine
      await syncEngine.initialize();

      // TODO: Fetch family data from server
      // For now, create placeholder family
      setFamily({
        id: await syncEngine.getState().then(() => 'family_id'),
        name: 'Joined Family',
        members: [],
        createdAt: new Date(),
        code: inviteCode,
      });

      // Mark setup complete
      await completeSetup();

      Alert.alert(
        'Welcome!',
        'You have successfully joined the family. Your data will sync automatically.',
        [{ text: 'Get Started' }]
      );
    } catch (err) {
      console.error('Error joining family:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsJoining(false);
    }
  };

  // Validate and show error
  const validateAndJoin = () => {
    const validation = validateInviteCodeDetailed(inviteCode);

    if (!validation.valid) {
      setError(validation.error || 'Invalid invite code');
      return;
    }

    handleJoinFamily();
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Join a Family</Text>
          <Text style={styles.subtitle}>
            Enter the invite code shared by your partner
          </Text>
        </View>

        <GlassCard intensity="light" elevation="medium" style={styles.card}>
          <Card.Content>
            <View style={styles.iconContainer}>
              <View style={[styles.iconBackground, { backgroundColor: appTheme.theme.colors.primaryContainer }]}>
                <Ionicons name="people" size={48} color={appTheme.theme.colors.primary} />
              </View>
            </View>

            <Text style={styles.label}>Invite Code</Text>
            <Text style={styles.hint}>
              Enter the 12-word code or paste it here
            </Text>

            <TextInput
              value={inviteCode}
              onChangeText={handleInputChange}
              placeholder="apple-beach-cloud-dance-..."
              style={styles.input}
              mode="outlined"
              multiline
              numberOfLines={4}
              autoCapitalize="none"
              autoCorrect={false}
              error={!!error}
              disabled={isJoining}
            />

            {showSuggestions && wordSuggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                <Text style={styles.suggestionsLabel}>Suggestions:</Text>
                <View style={styles.suggestions}>
                  {wordSuggestions.map((word) => (
                    <TouchableOpacity
                      key={word}
                      style={styles.suggestionChip}
                      onPress={() => handleSuggestionSelect(word)}
                    >
                      <Text style={styles.suggestionText}>{word}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={20} color={appTheme.theme.colors.error.main} />
                <Text style={[styles.errorText, { color: appTheme.theme.colors.error.main }]}>
                  {error}
                </Text>
              </View>
            )}

            <FluidButton
              onPress={validateAndJoin}
              loading={isJoining}
              variant="filled"
              size="large"
              fullWidth
              style={styles.joinButton}
            >
              Join Family
            </FluidButton>

            <Text style={styles.privacyNote}>
              <Ionicons name="shield-checkmark" size={12} color={appTheme.theme.colors.success.main} />
              {' '}Your connection is end-to-end encrypted
            </Text>
          </Card.Content>
        </GlassCard>

        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>How it works</Text>
          <View style={styles.helpStep}>
            <View style={[styles.stepNumber, { backgroundColor: appTheme.theme.colors.primaryContainer }]}>
              <Text style={[styles.stepNumberText, { color: appTheme.theme.colors.primary }]}>1</Text>
            </View>
            <Text style={styles.helpText}>
              Your partner creates a family and gets a unique invite code
            </Text>
          </View>
          <View style={styles.helpStep}>
            <View style={[styles.stepNumber, { backgroundColor: appTheme.theme.colors.primaryContainer }]}>
              <Text style={[styles.stepNumberText, { color: appTheme.theme.colors.primary }]}>2</Text>
            </View>
            <Text style={styles.helpText}>
              Enter the 12-word code to securely join their family
            </Text>
          </View>
          <View style={styles.helpStep}>
            <View style={[styles.stepNumber, { backgroundColor: appTheme.theme.colors.primaryContainer }]}>
              <Text style={[styles.stepNumberText, { color: appTheme.theme.colors.primary }]}>3</Text>
            </View>
            <Text style={styles.helpText}>
              Your data syncs automatically with end-to-end encryption
            </Text>
          </View>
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
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  card: {
    margin: 16,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  input: {
    fontSize: 14,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  suggestionsContainer: {
    marginTop: 8,
    marginBottom: 12,
  },
  suggestionsLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#E8E8F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  suggestionText: {
    fontSize: 12,
    color: '#7C4DFF',
    fontWeight: '500',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  joinButton: {
    marginTop: 16,
  },
  privacyNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
  helpSection: {
    margin: 16,
    marginTop: 8,
    padding: 16,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  helpStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '600',
  },
  helpText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default JoinFamilyScreen;
