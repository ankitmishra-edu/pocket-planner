import { Clock, Users, Target } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About VyaServ</h1>
        <p className="text-xl text-gray-600">
          Smart expense management made simple for everyone
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card text-center">
          <div className="bg-blue-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Target className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Our Mission</h3>
          <p className="text-gray-600">
            To help individuals and families take control of their finances through smart planning and expense tracking.
          </p>
        </div>

        <div className="card text-center">
          <div className="bg-green-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Users className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Our Team</h3>
          <p className="text-gray-600">
            A passionate team of developers and financial experts dedicated to creating the best expense tracking experience.
          </p>
        </div>

        <div className="card text-center">
          <div className="bg-purple-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Clock className="h-8 w-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Our History</h3>
          <p className="text-gray-600">
            Founded in 2025, VyaServ was born from the need for a simple, intuitive expense management solution.
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Smart Planning</h4>
            <p className="text-gray-600">Create multiple planners for different income sources and budget categories.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Expense Tracking</h4>
            <p className="text-gray-600">Easily track and categorize your expenses with our intuitive interface.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Multi-Currency Support</h4>
            <p className="text-gray-600">Support for major currencies including USD, EUR, GBP, CHF, AED, QAR, and INR.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Interactive Dashboard</h4>
            <p className="text-gray-600">Visualize your financial data with beautiful charts and analytics.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Smart Reminders</h4>
            <p className="text-gray-600">Get notified about upcoming bills, salary credits, and budget limits.</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Secure & Private</h4>
            <p className="text-gray-600">Your financial data is encrypted and stored securely.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose VyaServ?</h2>
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="bg-green-100 p-1 rounded-full mt-1">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">User-Friendly Interface</h4>
              <p className="text-gray-600">Designed with simplicity in mind, making financial management accessible to everyone.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-green-100 p-1 rounded-full mt-1">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Comprehensive Features</h4>
              <p className="text-gray-600">All the tools you need for effective expense management in one place.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-green-100 p-1 rounded-full mt-1">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Regular Updates</h4>
              <p className="text-gray-600">We continuously improve and add new features based on user feedback.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
