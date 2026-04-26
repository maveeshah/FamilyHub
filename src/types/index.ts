// Family Types
export interface Member {
  id: string;
  name: string;
  role: 'parent' | 'child';
  age: number;
  avatar: string;
  gender: 'male' | 'female';
  weightGoal?: 'lose' | 'maintain' | 'gain';
  targetWeight?: number;
  currentWeight?: number;
}

export interface Family {
  id: string;
  name: string;
  members: Member[];
  createdAt: Date;
  code: string; // Invite code
}

// Finance Types
export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: Date;
  paidBy: string; // memberId
  receipt?: string;
  isShared: boolean;
}

export type ExpenseCategory = 
  | 'food' 
  | 'utilities' 
  | 'transportation' 
  | 'entertainment' 
  | 'health' 
  | 'education' 
  | 'shopping' 
  | 'other';

export interface Budget {
  category: ExpenseCategory;
  limit: number;
  month: number;
  year: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: Date;
}

// Intimacy/Couple Types
export interface IntimacyEntry {
  id: string;
  date: Date;
  points: number;
  mood: number; // 1-10
  connection: number; // 1-10
  activity: string;
  notes?: string;
  isPrivate: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  points: number;
  completed: boolean;
  completedAt?: Date;
  createdBy: 'system' | 'user';
  category: 'romance' | 'communication' | 'adventure' | 'intimacy';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface CoupleSurvey {
  id: string;
  title: string;
  questions: SurveyQuestion[];
  completedAt?: Date;
  results?: SurveyResult;
}

export interface SurveyQuestion {
  id: string;
  question: string;
  type: 'rating' | 'text' | 'choice';
  options?: string[];
}

export interface SurveyResult {
  [questionId: string]: string | number;
}

// Custom Couple Goals & Activities
export interface CustomCoupleGoal {
  id: string;
  title: string;
  description?: string;
  category: 'intimacy' | 'romance' | 'communication' | 'adventure' | 'other';
  targetFrequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  targetCount: number;
  currentCount: number;
  pointsPerCompletion: number;
  createdAt: Date;
  isActive: boolean;
  isExplicit: boolean; // For private/NSFW goals
  icon?: string;
  color?: string;
}

export interface CustomActivity {
  id: string;
  name: string;
  points: number;
  category: 'intimacy' | 'romance' | 'affection' | 'communication' | 'other';
  icon: string;
  color: string;
  isExplicit: boolean; // For private/NSFW activities
  isDefault: boolean; // System vs user-created
  createdAt: Date;
}

export interface ContentArticle {
  id: string;
  title: string;
  description: string;
  content: string;
  category: 'intimacy' | 'communication' | 'romance' | 'relationship';
  readTime: number;
  icon: string;
  isPremium: boolean;
}

// Health Types
export interface WeightEntry {
  id: string;
  date: Date;
  weight: number;
  memberId: string;
  notes?: string;
}

export interface Workout {
  id: string;
  type: string;
  duration: number; // minutes
  calories: number;
  date: Date;
  memberId: string;
  intensity: 'low' | 'medium' | 'high';
  notes?: string;
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  photo?: string;
  date: Date;
  memberId: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface HealthSurvey {
  id: string;
  date: Date;
  memberId: string;
  energyLevel: number; // 1-10
  sleepQuality: number; // 1-10
  stressLevel: number; // 1-10
  mood: number; // 1-10
  notes?: string;
}

// Gamification Types
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'health' | 'intimacy' | 'finance' | 'general';
  requirement: number;
  currentProgress: number;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface FamilyScore {
  totalScore: number;
  healthScore: number;
  intimacyScore: number;
  financeScore: number;
  weeklyProgress: number;
  rankPercentile: number;
}

export interface LeaderboardEntry {
  familyId: string;
  familyName: string;
  score: number;
  rank: number;
  isCurrentFamily: boolean;
}

// User/Auth Types
export interface User {
  id: string;
  email: string;
  name: string;
  familyId: string;
  memberId: string;
  createdAt: Date;
}

// Navigation Types
export type RootStackParamList = {
  Main: undefined;
  Login: undefined;
  Register: undefined;
  FamilySetup: undefined;
  IntimacyDetail: { entryId: string };
  ChallengeDetail: { challengeId: string };
  ExpenseDetail: { expenseId: string };
  MemberProfile: { memberId: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Finances: undefined;
  Couple: undefined;
  Health: undefined;
  Leaderboard: undefined;
};
