import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Eye, EyeOff, Wallet, Lock, User, AlertCircle } from 'lucide-react';
import Registration from './Registration';

export default function Login() {
  const { login, auth } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showRegistration, setShowRegistration] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }

    const success = await login(username, password);
    if (!success) {
      setError('Invalid username or password');
    }
  };

  const demoCredentials = [
    { username: 'superadmin', password: 'password123', label: 'Super Admin', description: 'Full system access' },
    { username: 'techadmin', password: 'password123', label: 'Tech Corp Admin', description: 'Admin at Tech Corporation' },
    { username: 'techmember', password: 'password123', label: 'Tech Corp Member', description: 'Member at Tech Corporation' },
    { username: 'ecoadmin', password: 'password123', label: 'Eco Solutions Admin', description: 'Admin at Eco Solutions' },
    { username: 'ecomember', password: 'password123', label: 'Eco Solutions Member', description: 'Member at Eco Solutions' }
  ];

  // Show registration form if toggled
  if (showRegistration) {
    return <Registration onSwitchToLogin={() => setShowRegistration(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-primary-600 p-3 rounded-full">
              <Wallet className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome to VyaServ</h2>
          <p className="mt-2 text-gray-600">Smart expense management made simple</p>
          <p className="mt-1 text-sm text-primary-600">Select a user account below or sign in with your credentials</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input pl-10"
                  placeholder="Enter your username"
                  disabled={auth.loading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10 pr-10"
                  placeholder="Enter your password"
                  disabled={auth.loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={auth.loading}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-md">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={auth.loading}
              className="btn-primary w-full h-12 text-base"
            >
              {auth.loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-center mb-4">
              <h3 className="text-lg font-medium text-gray-800">Available User Accounts</h3>
              <p className="text-sm text-gray-600 mt-1">Click on an account to automatically fill in the login credentials</p>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {demoCredentials.map((cred) => (
                <div
                  key={cred.username}
                  className="bg-gray-50 rounded-md p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-100"
                  onClick={() => {
                    setUsername(cred.username);
                    setPassword(cred.password);
                  }}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <span className="font-medium text-sm">{cred.label}</span>
                      {cred.username.includes('superadmin') && 
                        <span className="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">Super Admin</span>
                      }
                      {cred.username.includes('admin') && !cred.username.includes('superadmin') &&
                        <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">Admin</span>
                      }
                      {cred.username.includes('member') &&
                        <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Member</span>
                      }
                    </div>
                    <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">Click to use</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Username: <span className="font-medium">{cred.username}</span> / Password: <span className="font-medium">{cred.password}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 italic">
                    {cred.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Registration Link */}
          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={() => setShowRegistration(true)}
                className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
              >
                Create one here
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>© 2025 VyaServ. Built for smart financial management.</p>
        </div>
      </div>
    </div>
  );
}
