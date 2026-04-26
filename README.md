# FamilyHub - Family Management Mobile App

A comprehensive React Native/Expo mobile application for couples and families to manage finances, health goals, and intimate life with gamification features.

## Features

### 1. Family Management
- **Family Setup**: Multi-step onboarding to configure family members
- **Member Profiles**: Track age, gender, weight goals for each family member
- **Privacy**: Local-first data storage with AsyncStorage

### 2. Finance Management
- **Expense Tracking**: Log expenses by category (Food, Utilities, Transport, etc.)
- **Budget Planning**: Set monthly budgets and track spending
- **Shared Expenses**: Mark expenses as shared between family members
- **Visual Reports**: See spending breakdown by category

### 3. Couple Space (Intimacy Management)
- **Points System**: Earn points for intimate activities and quality time
- **Activity Logging**: Track dates, conversations, surprises, and intimate moments
- **Mood & Connection Tracking**: Rate mood and connection levels (1-10)
- **Challenges**: Complete couple challenges for bonus points
  - Date Night Challenge
  - 7-Day Connection Challenge
  - Deep Conversation Challenge
  - Adventure Challenge
  - Love Letter Challenge
- **Streak Tracking**: Track consecutive days of connection

### 4. Health & Wellness
- **Weight Tracking**: Log weight with goals (lose/maintain/gain)
- **Workout Logging**: Track exercises with calories burned
- **Nutrition Tracking**: Log meals with macros (protein, carbs, fat)
- **Daily Stats**: View calories consumed vs burned
- **Workout Streaks**: Track consecutive workout days
- **Health Goals**: Different goals for different family members

### 5. Surveys & Discovery
- **Relationship Surveys**: Weekly check-ins, love language quizzes, intimacy temperature
- **Conversation Starters**: Deep questions to spark meaningful conversations
- **Suggested Content**: Date ideas, articles, activities based on preferences
- **Points for Surveys**: Earn 25 points for completing each survey

### 6. Gamification & Leaderboard
- **Family Score**: Combined score from Health, Intimacy, and Finance activities
- **Anonymous Leaderboard**: Compare with other families anonymously
- **Percentile Ranking**: See where you rank (e.g., "Top 20%")
- **Achievement Badges**: Unlock badges for milestones
- **Weekly Progress**: Track weekly goal completion

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation (Bottom Tabs + Stack)
- **UI Components**: React Native Paper
- **State Management**: React Context with AsyncStorage
- **Icons**: Ionicons via @expo/vector-icons
- **Slider**: @react-native-community/slider

## Project Structure

```
src/
├── components/        # Reusable UI components
├── navigation/        # Navigation configuration
│   └── AppNavigator.tsx
├── screens/           # Screen components
│   ├── auth/
│   │   └── FamilySetupScreen.tsx
│   ├── dashboard/
│   │   ├── DashboardScreen.tsx
│   │   └── LeaderboardScreen.tsx
│   ├── finances/
│   │   └── FinancesScreen.tsx
│   ├── health/
│   │   └── HealthScreen.tsx
│   └── intimacy/
│       ├── CoupleScreen.tsx
│       └── SurveysScreen.tsx
├── context/
│   └── FamilyContext.tsx    # Global state management
├── types/
│   └── index.ts             # TypeScript interfaces
└── App.tsx                  # Main app entry
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Installation

1. Navigate to the project directory:
```bash
cd /home/mavee/CascadeProjects/windsurf-project/mobile-app/FamilyHub
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on device/simulator:
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## Usage

### First Launch
1. Complete the family setup wizard
2. Add family members (parents and children)
3. Set weight goals for each member
4. Choose which features to enable

### Daily Use
- **Dashboard**: View family score and quick stats
- **Money Tab**: Log expenses and track budgets
- **Us Tab**: Log intimate moments and complete challenges
- **Health Tab**: Log weight, workouts, and meals
- **Score Tab**: View leaderboard and achievements

### Data Storage
All data is stored locally on the device using AsyncStorage. No cloud account required.

## Scoring System

Points are awarded for:
- **Health Activities**:
  - Workouts: 10 points each
  - Weight entries: 5 points each
  - Meals logged: 2 points each

- **Intimacy Activities**:
  - Quality Time: 20 points
  - Date Night: 50 points
  - Deep Talk: 30 points
  - Surprise: 40 points
  - Intimate: 100 points
  - Adventure: 60 points

- **Challenges**:
  - Easy: 30-50 points
  - Medium: 75-100 points
  - Hard: 150+ points

- **Surveys**: 25 points each

- **Finance**:
  - Savings: Points based on amount saved
  - Budget compliance: Bonus points

## Customization

### Adding New Challenges
Edit the `initializeDefaultChallenges` function in `src/context/FamilyContext.tsx`:

```typescript
const newChallenge = {
  title: 'Your Challenge',
  description: 'Description here',
  points: 50,
  createdBy: 'system',
  category: 'romance',
  difficulty: 'medium',
};
```

### Adding New Surveys
Edit the `sampleSurveys` array in `src/screens/intimacy/SurveysScreen.tsx`.

### Adding New Workout Types
Edit the `workoutTypes` array in `src/screens/health/HealthScreen.tsx`.

## Privacy & Security

- All data stored locally on device
- No internet connection required
- No personal data transmitted to servers
- Intimate data marked as private
- Optional: Implement biometric authentication for sensitive sections

## Future Enhancements

- Cloud sync between devices
- Push notifications for reminders
- Photo capture for receipts and meal logging
- Export data to CSV/Excel
- Biometric authentication
- Custom challenge creation
- Advanced analytics and charts
- Integration with fitness wearables
- Calendar integration

## License

MIT License - Feel free to use and modify for your family!

## Support

For questions or issues, refer to the project documentation or create an issue in the repository.
