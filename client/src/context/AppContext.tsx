import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { AppContextType, AuthState, User, Planner, Expense, ExpenseCategory, Reminder, Currency } from '../types';
import api from '../api';
import { useNotification } from './NotificationContext';

// Available currencies
const CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1 },
  { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.85 },
  { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.73 },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', rate: 0.92 },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', rate: 3.67 },
  { code: 'QAR', symbol: 'ر.ق', name: 'Qatari Riyal', rate: 3.64 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 83.12 }
];

interface AppState {
  auth: AuthState;
  planners: Planner[];
  expenses: Expense[];
  categories: ExpenseCategory[];
  reminders: Reminder[];
  selectedCurrency: Currency;
  currencies: Currency[];
}

type AppAction =
  | { type: 'INITIALIZE'; payload: { isAuthenticated: boolean; user: User | null } }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_PLANNERS'; payload: Planner[] }
  | { type: 'ADD_PLANNER'; payload: Planner }
  | { type: 'UPDATE_PLANNER'; payload: { id: string; planner: Partial<Planner> } }
  | { type: 'DELETE_PLANNER'; payload: string }
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: { id: string; expense: Partial<Expense> } }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_CATEGORIES'; payload: ExpenseCategory[] }
  | { type: 'ADD_CATEGORY'; payload: ExpenseCategory }
  | { type: 'ADD_REMINDER'; payload: Reminder }
  | { type: 'SET_CURRENCY'; payload: Currency };

const initialState: AppState = {
  auth: {
    user: null,
    isAuthenticated: false,
    loading: true,
  },
  planners: [],
  expenses: [],
  categories: [],
  reminders: [],
  selectedCurrency: CURRENCIES[0],
  currencies: CURRENCIES,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'INITIALIZE':
      return {
        ...state,
        auth: {
          ...state.auth,
          isAuthenticated: action.payload.isAuthenticated,
          user: action.payload.user,
          loading: false,
        },
        selectedCurrency: action.payload.user?.preferredCurrency ?? state.selectedCurrency,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        auth: {
          user: action.payload.user,
          isAuthenticated: true,
          loading: false,
        },
        selectedCurrency: action.payload.user.preferredCurrency,
      };
    case 'LOGOUT':
      return {
        ...state,
        auth: {
          user: null,
          isAuthenticated: false,
          loading: false,
        },
        planners: [],
        expenses: [],
        categories: [],
        reminders: [],
      };
    case 'SET_LOADING':
      return {
        ...state,
        auth: {
          ...state.auth,
          loading: action.payload,
        },
      };
    case 'SET_PLANNERS':
      return { ...state, planners: action.payload };
    case 'ADD_PLANNER':
      return { ...state, planners: [...state.planners, action.payload] };
    case 'UPDATE_PLANNER':
      return {
        ...state,
        planners: state.planners.map(p => p.id === action.payload.id ? { ...p, ...action.payload.planner } : p)
      };
    case 'DELETE_PLANNER':
      return { ...state, planners: state.planners.filter(p => p.id !== action.payload) };
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(e => e.id === action.payload.id ? { ...e, ...action.payload.expense } : e)
      };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    case 'ADD_REMINDER':
      return { ...state, reminders: [...state.reminders, action.payload] };
    case 'SET_CURRENCY':
      return { ...state, selectedCurrency: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { addNotification } = useNotification();

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const { data } = await api.get('/auth/profile');
          const user = (data && (data.user ?? data)) as User;
          dispatch({ type: 'INITIALIZE', payload: { isAuthenticated: true, user } });
          if (user?.username) {
            addNotification('success', `Welcome back, ${user.username}!`);
          }
        } catch (error) {
          console.error('Failed to fetch user profile', error);
          localStorage.removeItem('token');
          dispatch({ type: 'INITIALIZE', payload: { isAuthenticated: false, user: null } });
        }
      } else {
        dispatch({ type: 'INITIALIZE', payload: { isAuthenticated: false, user: null } });
      }
    };
    initializeAuth();
  }, []);

  const login = async (credentials: { email?: string; username?: string; password: string }) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const payload = { username: credentials.email ?? credentials.username ?? '', password: credentials.password };
      const { data } = await api.post('/auth/login', payload);
      localStorage.setItem('token', data.token);
      dispatch({ type: 'LOGIN_SUCCESS', payload: data });
      addNotification('success', 'Login successful!');
      return data;
    } catch (error) {
      console.error('Login failed', error);
      addNotification('error', 'Login failed. Please check your credentials.');
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  };

  // Compatibility wrapper: supports login(username, password) or login({ email/username, password })
  const loginProxy = async (arg1: any, arg2?: any) => {
    if (typeof arg1 === 'string') {
      return await login({ username: arg1, password: arg2 });
    }
    return await login(arg1);
  };

  const register = async (userData: Partial<User>) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.post('/auth/register', userData);
      localStorage.setItem('token', data.token);
      dispatch({ type: 'LOGIN_SUCCESS', payload: data });
      addNotification('success', 'Registration successful! Welcome!');
      return data;
    } catch (error) {
      console.error('Registration failed', error);
      addNotification('error', 'Registration failed. Please try again.');
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    dispatch({ type: 'LOGOUT' });
    addNotification('info', 'You have been logged out.');
  };

  const fetchPlanners = async () => {
    try {
      const { data } = await api.get('/planners');
      // Handle both array format and object format with planners property
      const plannersArray = Array.isArray(data) ? data : data.planners || [];
      dispatch({ type: 'SET_PLANNERS', payload: plannersArray });
    } catch (error) {
      console.error('Failed to fetch planners', error);
    }
  };

  const addPlanner = async (planner: Omit<Planner, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/planners', planner);
      dispatch({ type: 'ADD_PLANNER', payload: data });
      addNotification('success', 'Planner added successfully!');
    } catch (error) {
      console.error('Failed to add planner', error);
      addNotification('error', 'Failed to add planner.');
    }
  };

  const updatePlanner = async (id: string, planner: Partial<Planner>) => {
    try {
      const { data } = await api.put(`/planners/${id}`, planner);
      dispatch({ type: 'UPDATE_PLANNER', payload: { id, planner: data } });
      addNotification('success', 'Planner updated successfully!');
    } catch (error) {
      console.error('Failed to update planner', error);
      addNotification('error', 'Failed to update planner.');
    }
  };

  const deletePlanner = async (id: string) => {
    try {
      await api.delete(`/planners/${id}`);
      dispatch({ type: 'DELETE_PLANNER', payload: id });
      addNotification('success', 'Planner deleted successfully!');
    } catch (error) {
      console.error('Failed to delete planner', error);
      addNotification('error', 'Failed to delete planner.');
    }
  };

  const fetchExpenses = async () => {
    try {
      const { data } = await api.get('/expenses');
      // Handle both array format and object format with expenses property
      const expensesArray = Array.isArray(data) ? data : data.expenses || [];
      dispatch({ type: 'SET_EXPENSES', payload: expensesArray });
    } catch (error) {
      console.error('Failed to fetch expenses', error);
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/expenses', expense);
      dispatch({ type: 'ADD_EXPENSE', payload: data });
      addNotification('success', 'Expense added successfully!');
    } catch (error) {
      console.error('Failed to add expense', error);
      addNotification('error', 'Failed to add expense.');
    }
  };

  const updateExpense = async (id: string, expense: Partial<Expense>) => {
    try {
      const { data } = await api.put(`/expenses/${id}`, expense);
      dispatch({ type: 'UPDATE_EXPENSE', payload: { id, expense: data } });
      addNotification('success', 'Expense updated successfully!');
    } catch (error) {
      console.error('Failed to update expense', error);
      addNotification('error', 'Failed to update expense.');
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      await api.delete(`/expenses/${id}`);
      dispatch({ type: 'DELETE_EXPENSE', payload: id });
      addNotification('success', 'Expense deleted successfully!');
    } catch (error) {
      console.error('Failed to delete expense', error);
      addNotification('error', 'Failed to delete expense.');
    }
  };

  const fetchCategories = async () => {
    try {
        const { data } = await api.get('/categories');
        // Handle both array format and object format with categories property
        const categoriesArray = Array.isArray(data) ? data : data.categories || [];
        dispatch({ type: 'SET_CATEGORIES', payload: categoriesArray });
    } catch (error) {
        console.error("Failed to fetch categories", error);
    }
  };
  const addCategory = async (category: Omit<ExpenseCategory, 'id' | 'userId'>) => {
    try {
      const { data } = await api.post('/categories', category);
      dispatch({ type: 'ADD_CATEGORY', payload: data });
      addNotification('success', 'Category added successfully!');
    } catch (error) {
      console.error("Failed to add category", error);
      addNotification('error', 'Failed to add category.');
    }
  };

  const fetchReminders = async () => {};
  const addReminder = async (_reminder: Omit<Reminder, 'id' | 'userId' | 'createdAt'>) => {
      // try {
      //     const { data } = await api.post('/reminders', reminder);
      //     dispatch({ type: 'ADD_REMINDER', payload: data });
      // } catch (error) {
      //     console.error("Failed to add reminder", error);
      // }
  };

  const setCurrency = (currency: Currency) => {
    dispatch({ type: 'SET_CURRENCY', payload: currency });
    addNotification('info', `Currency changed to ${currency.code}`);
  }

  return (
    <AppContext.Provider value={{
      ...state,
      login: loginProxy as any,
      register,
      logout,
      fetchPlanners,
      addPlanner,
      updatePlanner,
      deletePlanner,
      fetchExpenses,
      addExpense,
      updateExpense,
      deleteExpense,
      fetchCategories,
      addCategory,
      fetchReminders,
      addReminder,
      setCurrency,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// Backward-compatible alias
export const useApp = useAppContext;
