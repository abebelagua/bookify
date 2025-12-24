import { useEffect, useState } from 'react'
import api from '../lib/api'
import { format } from 'date-fns'

interface Booking {
  id: string
  guestEmail: string
  guestName?: string
  startAt: string
  endAt: string
  status: string
  notes?: string
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBookings()
  }, [])

  const loadBookings = () => {
    api
      .get('/booking')
      .then((response) => {
        setBookings(response.data)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const handleCancel = (id: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      api
        .delete(`/booking/${id}`)
        .then(() => {
          loadBookings()
        })
        .catch((error) => {
          console.error(error)
        })
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Bookings</h1>

      {loading ? (
        <p className="text-gray-600 dark:text-gray-300">Loading...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 text-center transition-colors">
          <p className="text-gray-600 dark:text-gray-300">No bookings</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {booking.guestName || booking.guestEmail}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{booking.guestEmail}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      {format(new Date(booking.startAt), 'EEEE, MMMM dd, yyyy')}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(booking.startAt), 'h:mm a')} -{' '}
                      {format(new Date(booking.endAt), 'h:mm a')}
                    </p>
                    {booking.notes && (
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                        {booking.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : booking.status === 'CANCELLED'
                          ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                          : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {booking.status !== 'CANCELLED' && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="px-4 py-2 bg-red-600 dark:bg-red-500 text-white rounded-md text-sm hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
