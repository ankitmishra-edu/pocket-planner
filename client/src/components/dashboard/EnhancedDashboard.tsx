import { useMemo, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  PieChart,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { 
  CurrencyDollar, 
  ChartPieSlice, 
  CalendarCheck,
  TrendUp
} from 'phosphor-react';
import { startOfMonth, endOfMonth, isWithinInterval, startOfWeek, endOfWeek, startOfQuarter, endOfQuarter, startOfYear, endOfYear, subMonths } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { cn } from '@/lib/utils';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

type DateFilter = 'today' | 'thisWeek' | 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'thisYear';

export default function Dashboard() {
  const { expenses, planners, selectedCurrency, reminders } = useAppContext();
  const [dateFilter, setDateFilter] = useState<DateFilter>('thisMonth');

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const now = new Date();
    let start, end;

    switch (dateFilter) {
      case 'today':
        start = new Date(now.setHours(0, 0, 0, 0));
        end = new Date(now.setHours(23, 59, 59, 999));
        break;
      case 'thisWeek':
        start = startOfWeek(now);
        end = endOfWeek(now);
        break;
      case 'thisMonth':
        start = startOfMonth(now);
        end = endOfMonth(now);
        break;
      case 'lastMonth':
        start = startOfMonth(subMonths(now, 1));
        end = endOfMonth(subMonths(now, 1));
        break;
      case 'thisQuarter':
        start = startOfQuarter(now);
        end = endOfQuarter(now);
        break;
      case 'thisYear':
        start = startOfYear(now);
        end = endOfYear(now);
        break;
      default:
        start = startOfMonth(now);
        end = endOfMonth(now);
    }

    const filteredExpenses = expenses.filter(expense => 
      isWithinInterval(new Date(expense.date), { start, end })
    );

    const totalExpense = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalPlanned = planners.reduce((sum, planner) => sum + planner.amount, 0);
    const activeReminders = reminders.length; // Simplified since we don't have completed property

    // Calculate expense by category
    const expensesByCategory = filteredExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalExpense,
      totalPlanned,
      activeReminders,
      expensesByCategory,
      expenseCount: filteredExpenses.length,
      averageExpense: filteredExpenses.length > 0 ? totalExpense / filteredExpenses.length : 0,
    };
  }, [expenses, planners, reminders, dateFilter]);

  const pieData = {
    labels: Object.keys(stats.expensesByCategory),
    datasets: [
      {
        data: Object.values(stats.expensesByCategory),
        backgroundColor: [
          'rgba(168, 85, 247, 0.8)',  // Purple
          'rgba(236, 72, 153, 0.8)',  // Pink
          'rgba(59, 130, 246, 0.8)',  // Blue
          'rgba(16, 185, 129, 0.8)',  // Green
          'rgba(245, 158, 11, 0.8)',  // Yellow
          'rgba(239, 68, 68, 0.8)',   // Red
        ],
        borderColor: [
          'rgba(168, 85, 247, 1)',
          'rgba(236, 72, 153, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            family: 'Inter',
          },
        },
      },
    },
  };

  const StatCard = ({ 
    title, 
    value, 
    phosphorIcon: PhosphorIcon, 
    trend, 
    description, 
    gradient 
  }: {
    title: string;
    value: string | number;
    phosphorIcon: any;
    trend?: 'up' | 'down' | 'neutral';
    description: string;
    gradient: string;
  }) => (
    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group">
      <div className={cn("absolute inset-0 opacity-10", gradient)} />
      <CardHeader className="relative pb-2">
        <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center justify-between">
          {title}
          <div className="p-2 rounded-lg bg-white/50 dark:bg-black/20 backdrop-blur-sm">
            <PhosphorIcon className="h-4 w-4 text-slate-700 dark:text-slate-300" weight="duotone" />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
          </div>
          {trend && (
            <div className={cn(
              "flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium",
              trend === 'up' ? 'bg-green-100 text-green-700' : 
              trend === 'down' ? 'bg-red-100 text-red-700' : 
              'bg-slate-100 text-slate-700'
            )}>
              {trend === 'up' ? (
                <TrendingUp className="h-3 w-3" />
              ) : trend === 'down' ? (
                <TrendingDown className="h-3 w-3" />
              ) : null}
              <span>{trend === 'up' ? '+12%' : trend === 'down' ? '-5%' : 'Stable'}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg">
              <ChartPieSlice className="h-6 w-6 text-white" weight="duotone" />
            </div>
            <span>Dashboard</span>
            <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Track your financial progress and insights
          </p>
        </div>
        
        {/* Filter Buttons */}
        <Tabs value={dateFilter} onValueChange={(value) => setDateFilter(value as DateFilter)} className="w-auto">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
            <TabsTrigger value="today" className="text-xs">Today</TabsTrigger>
            <TabsTrigger value="thisWeek" className="text-xs">Week</TabsTrigger>
            <TabsTrigger value="thisMonth" className="text-xs">Month</TabsTrigger>
            <TabsTrigger value="lastMonth" className="text-xs">Last Month</TabsTrigger>
            <TabsTrigger value="thisQuarter" className="text-xs">Quarter</TabsTrigger>
            <TabsTrigger value="thisYear" className="text-xs">Year</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Expenses"
          value={`${selectedCurrency.symbol}${stats.totalExpense.toFixed(2)}`}
          phosphorIcon={CurrencyDollar}
          trend="down"
          description={`${stats.expenseCount} transactions`}
          gradient="gradient-primary"
        />
        <StatCard
          title="Total Planned"
          value={`${selectedCurrency.symbol}${stats.totalPlanned.toFixed(2)}`}
          phosphorIcon={ChartPieSlice}
          trend="up"
          description={`${planners.length} active plans`}
          gradient="gradient-secondary"
        />
        <StatCard
          title="Active Reminders"
          value={stats.activeReminders}
          phosphorIcon={CalendarCheck}
          trend="neutral"
          description="Pending tasks"
          gradient="bg-gradient-to-br from-amber-500 to-orange-500"
        />
        <StatCard
          title="Average Expense"
          value={`${selectedCurrency.symbol}${stats.averageExpense.toFixed(2)}`}
          phosphorIcon={TrendUp}
          trend="up"
          description="Per transaction"
          gradient="bg-gradient-to-br from-green-500 to-emerald-500"
        />
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expense Breakdown Chart */}
        <Card className="lg:col-span-2 border-0 shadow-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="h-5 w-5 text-purple-600" />
              <span>Expense Breakdown</span>
            </CardTitle>
            <CardDescription>
              Distribution of expenses by category for {dateFilter.replace(/([A-Z])/g, ' $1').toLowerCase()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(stats.expensesByCategory).length > 0 ? (
              <div className="h-64">
                <Pie data={pieData} options={chartOptions} />
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
                <div className="text-center">
                  <PieChart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No expenses found for this period</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & Insights */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <span>Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="gradient" 
                className="w-full justify-start space-x-2"
                onClick={() => window.location.href = '/expenses'}
              >
                <DollarSign className="h-4 w-4" />
                <span>Add Expense</span>
              </Button>
              <Button 
                variant="glassy" 
                className="w-full justify-start space-x-2"
                onClick={() => window.location.href = '/planners'}
              >
                <Calendar className="h-4 w-4" />
                <span>Create Planner</span>
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start space-x-2"
                onClick={() => window.location.href = '/reminders'}
              >
                <AlertTriangle className="h-4 w-4" />
                <span>View Reminders</span>
              </Button>
            </CardContent>
          </Card>

          {/* Financial Health */}
          <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <span>Financial Health</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Budget Usage</span>
                  <span className="text-sm font-medium">
                    {stats.totalPlanned > 0 ? Math.round((stats.totalExpense / stats.totalPlanned) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${stats.totalPlanned > 0 ? Math.min((stats.totalExpense / stats.totalPlanned) * 100, 100) : 0}%` 
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Spent</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {selectedCurrency.symbol}{stats.totalExpense.toFixed(0)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Budget</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {selectedCurrency.symbol}{stats.totalPlanned.toFixed(0)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
