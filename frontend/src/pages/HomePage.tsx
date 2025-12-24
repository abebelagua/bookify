import { Link } from 'react-router-dom'
import { useIsAuthenticated } from '../store/authStore'
import { Calendar, Clock, Mail, Zap } from 'lucide-react'

export default function HomePage() {
  const isAuthenticated = useIsAuthenticated()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center py-20">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">Bookify</h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          Smart booking platform with calendar integration. Simplifies schedule coordination and
          automates your bookings.
        </p>
        {!isAuthenticated && (
          <a
            href="/api/auth/google"
            className="inline-block bg-blue-600 dark:bg-blue-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            Get Started with Google
          </a>
        )}
        {isAuthenticated && (
          <Link
            to="/dashboard"
            className="inline-block bg-blue-600 dark:bg-blue-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            Go to Dashboard
          </Link>
        )}
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-20">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <Calendar className="h-10 w-10 text-blue-600 dark:text-blue-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Availability</h3>
          <p className="text-gray-600 dark:text-gray-300">
            Define your available hours and let the system manage bookings.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <Clock className="h-10 w-10 text-blue-600 dark:text-blue-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Time Zones</h3>
          <p className="text-gray-600 dark:text-gray-300">
            Automatic timezone handling to avoid confusion.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <Mail className="h-10 w-10 text-blue-600 dark:text-blue-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
            Notifications
          </h3>
          <p className="text-gray-600 dark:text-gray-300">
            Automatic confirmation and reminder emails.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <Zap className="h-10 w-10 text-blue-600 dark:text-blue-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">
            Automatic synchronization with Google Calendar.
          </p>
        </div>
      </div>
    </div>
  )
}
