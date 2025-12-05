export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  jobTitle?: string;
  department?: string;
  userType: 'individual' | 'organization_member';
  organizationId?: string;
  role: 'owner' | 'admin' | 'manager' | 'member';
  invitationStatus: 'active' | 'pending' | 'expired';
  permissions: {
    canCreatePlanners: boolean;
    canManageExpenses: boolean;
    canViewReports: boolean;
    canManageUsers: boolean;
    canManageOrganization: boolean;
  };
  preferredCurrency: Currency;
  createdAt: Date;
}

export interface Organization {
  id: string;
  name: string;
  description?: string;
  industry?: string;
  size: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  website?: string;
  logo?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  contactInfo?: {
    email?: string;
    phone?: string;
  };
  settings: {
    defaultCurrency: string;
    timezone: string;
    fiscalYearStart: number;
    features: {
      multiCurrency: boolean;
      advancedReporting: boolean;
      integrations: boolean;
      customCategories: boolean;
    };
  };
  subscription: {
    plan: 'free' | 'pro' | 'enterprise';
    status: 'active' | 'inactive' | 'suspended' | 'cancelled';
    startDate: Date;
    endDate?: Date;
    userLimit: number;
  };
  owner: User;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Planner {
  id: string;
  userId: string;
  name: string;
  description?: string;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'annually';
  startDate: Date;
  endDate?: Date;
  currency: Currency;
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  plannerId: string;
  userId: string;
  amount: number;
  description: string;
  category: string;
  date: Date;
  currency: Currency;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon?: string;
  userId: string;
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  description: string;
  type: 'salary_credit' | 'bill_due' | 'overbudget' | 'custom';
  date: Date;
  isRecurring: boolean;
  frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  isActive: boolean;
  plannerId?: string;
  createdAt: Date;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  rate: number; // Exchange rate relative to USD
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  expensesByCategory: { [category: string]: number };
  monthlyTrend: { month: string; income: number; expenses: number }[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface AppContextType {
  auth: AuthState;
  planners: Planner[];
  expenses: Expense[];
  categories: ExpenseCategory[];
  reminders: Reminder[];
  currencies: Currency[];
  selectedCurrency: Currency;
  // Overloaded login allows backward compatibility
  login(credentials: Pick<User, 'email' | 'password'>): Promise<any>;
  login(email: string, password: string): Promise<any>;
  register: (userData: Partial<User>) => Promise<any>;
  logout: () => void;
  fetchPlanners: () => void;
  addPlanner: (planner: Omit<Planner, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  updatePlanner: (id: string, planner: Partial<Planner>) => void;
  deletePlanner: (id: string) => void;
  fetchExpenses: () => void;
  addExpense: (expense: Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  fetchCategories: () => void;
  addCategory: (category: Omit<ExpenseCategory, 'id' | 'userId'>) => void;
  fetchReminders: () => void;
  addReminder: (reminder: Omit<Reminder, 'id' | 'userId' | 'createdAt'>) => void;
  setCurrency: (currency: Currency) => void;
}

// ========== ORGANIZATION EXPENSE MANAGEMENT TYPES ==========

export interface OrganizationExpense {
  _id: string;
  userId: string;
  organizationId: string;
  title: string;
  description: string;
  amount: number;
  currency: {
    code: string;
    name: string;
    symbol: string;
  };
  organizationCategory: 'travel' | 'allowance' | 'food' | 'hotel' | 'other';
  subcategory?: string;
  expenseDate: string;
  submissionDate: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'paid';
  
  creditCard?: {
    cardId: string;
    lastFourDigits: string;
    cardType: string;
  };
  
  documents: ExpenseDocument[];
  
  approvalHistory: ApprovalHistoryItem[];
  
  customFields?: Record<string, any>;
  
  location?: {
    from?: string;
    to?: string;
    purpose?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  
  vendor?: {
    name: string;
    taxId?: string;
    address?: string;
    category?: string;
  };
  
  notes?: string;
  tags: string[];
  
  // User info
  user?: {
    username: string;
    email: string;
  };
  
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseDocument {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  uploadDate: string;
  path: string;
}

export interface ApprovalHistoryItem {
  action: 'submitted' | 'approved' | 'rejected' | 'paid';
  userId: string;
  date: string;
  comment?: string;
}

export interface CreditCard {
  _id: string;
  organizationId?: string;
  userId?: string;
  cardholderName: string;
  lastFourDigits: string;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover' | 'other';
  bankName: string;
  cardNickname?: string;
  expiryMonth: number;
  expiryYear: number;
  isActive: boolean;
  isDefault: boolean;
  ownerType: 'user' | 'organization';
  monthlyLimit?: number;
  dailyLimit?: number;
  allowedCategories?: string[];
  isBlocked: boolean;
  blockReason?: string;
  
  // Virtual fields
  maskedNumber?: string;
  expiryDisplay?: string;
  isExpired?: boolean;
  
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseAnalytics {
  summary: {
    totalAmount: number;
    totalCount: number;
  };
  byCategory: {
    _id: string;
    total: number;
    count: number;
  }[];
  byStatus: {
    _id: string;
    total: number;
    count: number;
  }[];
  byUser: {
    _id: string;
    username: string;
    email: string;
    total: number;
    count: number;
  }[];
  monthlyTrends: {
    _id: {
      year: number;
      month: number;
    };
    total: number;
    count: number;
  }[];
}
