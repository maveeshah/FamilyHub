// Utility functions to revive data types after AsyncStorage JSON.parse()
// AsyncStorage stores everything as strings, so Date objects and booleans need revival

/**
 * Checks if a value is a valid ISO date string
 */
const isISODateString = (value: any): boolean => {
  if (typeof value !== 'string') return false;
  // ISO date regex pattern
  const isoPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})?$/;
  if (!isoPattern.test(value)) return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
};

/**
 * Revives Date objects in parsed JSON data
 */
export const reviveDates = (obj: any): any => {
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string' && isISODateString(obj)) {
    return new Date(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => reviveDates(item));
  }
  
  if (typeof obj === 'object') {
    const revived: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        // Special handling for known date fields
        if (key === 'date' || key === 'createdAt' || key === 'completedAt' || key === 'unlockedAt' || key.endsWith('Date')) {
          if (typeof obj[key] === 'string' && isISODateString(obj[key])) {
            revived[key] = new Date(obj[key]);
          } else {
            revived[key] = reviveDates(obj[key]);
          }
        } else {
          revived[key] = reviveDates(obj[key]);
        }
      }
    }
    return revived;
  }
  
  return obj;
};

/**
 * Ensures a value is a boolean
 */
export const ensureBoolean = (value: any): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  return Boolean(value);
};

/**
 * Revives Challenge objects with proper boolean types
 */
export const reviveChallenge = (challenge: any): any => {
  if (!challenge || typeof challenge !== 'object') return challenge;
  
  return {
    ...challenge,
    completed: ensureBoolean(challenge.completed),
    completedAt: challenge.completedAt ? reviveDates(challenge.completedAt) : undefined,
  };
};

/**
 * Revives IntimacyEntry objects with proper boolean types
 */
export const reviveIntimacyEntry = (entry: any): any => {
  if (!entry || typeof entry !== 'object') return entry;
  
  return {
    ...entry,
    isPrivate: ensureBoolean(entry.isPrivate),
    date: reviveDates(entry.date),
  };
};

/**
 * Revives Achievement objects with proper boolean types
 */
export const reviveAchievement = (achievement: any): any => {
  if (!achievement || typeof achievement !== 'object') return achievement;
  
  return {
    ...achievement,
    unlocked: ensureBoolean(achievement.unlocked),
    unlockedAt: achievement.unlockedAt ? reviveDates(achievement.unlockedAt) : undefined,
  };
};

/**
 * Revives Expense objects with proper boolean types
 */
export const reviveExpense = (expense: any): any => {
  if (!expense || typeof expense !== 'object') return expense;
  
  return {
    ...expense,
    isShared: ensureBoolean(expense.isShared),
    date: reviveDates(expense.date),
  };
};

/**
 * Main function to revive all loaded data types
 */
export const reviveAllData = (data: {
  family?: any;
  members?: any[];
  expenses?: any[];
  intimacyEntries?: any[];
  challenges?: any[];
  weightEntries?: any[];
  workouts?: any[];
  meals?: any[];
  healthSurveys?: any[];
  achievements?: any[];
  customGoals?: any[];
  customActivities?: any[];
}) => {
  return {
    family: data.family ? reviveDates(data.family) : null,
    members: data.members ? data.members.map(reviveDates) : [],
    expenses: data.expenses ? data.expenses.map(reviveExpense) : [],
    intimacyEntries: data.intimacyEntries ? data.intimacyEntries.map(reviveIntimacyEntry) : [],
    challenges: data.challenges ? data.challenges.map(reviveChallenge) : [],
    weightEntries: data.weightEntries ? data.weightEntries.map(reviveDates) : [],
    workouts: data.workouts ? data.workouts.map(reviveDates) : [],
    meals: data.meals ? data.meals.map(reviveDates) : [],
    healthSurveys: data.healthSurveys ? data.healthSurveys.map(reviveDates) : [],
    achievements: data.achievements ? data.achievements.map(reviveAchievement) : [],
    customGoals: data.customGoals ? data.customGoals.map(reviveDates) : [],
    customActivities: data.customActivities ? data.customActivities.map(reviveDates) : [],
  };
};
