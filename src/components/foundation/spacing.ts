// 4px Grid System
// Based on 4px base unit for consistent spacing

export const Spacing = {
  // Base units
  unit: 4,
  
  // Common spacing values
  xs: 4,      // 1 unit
  sm: 8,      // 2 units
  md: 16,     // 4 units - base rhythm
  lg: 24,     // 6 units
  xl: 32,     // 8 units
  xxl: 48,    // 12 units
  xxxl: 64,   // 16 units
  
  // Specific use cases
  screen: {
    padding: 16,
    paddingLarge: 24,
    topSafe: 50,      // Status bar + safe area
    bottomSafe: 34,   // Home indicator + safe area
  },
  
  card: {
    padding: 16,
    gap: 12,
    borderRadius: 16,
    borderRadiusLarge: 24,
  },
  
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  
  input: {
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  
  list: {
    itemHeight: 56,
    gap: 8,
    separator: 1,
  },
  
  icon: {
    small: 16,
    medium: 24,
    large: 32,
    xlarge: 48,
  },
  
  avatar: {
    small: 32,
    medium: 48,
    large: 64,
    xlarge: 96,
  },
};

// Z-index / Elevation scale
export const Elevation = {
  flat: 0,
  raised: 1,
  card: 2,
  floating: 4,
  dropdown: 8,
  sticky: 16,
  overlay: 32,
  modal: 64,
  toast: 128,
};

// Border radius scale
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
};

// Layout helpers
export const Layout = {
  maxContentWidth: 680,
  gridColumns: 12,
  gridGap: Spacing.md,
};

// Animation timing
export const Animation = {
  duration: {
    fast: 150,
    normal: 200,
    slow: 300,
    slower: 500,
  },
  easing: {
    default: 'ease-out',
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
};

export default Spacing;
