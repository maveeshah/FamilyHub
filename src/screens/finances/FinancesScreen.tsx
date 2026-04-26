import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, TextInput, FAB, Dialog, Portal, List, Chip, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useFamily } from '../../context/FamilyContext';
import { ExpenseCategory } from '../../types';

const categories: { key: ExpenseCategory; label: string; icon: any }[] = [
  { key: 'food', label: 'Food', icon: 'restaurant' },
  { key: 'utilities', label: 'Utilities', icon: 'flash' },
  { key: 'transportation', label: 'Transport', icon: 'car' },
  { key: 'entertainment', label: 'Fun', icon: 'film' },
  { key: 'health', label: 'Health', icon: 'medical' },
  { key: 'education', label: 'Education', icon: 'school' },
  { key: 'shopping', label: 'Shopping', icon: 'cart' },
  { key: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

const FinancesScreen: React.FC = () => {
  const theme = useTheme();
  const { expenses, members, addExpense, getTotalExpenses, getExpensesByCategory } = useFamily();
  const [refreshing, setRefreshing] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('food');
  const [isShared, setIsShared] = useState(true);

  const totalExpenses = getTotalExpenses();
  const expensesByCategory = getExpensesByCategory();

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleAddExpense = () => {
    if (amount && description) {
      addExpense({
        amount: parseFloat(amount),
        description,
        category: selectedCategory,
        date: new Date(),
        paidBy: members[0]?.id || '',
        isShared,
      });
      setDialogVisible(false);
      setAmount('');
      setDescription('');
      setSelectedCategory('food');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Finances</Text>
          <Text style={styles.subtitle}>Track your family expenses</Text>
        </View>

        {/* Total Expenses Card */}
        <Card style={styles.totalCard}>
          <Card.Content>
            <Text style={styles.totalLabel}>This Month</Text>
            <Text style={styles.totalAmount}>${totalExpenses.toFixed(2)}</Text>
            <Text style={styles.totalSubtext}>Total family expenses</Text>
          </Card.Content>
        </Card>

        {/* Categories Breakdown */}
        <Text style={styles.sectionTitle}>By Category</Text>
        <View style={styles.categoriesContainer}>
          {categories.map((cat) => {
            const amount = expensesByCategory[cat.key] || 0;
            if (amount === 0) return null;
            return (
              <Card key={cat.key} style={styles.categoryCard}>
                <Card.Content>
                  <Ionicons name={cat.icon} size={24} color={theme.colors.primary} />
                  <Text style={styles.categoryLabel}>{cat.label}</Text>
                  <Text style={styles.categoryAmount}>${amount.toFixed(0)}</Text>
                </Card.Content>
              </Card>
            );
          })}
        </View>

        {/* Recent Expenses */}
        <Text style={styles.sectionTitle}>Recent Expenses</Text>
        {expenses.slice(0, 10).map((expense) => (
          <Card key={expense.id} style={styles.expenseCard}>
            <Card.Content>
              <View style={styles.expenseRow}>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseDescription}>{expense.description}</Text>
                  <Chip compact style={styles.categoryChip}>
                    {expense.category}
                  </Chip>
                </View>
                <Text style={styles.expenseAmount}>-${expense.amount.toFixed(2)}</Text>
              </View>
              <Text style={styles.expenseDate}>
                {new Date(expense.date).toLocaleDateString()}
              </Text>
            </Card.Content>
          </Card>
        ))}

        {expenses.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No expenses yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to add your first expense</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setDialogVisible(true)}
      />

      {/* Add Expense Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Add Expense</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Amount ($)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              style={styles.input}
            />
            <TextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              style={styles.input}
            />
            <Text style={styles.categoryLabelInput}>Category</Text>
            <View style={styles.categoryChips}>
              {categories.map((cat) => (
                <Chip
                  key={cat.key}
                  selected={selectedCategory === cat.key}
                  onPress={() => setSelectedCategory(cat.key)}
                  style={styles.categorySelectionChip}
                >
                  {cat.label}
                </Chip>
              ))}
            </View>
            <View style={styles.sharedToggle}>
              <Text>Shared expense</Text>
              <Button
                mode={isShared ? 'contained' : 'outlined'}
                onPress={() => setIsShared(!isShared)}
                compact
              >
                {isShared ? 'Yes' : 'No'}
              </Button>
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddExpense} mode="contained">Add</Button>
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
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  totalCard: {
    margin: 16,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
  },
  totalLabel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  totalSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  categoryCard: {
    width: '23%',
    margin: '1%',
    borderRadius: 12,
  },
  categoryLabel: {
    fontSize: 12,
    marginTop: 8,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  expenseCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenseInfo: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryChip: {
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F44336',
  },
  expenseDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  categoryLabelInput: {
    fontSize: 14,
    marginBottom: 8,
    color: '#666',
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  categorySelectionChip: {
    margin: 4,
  },
  sharedToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
});

export default FinancesScreen;
