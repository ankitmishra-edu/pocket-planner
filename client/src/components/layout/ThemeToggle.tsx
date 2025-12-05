import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import { Button } from '../ui/button';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      onClick={toggleTheme}
      variant="ghost"
      size="icon"
      className="relative overflow-hidden bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-300"
    >
      <div className={`transition-all duration-300 ${theme === 'dark' ? 'rotate-0 scale-100' : 'rotate-90 scale-0'}`}>
        <Sun className="h-4 w-4 text-amber-500" />
      </div>
      <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${theme === 'light' ? 'rotate-0 scale-100' : '-rotate-90 scale-0'}`}>
        <Moon className="h-4 w-4 text-slate-700 dark:text-slate-300" />
      </div>
    </Button>
  );
}
