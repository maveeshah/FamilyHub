import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Card, Button, Dialog, Portal, RadioButton, TextInput, Chip, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { CoupleSurvey, SurveyQuestion } from '../../types';

const sampleSurveys = [
  {
    id: '1',
    title: 'Weekly Check-In',
    description: 'How connected do you feel this week?',
    questions: [
      { id: 'q1', question: 'How satisfied are you with our communication?', type: 'rating' },
      { id: 'q2', question: 'Do you feel appreciated by your partner?', type: 'rating' },
      { id: 'q3', question: 'What\'s one thing I could do to make you happier?', type: 'text' },
    ] as SurveyQuestion[],
  },
  {
    id: '2',
    title: 'Love Language Quiz',
    description: 'Discover how you prefer to give and receive love',
    questions: [
      { id: 'q1', question: 'I feel most loved when my partner...', type: 'choice', options: ['Gives me gifts', 'Spends quality time with me', 'Says kind words', 'Helps with tasks', 'Physical affection'] },
      { id: 'q2', question: 'My favorite way to show love is...', type: 'choice', options: ['Buying gifts', 'Planning dates', 'Writing notes', 'Doing chores', 'Cuddling'] },
    ] as SurveyQuestion[],
  },
  {
    id: '3',
    title: 'Intimacy Temperature',
    description: 'Check the heat level in your relationship',
    questions: [
      { id: 'q1', question: 'How often would you like to be intimate?', type: 'choice', options: ['Daily', 'Few times a week', 'Weekly', 'Few times a month'] },
      { id: 'q2', question: 'Rate your current intimacy satisfaction (1-10)', type: 'rating' },
      { id: 'q3', question: 'What would improve our intimate life?', type: 'text' },
    ] as SurveyQuestion[],
  },
  {
    id: '4',
    title: 'Sexual Preferences & Boundaries',
    description: 'A private survey to understand each other better',
    isExplicit: true,
    questions: [
      { id: 'q1', question: 'What makes you feel most desired?', type: 'text' },
      { id: 'q2', question: 'Rate importance of foreplay (1-10)', type: 'rating' },
      { id: 'q3', question: 'Any fantasies you\'d like to explore?', type: 'text' },
    ] as SurveyQuestion[],
  },
];

const articles = [
  {
    id: '1',
    title: '10 Date Night Ideas at Home',
    description: 'Spice up your evenings without leaving the house',
    icon: 'home',
    category: 'romance',
    readTime: 5,
    content: 'Transform your living room into a cozy cinema with homemade popcorn and a movie marathon. Try cooking a new recipe together - the teamwork in the kitchen builds connection. Have a themed dinner night where you dress up and cook cuisine from a different country. Create a DIY spa night with massages and face masks. Build a blanket fort and have a picnic inside. Play board games or cards with fun stakes. Have a dance party in your living room. Write love letters to each other and read them aloud. Do a puzzle together while enjoying wine. Stargaze from your balcony or backyard.',
  },
  {
    id: '2',
    title: 'The Art of Meaningful Conversation',
    description: 'Deep questions to strengthen your emotional bond',
    icon: 'chatbubble',
    category: 'communication',
    readTime: 4,
    content: 'Beyond "How was your day?" lies a world of connection waiting to be explored. Try asking: "What\'s something you\'ve been thinking about lately that you haven\'t shared?" or "What\'s a childhood memory that shaped who you are?" Ask about dreams, fears, and aspirations. Share your gratitude for specific things your partner does. Discuss your vision for the future - where do you see yourselves in 5 years? Talk about your love languages and how you prefer to give and receive affection.',
  },
  {
    id: '3',
    title: 'Building Intimacy Beyond the Bedroom',
    description: 'Emotional and physical connection in everyday moments',
    icon: 'heart',
    category: 'intimacy',
    readTime: 6,
    content: 'Intimacy isn\'t just about sex - it\'s about feeling truly seen and known by your partner. Small gestures matter: a lingering hug when you reunite, holding hands while walking, eye contact during conversations. Create rituals of connection: a morning kiss, checking in during the day, a bedtime cuddle. Share vulnerabilities and be a safe space for each other. Physical touch throughout the day builds anticipation and maintains connection. Remember: intimacy is built in the small moments, not just grand gestures.',
  },
  {
    id: '4',
    title: 'Keeping the Spark Alive',
    description: 'Strategies for maintaining passion long-term',
    icon: 'flame',
    category: 'relationship',
    readTime: 7,
    content: 'Long-term relationships require intentional effort to maintain passion. Schedule regular date nights and treat them as sacred. Flirt with each other - send playful texts throughout the day. Try new experiences together; novelty creates bonding hormones. Surprise each other with small gifts or gestures. Maintain your individuality and give each other space to grow. Communicate openly about your desires and needs. Physical intimacy is important, but so is emotional intimacy - make time for both.',
  },
  {
    id: '5',
    title: 'Understanding Each Other\'s Needs',
    description: 'A guide to better communication about desires',
    icon: 'compass',
    category: 'communication',
    readTime: 5,
    content: 'Everyone has different needs in a relationship. Some need more physical touch, others need words of affirmation. The key is understanding and respecting these differences. Create a safe space for sharing without judgment. Use "I" statements instead of accusations. Listen to understand, not to respond. Validate your partner\'s feelings even if you don\'t fully understand them. Ask clarifying questions. Remember that needs can change over time - check in regularly.',
  },
];

const conversationStarters = [
  "What made you fall in love with me?",
  "What's your favorite memory of us?",
  "Where do you see us in 5 years?",
  "What's something you admire about me?",
  "What was your first impression of me?",
  "What's a dream you've never shared with anyone?",
  "What makes you feel most loved?",
  "What's one thing you want us to do together?",
  "What's your love language?",
  "What are you most grateful for in our relationship?",
];

const dailyChallenges = [
  { id: '1', title: 'Send a flirty text', points: 15, icon: 'phone-portrait' },
  { id: '2', title: 'Cook dinner together', points: 30, icon: 'restaurant' },
  { id: '3', title: 'Give a 10-second hug', points: 10, icon: 'people' },
  { id: '4', title: 'Share 3 things you appreciate', points: 20, icon: 'star' },
  { id: '5', title: 'Try something new in bed', points: 50, icon: 'heart', isExplicit: true },
];

const SurveysScreen: React.FC = () => {
  const theme = useTheme();
  const { addIntimacyEntry } = useFamily();
  
  const [activeSurvey, setActiveSurvey] = useState<CoupleSurvey | null>(null);
  const [activeArticle, setActiveArticle] = useState<typeof articles[0] | null>(null);
  const [answers, setAnswers] = useState<{ [key: string]: string | number }>({});
  const [dialogVisible, setDialogVisible] = useState(false);
  const [articleDialogVisible, setArticleDialogVisible] = useState(false);
  const [completedSurveys, setCompletedSurveys] = useState<string[]>([]);
  const [currentStarterIndex, setCurrentStarterIndex] = useState(0);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);

  const startSurvey = (survey: typeof sampleSurveys[0]) => {
    setActiveSurvey(survey as CoupleSurvey);
    setAnswers({});
    setDialogVisible(true);
  };

  const submitSurvey = () => {
    if (activeSurvey) {
      // Award points for completing survey
      addIntimacyEntry({
        date: new Date(),
        points: 25,
        mood: 8,
        connection: 8,
        activity: 'Completed Survey',
        notes: `Completed: ${activeSurvey.title}`,
        isPrivate: true,
      });
      
      setCompletedSurveys([...completedSurveys, activeSurvey.id]);
      setDialogVisible(false);
      setActiveSurvey(null);
      setAnswers({});
    }
  };

  const ArticleCard: React.FC<{ article: typeof articles[0] }> = ({ article }) => (
    <TouchableOpacity 
      onPress={() => {
        setActiveArticle(article);
        setArticleDialogVisible(true);
      }}
    >
      <Card style={styles.articleCard}>
        <Card.Content>
          <View style={styles.articleRow}>
            <View style={[styles.articleIcon, { backgroundColor: getCategoryColor(article.category) + '20' }]}>
              <Ionicons name={article.icon as any} size={28} color={getCategoryColor(article.category)} />
            </View>
            <View style={styles.articleInfo}>
              <Text style={styles.articleTitle}>{article.title}</Text>
              <Text style={styles.articleDescription}>{article.description}</Text>
              <View style={styles.articleMeta}>
                <Chip compact style={[styles.categoryChip, { backgroundColor: getCategoryColor(article.category) + '20' }]}>
                  <Text style={[styles.categoryText, { color: getCategoryColor(article.category) }]}>
                    {article.category}
                  </Text>
                </Chip>
                <Text style={styles.readTime}>{article.readTime} min read</Text>
              </View>
            </View>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      romance: '#E91E63',
      communication: '#2196F3',
      intimacy: '#9C27B0',
      relationship: '#FF9800',
    };
    return colors[category] || '#7C4DFF';
  };

  const handleCompleteChallenge = (challenge: typeof dailyChallenges[0]) => {
    addIntimacyEntry({
      date: new Date(),
      points: challenge.points,
      mood: 8,
      connection: 8,
      activity: `Daily Challenge: ${challenge.title}`,
      isPrivate: challenge.isExplicit || false,
    });
    setCompletedChallenges([...completedChallenges, challenge.id]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Discover More</Text>
          <Text style={styles.title}>Surveys & Quizzes</Text>
          <Text style={styles.subtitle}>Deepen your connection together</Text>
        </View>
      </View>

      {/* Suggested Content */}
      <Text style={styles.sectionTitle}>Recommended for You</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.contentScroll}>
        {articles.slice(0, 3).map((article) => (
          <TouchableOpacity 
            key={article.id} 
            style={styles.contentCardContainer}
            onPress={() => {
              setActiveArticle(article);
              setArticleDialogVisible(true);
            }}
          >
            <Card style={styles.featuredCard}>
              <Card.Content>
                <View style={[styles.featuredIcon, { backgroundColor: getCategoryColor(article.category) + '20' }]}>
                  <Ionicons name={article.icon as any} size={32} color={getCategoryColor(article.category)} />
                </View>
                <Text style={styles.featuredTitle}>{article.title}</Text>
                <Text style={styles.featuredDescription}>{article.description}</Text>
                <View style={styles.featuredMeta}>
                  <Chip compact style={[styles.categoryChip, { backgroundColor: getCategoryColor(article.category) + '20' }]}>
                    <Text style={[styles.categoryText, { color: getCategoryColor(article.category) }]}>
                      {article.category}
                    </Text>
                  </Chip>
                  <Text style={styles.readTime}>{article.readTime} min read</Text>
                </View>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Daily Challenges */}
      <Text style={styles.sectionTitle}>Daily Challenges</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.challengesScroll}
        contentContainerStyle={styles.challengesContainer}
      >
        {dailyChallenges.map((challenge) => (
          <Card key={challenge.id} style={[styles.challengeCard, completedChallenges.includes(challenge.id) && styles.completedChallenge]}>
            <Card.Content>
              <View style={styles.challengeIcon}>
                <Ionicons name={challenge.icon as any} size={28} color={completedChallenges.includes(challenge.id) ? '#999' : '#E91E63'} />
              </View>
              <Text style={[styles.challengeTitle, completedChallenges.includes(challenge.id) && styles.completedText]}>
                {challenge.title}
              </Text>
              <Text style={styles.challengePoints}>+{challenge.points} pts</Text>
              <Button
                mode="contained"
                compact
                disabled={completedChallenges.includes(challenge.id)}
                onPress={() => handleCompleteChallenge(challenge)}
                style={styles.completeButton}
              >
                {completedChallenges.includes(challenge.id) ? 'Done' : 'Complete'}
              </Button>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>

      {/* Articles Section */}
      <Text style={styles.sectionTitle}>Articles & Insights</Text>
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}

      {/* Surveys Section */}
      <Text style={styles.sectionTitle}>Surveys & Quizzes</Text>
      {sampleSurveys.map((survey) => (
        <Card key={survey.id} style={styles.surveyCard}>
          <Card.Content>
            <View style={styles.surveyHeader}>
              <View style={styles.surveyInfo}>
                <Text style={styles.surveyTitle}>{survey.title}</Text>
                <Text style={styles.surveyDescription}>{survey.description}</Text>
                <Text style={styles.surveyQuestions}>{survey.questions.length} questions • +25 points</Text>
              </View>
              {completedSurveys.includes(survey.id) ? (
                <Chip style={styles.completedChip}>Completed</Chip>
              ) : (
                <Button
                  mode="contained"
                  onPress={() => startSurvey(survey)}
                  compact
                >
                  Start
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>
      ))}

      {/* Conversation Starters */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Conversation Starters</Text>
        <Button 
          mode="text" 
          compact 
          icon="shuffle"
          onPress={() => setCurrentStarterIndex((prev) => (prev + 1) % conversationStarters.length)}
        >
          Next
        </Button>
      </View>
      <Card style={styles.starterCard}>
        <Card.Content>
          <View style={styles.starterIconContainer}>
            <Ionicons name="chatbubble-ellipses" size={32} color="#E91E63" />
          </View>
          <Text style={styles.starterQuestion}>
            "{conversationStarters[currentStarterIndex]}"
          </Text>
          <Button 
            mode="contained" 
            style={styles.starterButton}
            onPress={() => {
              addIntimacyEntry({
                date: new Date(),
                points: 15,
                mood: 8,
                connection: 8,
                activity: 'Deep Conversation',
                isPrivate: false,
              });
            }}
          >
            Log Conversation (+15 pts)
          </Button>
        </Card.Content>
      </Card>

      <View style={{ height: 50 }} />

      {/* Survey Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)} style={styles.dialog}>
          <Dialog.Title>{activeSurvey?.title}</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <ScrollView>
              {activeSurvey?.questions.map((question, index) => (
                <View key={question.id} style={styles.questionContainer}>
                  <Text style={styles.questionText}>
                    {index + 1}. {question.question}
                  </Text>
                  
                  {question.type === 'rating' && (
                    <View style={styles.ratingContainer}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <Chip
                          key={num}
                          selected={answers[question.id] === num}
                          onPress={() => setAnswers({ ...answers, [question.id]: num })}
                          style={styles.ratingChip}
                        >
                          {num}
                        </Chip>
                      ))}
                    </View>
                  )}
                  
                  {question.type === 'choice' && question.options && (
                    <RadioButton.Group
                      onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
                      value={answers[question.id] as string}
                    >
                      {question.options.map((option) => (
                        <RadioButton.Item key={option} label={option} value={option} />
                      ))}
                    </RadioButton.Group>
                  )}
                  
                  {question.type === 'text' && (
                    <TextInput
                      value={answers[question.id] as string || ''}
                      onChangeText={(text) => setAnswers({ ...answers, [question.id]: text })}
                      multiline
                      numberOfLines={3}
                      style={styles.textInput}
                    />
                  )}
                </View>
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={submitSurvey} mode="contained">
              Submit (+25 pts)
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Article Reader Dialog */}
      <Portal>
        <Dialog visible={articleDialogVisible} onDismiss={() => setArticleDialogVisible(false)} style={styles.articleDialog}>
          <Dialog.Title>{activeArticle?.title}</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <ScrollView>
              <View style={styles.articleContent}>
                <View style={styles.articleMetaHeader}>
                  <Chip compact style={[styles.articleCategoryChip, { backgroundColor: getCategoryColor(activeArticle?.category || '') + '20' }]}>
                    <Text style={[styles.categoryText, { color: getCategoryColor(activeArticle?.category || '') }]}>
                      {activeArticle?.category}
                    </Text>
                  </Chip>
                  <Text style={styles.articleReadTime}>{activeArticle?.readTime} min read</Text>
                </View>
                <Text style={styles.articleBody}>{activeArticle?.content}</Text>
              </View>
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setArticleDialogVisible(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#F3E5F5',
  },
  headerContent: {
    gap: 4,
  },
  greeting: {
    fontSize: 14,
    color: '#7B1FA2',
    fontWeight: '500',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 15,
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
  
  // Daily Challenges Styles
  challengesScroll: {
    maxHeight: 200,
  },
  challengesContainer: {
    paddingHorizontal: 12,
    gap: 12,
  },
  challengeCard: {
    width: 140,
    borderRadius: 16,
    elevation: 2,
    backgroundColor: 'white',
  },
  completedChallenge: {
    opacity: 0.7,
    backgroundColor: '#F5F5F5',
  },
  challengeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FCE4EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  challengeTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  challengePoints: {
    fontSize: 12,
    color: '#E91E63',
    textAlign: 'center',
    marginBottom: 12,
  },
  completeButton: {
    borderRadius: 8,
    backgroundColor: '#E91E63',
  },
  
  // Article Styles
  articleCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    elevation: 2,
  },
  articleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  articleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  articleInfo: {
    flex: 1,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  articleDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    lineHeight: 18,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryChip: {
    height: 24,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  readTime: {
    fontSize: 12,
    color: '#999',
  },
  articleDialog: {
    maxHeight: '85%',
  },
  articleContent: {
    padding: 8,
  },
  articleMetaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  articleCategoryChip: {
    height: 28,
  },
  articleReadTime: {
    fontSize: 14,
    color: '#666',
  },
  articleBody: {
    fontSize: 15,
    lineHeight: 24,
    color: '#333',
  },
  contentScroll: {
    paddingLeft: 16,
  },
  contentCardContainer: {
    width: 260,
    marginRight: 12,
  },
  featuredCard: {
    borderRadius: 16,
    elevation: 3,
    height: 200,
  },
  featuredIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featuredTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  featuredDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 'auto',
  },
  contentRow: {
    flexDirection: 'row',
  },
  contentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentInfo: {
    marginLeft: 12,
    flex: 1,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  contentDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  contentTypeChip: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  surveyCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
  },
  surveyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  surveyInfo: {
    flex: 1,
  },
  surveyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  surveyDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  surveyQuestions: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  completedChip: {
    backgroundColor: '#C8E6C9',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  starterIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FCE4EC',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  starterCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#FCE4EC',
  },
  starterQuestion: {
    fontSize: 18,
    fontStyle: 'italic',
    color: '#E91E63',
    marginBottom: 12,
  },
  starterButton: {
    borderColor: '#E91E63',
  },
  dialog: {
    maxHeight: '80%',
  },
  dialogScroll: {
    paddingHorizontal: 0,
  },
  questionContainer: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  ratingChip: {
    margin: 4,
    minWidth: 40,
  },
  textInput: {
    backgroundColor: 'white',
  },
});

export default SurveysScreen;
