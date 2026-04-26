import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Family,
  Member,
  Expense,
  Budget,
  SavingsGoal,
  IntimacyEntry,
  Challenge,
  WeightEntry,
  Workout,
  Meal,
  HealthSurvey,
  Achievement,
  FamilyScore,
  CustomCoupleGoal,
  CustomActivity,
} from '../types';
import { reviveAllData, ensureBoolean, reviveDates } from '../utils/reviveData';

interface FamilyContextType {
  // Family
  family: Family | null;
  members: Member[];
  currentUser: Member | null;
  setFamily: (family: Family) => void;
  addMember: (member: Omit<Member, 'id'>) => void;
  updateMember: (memberId: string, updates: Partial<Member>) => void;
  
  // Finance
  expenses: Expense[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (expenseId: string) => void;
  setBudget: (budget: Budget) => void;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateSavingsGoal: (goalId: string, amount: number) => void;
  getTotalExpenses: (month?: number, year?: number) => number;
  getExpensesByCategory: (month?: number, year?: number) => { [key: string]: number };
  
  // Intimacy
  intimacyEntries: IntimacyEntry[];
  challenges: Challenge[];
  addIntimacyEntry: (entry: Omit<IntimacyEntry, 'id'>) => void;
  completeChallenge: (challengeId: string) => void;
  addChallenge: (challenge: Omit<Challenge, 'id' | 'completed'>) => void;
  getWeeklyIntimacyScore: () => number;
  getStreak: () => number;
  
  // Custom Goals & Activities
  customGoals: CustomCoupleGoal[];
  customActivities: CustomActivity[];
  addCustomGoal: (goal: Omit<CustomCoupleGoal, 'id' | 'createdAt' | 'currentCount'>) => void;
  updateCustomGoal: (goalId: string, increment?: number) => void;
  deleteCustomGoal: (goalId: string) => void;
  addCustomActivity: (activity: Omit<CustomActivity, 'id' | 'createdAt' | 'isDefault'>) => void;
  deleteCustomActivity: (activityId: string) => void;
  getActiveGoals: () => CustomCoupleGoal[];
  getCustomActivitiesForQuickLog: () => CustomActivity[];
  
  // Health
  weightEntries: WeightEntry[];
  workouts: Workout[];
  meals: Meal[];
  healthSurveys: HealthSurvey[];
  addWeightEntry: (entry: Omit<WeightEntry, 'id'>) => void;
  addWorkout: (workout: Omit<Workout, 'id'>) => void;
  addMeal: (meal: Omit<Meal, 'id'>) => void;
  addHealthSurvey: (survey: Omit<HealthSurvey, 'id'>) => void;
  getWeightHistory: (memberId: string, days?: number) => WeightEntry[];
  getCaloriesForDay: (memberId: string, date: Date) => number;
  getWorkoutStreak: (memberId: string) => number;
  
  // Gamification
  achievements: Achievement[];
  familyScore: FamilyScore;
  refreshScore: () => void;
  getLeaderboard: () => { familyId: string; familyName: string; score: number; rank: number; isCurrentFamily: boolean }[];
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export const useFamily = () => {
  const context = useContext(FamilyContext);
  if (!context) {
    throw new Error('useFamily must be used within a FamilyProvider');
  }
  return context;
};

interface FamilyProviderProps {
  children: ReactNode;
}

export const FamilyProvider: React.FC<FamilyProviderProps> = ({ children }) => {
  const [family, setFamilyState] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  
  // Finance state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  
  // Intimacy state
  const [intimacyEntries, setIntimacyEntries] = useState<IntimacyEntry[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  
  // Health state
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [healthSurveys, setHealthSurveys] = useState<HealthSurvey[]>([]);
  
  // Gamification state
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [familyScore, setFamilyScore] = useState<FamilyScore>({
    totalScore: 0,
    healthScore: 0,
    intimacyScore: 0,
    financeScore: 0,
    weeklyProgress: 0,
    rankPercentile: 50,
  });
  
  // Custom Goals & Activities state
  const [customGoals, setCustomGoals] = useState<CustomCoupleGoal[]>([]);
  const [customActivities, setCustomActivities] = useState<CustomActivity[]>([]);

  // Load data from storage on mount
  useEffect(() => {
    loadData();
    initializeDefaultChallenges();
  }, []);

  // Initialize default custom activities
  useEffect(() => {
    initializeDefaultCustomActivities();
  }, []);

  // Save data whenever state changes
  useEffect(() => {
    if (family) {
      saveData();
      calculateScores();
    }
  }, [family, members, expenses, intimacyEntries, challenges, weightEntries, workouts, meals, customGoals, customActivities]);

  const loadData = async () => {
    try {
      const savedFamily = await AsyncStorage.getItem('family');
      const savedMembers = await AsyncStorage.getItem('members');
      const savedExpenses = await AsyncStorage.getItem('expenses');
      const savedIntimacy = await AsyncStorage.getItem('intimacyEntries');
      const savedChallenges = await AsyncStorage.getItem('challenges');
      const savedWeight = await AsyncStorage.getItem('weightEntries');
      const savedWorkouts = await AsyncStorage.getItem('workouts');
      const savedMeals = await AsyncStorage.getItem('meals');
      const savedHealthSurveys = await AsyncStorage.getItem('healthSurveys');
      const savedAchievements = await AsyncStorage.getItem('achievements');
      const savedCustomGoals = await AsyncStorage.getItem('customGoals');
      const savedCustomActivities = await AsyncStorage.getItem('customActivities');

      // Parse raw data
      const rawData = {
        family: savedFamily ? JSON.parse(savedFamily) : null,
        members: savedMembers ? JSON.parse(savedMembers) : [],
        expenses: savedExpenses ? JSON.parse(savedExpenses) : [],
        intimacyEntries: savedIntimacy ? JSON.parse(savedIntimacy) : [],
        challenges: savedChallenges ? JSON.parse(savedChallenges) : [],
        weightEntries: savedWeight ? JSON.parse(savedWeight) : [],
        workouts: savedWorkouts ? JSON.parse(savedWorkouts) : [],
        meals: savedMeals ? JSON.parse(savedMeals) : [],
        healthSurveys: savedHealthSurveys ? JSON.parse(savedHealthSurveys) : [],
        achievements: savedAchievements ? JSON.parse(savedAchievements) : [],
        customGoals: savedCustomGoals ? JSON.parse(savedCustomGoals) : [],
        customActivities: savedCustomActivities ? JSON.parse(savedCustomActivities) : [],
      };

      // Revive data types (Dates, Booleans)
      const revivedData = reviveAllData(rawData);

      // Set state with revived data
      if (revivedData.family) setFamilyState(revivedData.family);
      if (revivedData.members.length > 0) setMembers(revivedData.members);
      if (revivedData.expenses.length > 0) setExpenses(revivedData.expenses);
      if (revivedData.intimacyEntries.length > 0) setIntimacyEntries(revivedData.intimacyEntries);
      if (revivedData.challenges.length > 0) setChallenges(revivedData.challenges);
      if (revivedData.weightEntries.length > 0) setWeightEntries(revivedData.weightEntries);
      if (revivedData.workouts.length > 0) setWorkouts(revivedData.workouts);
      if (revivedData.meals.length > 0) setMeals(revivedData.meals);
      if (revivedData.healthSurveys.length > 0) setHealthSurveys(revivedData.healthSurveys);
      if (revivedData.achievements.length > 0) setAchievements(revivedData.achievements);
      if (revivedData.customGoals.length > 0) setCustomGoals(revivedData.customGoals);
      if (revivedData.customActivities.length > 0) setCustomActivities(revivedData.customActivities);
    } catch (error) {
      console.error('Error loading data:', error);
      // If loading fails, clear storage to prevent corrupted data from crashing the app
      await AsyncStorage.clear();
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem('family', JSON.stringify(family));
      await AsyncStorage.setItem('members', JSON.stringify(members));
      await AsyncStorage.setItem('expenses', JSON.stringify(expenses));
      await AsyncStorage.setItem('intimacyEntries', JSON.stringify(intimacyEntries));
      await AsyncStorage.setItem('challenges', JSON.stringify(challenges));
      await AsyncStorage.setItem('weightEntries', JSON.stringify(weightEntries));
      await AsyncStorage.setItem('workouts', JSON.stringify(workouts));
      await AsyncStorage.setItem('meals', JSON.stringify(meals));
      await AsyncStorage.setItem('healthSurveys', JSON.stringify(healthSurveys));
      await AsyncStorage.setItem('achievements', JSON.stringify(achievements));
      await AsyncStorage.setItem('customGoals', JSON.stringify(customGoals));
      await AsyncStorage.setItem('customActivities', JSON.stringify(customActivities));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const initializeDefaultCustomActivities = () => {
    const defaultActivities: Omit<CustomActivity, 'id' | 'createdAt'>[] = [
      { name: 'Quality Time', points: 20, category: 'affection', icon: 'time-outline', color: '#7C4DFF', isExplicit: false, isDefault: true },
      { name: 'Date Night', points: 50, category: 'romance', icon: 'restaurant-outline', color: '#E91E63', isExplicit: false, isDefault: true },
      { name: 'Deep Talk', points: 30, category: 'communication', icon: 'chatbubbles-outline', color: '#2196F3', isExplicit: false, isDefault: true },
      { name: 'Surprise', points: 40, category: 'romance', icon: 'gift-outline', color: '#FF9800', isExplicit: false, isDefault: true },
      { name: 'Adventure', points: 60, category: 'romance', icon: 'airplane-outline', color: '#4CAF50', isExplicit: false, isDefault: true },
      { name: 'Intimate', points: 100, category: 'intimacy', icon: 'heart', color: '#E91E63', isExplicit: false, isDefault: true },
    ];

    setCustomActivities(defaultActivities.map(a => ({ 
      ...a, 
      id: Date.now().toString() + Math.random(), 
      createdAt: new Date() 
    })));
  };

  const initializeDefaultChallenges = () => {
    const defaultChallenges: Omit<Challenge, 'id' | 'completed'>[] = [
      {
        title: 'Date Night',
        description: 'Plan a special date night together',
        points: 50,
        createdBy: 'system',
        category: 'romance',
        difficulty: 'easy',
      },
      {
        title: '7-Day Connection Challenge',
        description: 'Spend quality time together for 7 consecutive days',
        points: 100,
        createdBy: 'system',
        category: 'intimacy',
        difficulty: 'medium',
      },
      {
        title: 'Deep Conversation',
        description: 'Have a meaningful conversation about your dreams and goals',
        points: 30,
        createdBy: 'system',
        category: 'communication',
        difficulty: 'easy',
      },
      {
        title: 'Adventure Day',
        description: 'Try something new together that neither of you has done before',
        points: 75,
        createdBy: 'system',
        category: 'adventure',
        difficulty: 'medium',
      },
      {
        title: 'Love Letter',
        description: 'Write a heartfelt love letter to your partner',
        points: 40,
        createdBy: 'system',
        category: 'romance',
        difficulty: 'easy',
      },
    ];

    setChallenges(defaultChallenges.map(c => ({ ...c, id: Date.now().toString() + Math.random(), completed: false })));
  };

  const calculateScores = () => {
    // Calculate health score (0-1000)
    const healthScore = Math.min(
      1000,
      workouts.length * 10 + weightEntries.length * 5 + meals.length * 2
    );

    // Calculate intimacy score (0-1000)
    const intimacyScore = Math.min(
      1000,
      intimacyEntries.reduce((sum, entry) => sum + entry.points, 0) +
        challenges.filter(c => c.completed).length * 50
    );

    // Calculate finance score (0-1000)
    const totalSavings = savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
    const financeScore = Math.min(1000, totalSavings / 10 + expenses.length * 2);

    // Total score
    const totalScore = healthScore + intimacyScore + financeScore;

    setFamilyScore({
      totalScore,
      healthScore,
      intimacyScore,
      financeScore,
      weeklyProgress: Math.floor(Math.random() * 100), // Simulated for now
      rankPercentile: Math.floor(Math.random() * 100), // Simulated for now
    });
  };

  // Family actions
  const setFamily = (newFamily: Family) => {
    setFamilyState(newFamily);
    setMembers(newFamily.members);
    // Set current user to first parent by default
    const firstParent = newFamily.members.find(m => m.role === 'parent');
    setCurrentUser(firstParent || newFamily.members[0]);
  };

  const addMember = (member: Omit<Member, 'id'>) => {
    const newMember = { ...member, id: Date.now().toString() };
    const updatedMembers = [...members, newMember];
    setMembers(updatedMembers);
    if (family) {
      setFamilyState({ ...family, members: updatedMembers });
    }
  };

  const updateMember = (memberId: string, updates: Partial<Member>) => {
    const updatedMembers = members.map(m => 
      m.id === memberId ? { ...m, ...updates } : m
    );
    setMembers(updatedMembers);
    if (currentUser?.id === memberId) {
      setCurrentUser({ ...currentUser, ...updates });
    }
    if (family) {
      setFamilyState({ ...family, members: updatedMembers });
    }
  };

  // Finance actions
  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense = { ...expense, id: Date.now().toString() };
    setExpenses([newExpense, ...expenses]);
  };

  const deleteExpense = (expenseId: string) => {
    setExpenses(expenses.filter(e => e.id !== expenseId));
  };

  const setBudget = (budget: Budget) => {
    const existingIndex = budgets.findIndex(
      b => b.category === budget.category && b.month === budget.month && b.year === budget.year
    );
    if (existingIndex >= 0) {
      const updatedBudgets = [...budgets];
      updatedBudgets[existingIndex] = budget;
      setBudgets(updatedBudgets);
    } else {
      setBudgets([...budgets, budget]);
    }
  };

  const addSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal = { ...goal, id: Date.now().toString() };
    setSavingsGoals([...savingsGoals, newGoal]);
  };

  const updateSavingsGoal = (goalId: string, amount: number) => {
    setSavingsGoals(savingsGoals.map(g => 
      g.id === goalId ? { ...g, currentAmount: g.currentAmount + amount } : g
    ));
  };

  const getTotalExpenses = (month?: number, year?: number) => {
    const now = new Date();
    const targetMonth = month ?? now.getMonth();
    const targetYear = year ?? now.getFullYear();
    
    return expenses
      .filter(e => {
        const date = new Date(e.date);
        return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const getExpensesByCategory = (month?: number, year?: number) => {
    const now = new Date();
    const targetMonth = month ?? now.getMonth();
    const targetYear = year ?? now.getFullYear();
    
    const filtered = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
    });

    return filtered.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as { [key: string]: number });
  };

  // Intimacy actions
  const addIntimacyEntry = (entry: Omit<IntimacyEntry, 'id'>) => {
    const newEntry = { ...entry, id: Date.now().toString() };
    setIntimacyEntries([newEntry, ...intimacyEntries]);
  };

  // Custom Goals & Activities actions
  const addCustomGoal = (goal: Omit<CustomCoupleGoal, 'id' | 'createdAt' | 'currentCount'>) => {
    const newGoal: CustomCoupleGoal = { 
      ...goal, 
      id: Date.now().toString(), 
      createdAt: new Date(),
      currentCount: 0 
    };
    setCustomGoals([newGoal, ...customGoals]);
  };

  const updateCustomGoal = (goalId: string, increment: number = 1) => {
    setCustomGoals(customGoals.map(g => 
      g.id === goalId ? { ...g, currentCount: g.currentCount + increment } : g
    ));
  };

  const deleteCustomGoal = (goalId: string) => {
    setCustomGoals(customGoals.filter(g => g.id !== goalId));
  };

  const addCustomActivity = (activity: Omit<CustomActivity, 'id' | 'createdAt' | 'isDefault'>) => {
    const newActivity: CustomActivity = { 
      ...activity, 
      id: Date.now().toString(), 
      createdAt: new Date(),
      isDefault: false 
    };
    setCustomActivities([newActivity, ...customActivities]);
  };

  const deleteCustomActivity = (activityId: string) => {
    setCustomActivities(customActivities.filter(a => a.id !== activityId));
  };

  const getActiveGoals = () => {
    return customGoals.filter(g => g.isActive);
  };

  const getCustomActivitiesForQuickLog = () => {
    return customActivities
      .filter(a => !a.isExplicit || a.category === 'intimacy')
      .slice(0, 10);
  };

  const completeChallenge = (challengeId: string) => {
    setChallenges(challenges.map(c => 
      c.id === challengeId ? { ...c, completed: true, completedAt: new Date() } : c
    ));
  };

  const addChallenge = (challenge: Omit<Challenge, 'id' | 'completed'>) => {
    const newChallenge = { ...challenge, id: Date.now().toString(), completed: false };
    setChallenges([...challenges, newChallenge]);
  };

  const getWeeklyIntimacyScore = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    return intimacyEntries
      .filter(e => new Date(e.date) >= weekAgo)
      .reduce((sum, e) => sum + e.points, 0);
  };

  const getStreak = () => {
    if (intimacyEntries.length === 0) return 0;
    
    const sorted = [...intimacyEntries].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const entry of sorted) {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
        currentDate = entryDate;
      } else if (diffDays > streak) {
        break;
      }
    }
    
    return streak;
  };

  // Health actions
  const addWeightEntry = (entry: Omit<WeightEntry, 'id'>) => {
    const newEntry = { ...entry, id: Date.now().toString() };
    setWeightEntries([newEntry, ...weightEntries]);
  };

  const addWorkout = (workout: Omit<Workout, 'id'>) => {
    const newWorkout = { ...workout, id: Date.now().toString() };
    setWorkouts([newWorkout, ...workouts]);
  };

  const addMeal = (meal: Omit<Meal, 'id'>) => {
    const newMeal = { ...meal, id: Date.now().toString() };
    setMeals([newMeal, ...meals]);
  };

  const addHealthSurvey = (survey: Omit<HealthSurvey, 'id'>) => {
    const newSurvey = { ...survey, id: Date.now().toString() };
    setHealthSurveys([newSurvey, ...healthSurveys]);
  };

  const getWeightHistory = (memberId: string, days = 30) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return weightEntries
      .filter(e => e.memberId === memberId && new Date(e.date) >= cutoffDate)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const getCaloriesForDay = (memberId: string, date: Date) => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    return meals
      .filter(m => 
        m.memberId === memberId && 
        new Date(m.date) >= startOfDay && 
        new Date(m.date) <= endOfDay
      )
      .reduce((sum, m) => sum + m.calories, 0);
  };

  const getWorkoutStreak = (memberId: string) => {
    const memberWorkouts = workouts.filter(w => w.memberId === memberId);
    if (memberWorkouts.length === 0) return 0;
    
    const sorted = [...memberWorkouts].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const workout of sorted) {
      const workoutDate = new Date(workout.date);
      workoutDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
        currentDate = workoutDate;
      } else if (diffDays > streak) {
        break;
      }
    }
    
    return streak;
  };

  // Gamification
  const refreshScore = () => {
    calculateScores();
  };

  const getLeaderboard = () => {
    // Simulated leaderboard data
    const mockFamilies = [
      { familyId: '1', familyName: 'The Smiths', score: 2500 },
      { familyId: '2', familyName: 'The Johnsons', score: 2200 },
      { familyId: '3', familyName: 'Your Family', score: familyScore.totalScore },
      { familyId: '4', familyName: 'The Browns', score: 1800 },
      { familyId: '5', familyName: 'The Davids', score: 1500 },
    ];

    return mockFamilies
      .sort((a, b) => b.score - a.score)
      .map((f, index) => ({
        ...f,
        rank: index + 1,
        isCurrentFamily: f.familyId === '3',
      }));
  };

  return (
    <FamilyContext.Provider
      value={{
        family,
        members,
        currentUser,
        setFamily,
        addMember,
        updateMember,
        expenses,
        budgets,
        savingsGoals,
        addExpense,
        deleteExpense,
        setBudget,
        addSavingsGoal,
        updateSavingsGoal,
        getTotalExpenses,
        getExpensesByCategory,
        intimacyEntries,
        challenges,
        addIntimacyEntry,
        completeChallenge,
        addChallenge,
        getWeeklyIntimacyScore,
        getStreak,
        weightEntries,
        workouts,
        meals,
        healthSurveys,
        addWeightEntry,
        addWorkout,
        addMeal,
        addHealthSurvey,
        getWeightHistory,
        getCaloriesForDay,
        getWorkoutStreak,
        achievements,
        familyScore,
        refreshScore,
        getLeaderboard,
        customGoals,
        customActivities,
        addCustomGoal,
        updateCustomGoal,
        deleteCustomGoal,
        addCustomActivity,
        deleteCustomActivity,
        getActiveGoals,
        getCustomActivitiesForQuickLog,
      }}
    >
      {children}
    </FamilyContext.Provider>
  );
};
