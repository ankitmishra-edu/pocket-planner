import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export default function Contact() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
        <p className="text-xl text-gray-600">
          Get in touch with our team - we'd love to hear from you!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Contact Information */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Get in Touch</h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-full">
                  <Mail className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Email</p>
                  <p className="text-gray-600">support@pocketplanner.com</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-green-100 p-2 rounded-full">
                  <Phone className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Phone</p>
                  <p className="text-gray-600">+1 (555) 123-4567</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-purple-100 p-2 rounded-full">
                  <MapPin className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Address</p>
                  <p className="text-gray-600">123 Financial Street<br />Tech City, TC 12345</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-orange-100 p-2 rounded-full">
                  <Clock className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Business Hours</p>
                  <p className="text-gray-600">Monday - Friday: 9:00 AM - 6:00 PM<br />Weekend: 10:00 AM - 4:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Support</h3>
            <p className="text-gray-600 mb-4">
              Need help? Our support team is here to assist you with any questions or issues.
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Account setup and management</li>
              <li>• Feature guidance and tutorials</li>
              <li>• Technical support</li>
              <li>• Billing and subscription questions</li>
            </ul>
          </div>
        </div>

        {/* Contact Form */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Send us a Message</h2>
          
          <form className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Name *
              </label>
              <input
                type="text"
                id="name"
                className="input"
                placeholder="Your full name"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                id="email"
                className="input"
                placeholder="your.email@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                id="subject"
                className="input"
                placeholder="What is this regarding?"
                required
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                id="message"
                rows={5}
                className="textarea"
                placeholder="Tell us more about your inquiry..."
                required
              />
            </div>

            <button type="submit" className="btn-primary w-full">
              Send Message
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> This is a demo application. Form submissions are not actually processed.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
        
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">How do I get started with VyaServ?</h4>
            <p className="text-gray-600">Simply create an account, set up your first planner, and start tracking your expenses. Our intuitive interface makes it easy to get started.</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Is my financial data secure?</h4>
            <p className="text-gray-600">Yes, we take security seriously. All data is encrypted and stored securely. We never share your personal financial information with third parties.</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Can I use multiple currencies?</h4>
            <p className="text-gray-600">Absolutely! VyaServ supports multiple currencies including USD, EUR, GBP, CHF, AED, QAR, and INR with real-time exchange rates.</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">How do reminders work?</h4>
            <p className="text-gray-600">You can set up custom reminders for bill payments, salary credits, budget limits, and more. Get notified via email or in-app notifications.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
