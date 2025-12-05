import { ReactNode } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  Calendar, 
  Receipt, 
  Bell, 
  Settings, 
  LogOut,
  Info,
  Phone,
  Menu,
  X,
  Building2,
  Sparkles,
  Wallet
} from 'lucide-react';
import { 
  Coins, 
  ChartPieSlice, 
  CreditCard as PhosphorCreditCard,
  UserCircle,
  Gear
} from 'phosphor-react';
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { auth, logout, selectedCurrency } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, phosphor: ChartPieSlice },
    { name: 'Planners', href: '/planners', icon: Calendar, phosphor: Calendar },
    { name: 'Expenses', href: '/expenses', icon: Receipt, phosphor: PhosphorCreditCard },
    ...(auth.user?.userType === 'organization_member' || auth.user?.userType === 'individual' 
      ? [{ name: 'Org Expenses', href: '/org-expenses', icon: Building2, phosphor: Building2 }] 
      : []
    ),
    { name: 'Reminders', href: '/reminders', icon: Bell, phosphor: Bell },
    ...(auth.user?.userType === 'organization_member' || auth.user?.userType === 'individual' 
      ? [{ name: 'Organization', href: '/organization', icon: Building2, phosphor: Building2 }] 
      : []
    ),
    { name: 'Settings', href: '/settings', icon: Settings, phosphor: Gear },
    { name: 'About', href: '/about', icon: Info, phosphor: Info },
    { name: 'Contact', href: '/contact', icon: Phone, phosphor: Phone },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ease-out lg:translate-x-0 lg:static lg:inset-0",
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full glass-effect border-r border-white/10 shadow-2xl">
          {/* Logo Section with Enhanced Design */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 gradient-primary opacity-90"></div>
            <div className="relative flex items-center justify-between h-20 px-6">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="bg-white/20 backdrop-blur-md p-3 rounded-xl border border-white/30 shadow-lg">
                    <Wallet className="h-7 w-7 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1">
                    <Sparkles className="h-4 w-4 text-yellow-300 animate-pulse" />
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white tracking-tight">Pocket Planner</h1>
                  <p className="text-xs text-white/80 font-medium">Smart Finance</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-white hover:bg-white/20 hover:text-white"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Navigation with Enhanced Styling */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActiveRoute = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "group flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-[1.02]",
                    isActiveRoute
                      ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-300 border border-purple-200/50 dark:border-purple-500/30 shadow-lg backdrop-blur-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white hover:shadow-md'
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg transition-all duration-200",
                    isActiveRoute 
                      ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg' 
                      : 'bg-slate-100 dark:bg-slate-700 group-hover:bg-slate-200 dark:group-hover:bg-slate-600'
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-semibold">{item.name}</span>
                  {isActiveRoute && (
                    <div className="ml-auto w-2 h-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse"></div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Enhanced User Section */}
          <div className="border-t border-slate-200/50 dark:border-slate-700/50 p-4 bg-white/30 dark:bg-black/20 backdrop-blur-sm">
            <div className="flex items-center space-x-3 mb-4 p-3 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="relative">
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-full shadow-lg">
                  <UserCircle className="h-6 w-6 text-white" weight="fill" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {auth.user?.username}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {auth.user?.email}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between mb-4 p-2 rounded-lg bg-white/40 dark:bg-white/10 backdrop-blur-sm">
              <div className="flex items-center space-x-2">
                <Coins className="h-4 w-4 text-amber-500" weight="fill" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Currency</span>
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-md">
                {selectedCurrency.code} {selectedCurrency.symbol}
              </span>
            </div>
            
            <Button
              onClick={logout}
              variant="ghost"
              className="w-full justify-start space-x-2 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
            >
              <LogOut className="h-4 w-4" />
              <span className="font-medium">Sign out</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Enhanced Header */}
        <header className="relative overflow-hidden">
          <div className="absolute inset-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg"></div>
          <div className="relative border-b border-slate-200/50 dark:border-slate-700/50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                {/* Mobile menu button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                >
                  <Menu className="h-5 w-5" />
                </Button>

                {/* Header Title */}
                <div className="hidden lg:block">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Welcome back, {auth.user?.username}!
                  </h2>
                </div>

                {/* Header Actions */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/50 backdrop-blur-sm">
                    <Coins className="h-4 w-4 text-amber-500" weight="fill" />
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      {selectedCurrency.code}
                    </span>
                  </div>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Enhanced Main Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-slate-50/50 to-white dark:from-slate-900/50 dark:to-slate-800">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
