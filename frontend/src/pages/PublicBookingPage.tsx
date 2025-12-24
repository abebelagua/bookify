import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../lib/api'
import { format, addDays, startOfWeek } from 'date-fns'

interface Slot {
  start: string
  end: string
}

export default function PublicBookingPage() {
  const { userId } = useParams<{ userId: string }>()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(false)
  const [guestEmail, setGuestEmail] = useState('')
  const [guestName, setGuestName] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone)

  useEffect(() => {
    loadSlots()
  }, [selectedDate, timezone])

  const loadSlots = () => {
    if (!userId) return

    setLoading(true)
    const dateStr = format(selectedDate, 'yyyy-MM-dd')

    api
      .get(`/booking/public/${userId}/slots`, {
        params: { date: dateStr, timezone },
      })
      .then((response) => {
        setSlots(response.data)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const handleBooking = () => {
    if (!selectedSlot || !guestEmail || !userId) return

    api
      .post('/booking', {
        userId,
        guestEmail,
        guestName,
        startAt: selectedSlot.start,
        endAt: selectedSlot.end,
        timezone,
      })
      .then(() => {
        alert('Booking confirmed! Check your email.')
        setSelectedSlot(null)
        setGuestEmail('')
        setGuestName('')
        loadSlots()
      })
      .catch((error) => {
        alert('Error creating booking: ' + error.response?.data?.message)
      })
  }

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Book Appointment</h1>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6 transition-colors">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select a date
        </label>
        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekDays.map((day) => (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              className={`p-2 rounded-md text-sm transition-colors ${
                format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
                  ? 'bg-blue-600 dark:bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <div>{format(day, 'EEE')}</div>
              <div className="font-semibold">{format(day, 'd')}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6 transition-colors">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Available times - {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
        </h2>
        {loading ? (
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        ) : slots.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-300">
            No available times for this date
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {slots.map((slot, index) => {
              const start = new Date(slot.start)
              const end = new Date(slot.end)
              return (
                <button
                  key={index}
                  onClick={() => setSelectedSlot(slot)}
                  className={`p-3 rounded-md text-sm transition-colors ${
                    selectedSlot?.start === slot.start
                      ? 'bg-blue-600 dark:bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {format(start, 'h:mm a')} - {format(end, 'h:mm a')}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {selectedSlot && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Confirm Booking
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email *
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Name
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <button
              onClick={handleBooking}
              disabled={!guestEmail}
              className="w-full px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 disabled:bg-gray-400 dark:disabled:bg-gray-600 transition-colors"
            >
              Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
