import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../lib/api'
import { Calendar, Clock, Mail } from 'lucide-react'
import { format } from 'date-fns'

interface Booking {
  id: string
  guestEmail: string
  guestName?: string
  startAt: string
  endAt: string
  status: string
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/booking/upcoming')
      .then((response) => {
        setUpcomingBookings(response.data)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  const publicLink = `${window.location.origin}/book/${user?.id}`

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Dashboard</h1>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Public Link</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            Share this link so others can book with you:
          </p>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={publicLink}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <button
              onClick={() => navigator.clipboard.writeText(publicLink)}
              className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-md text-sm hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
            >
              Copy
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Quick Actions
          </h2>
          <div className="space-y-2">
            <Link
              to="/availability"
              className="block w-full px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-md text-center hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
            >
              Configure Availability
            </Link>
            <Link
              to="/bookings"
              className="block w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md text-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              View All Bookings
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Upcoming Bookings
        </h2>
        {loading ? (
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        ) : upcomingBookings.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-300">No upcoming bookings</p>
        ) : (
          <div className="space-y-4">
            {upcomingBookings.map((booking) => (
              <div
                key={booking.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 flex items-center justify-between bg-gray-50 dark:bg-gray-900 transition-colors"
              >
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {booking.guestName || booking.guestEmail}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {format(new Date(booking.startAt), 'EEEE, MMMM dd, yyyy')}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {format(new Date(booking.startAt), 'h:mm a')} -{' '}
                    {format(new Date(booking.endAt), 'h:mm a')}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    booking.status === 'CONFIRMED'
                      ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                      : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                  }`}
                >
                  {booking.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
