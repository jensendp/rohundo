'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { createTimeEntry } from '@/app/(app)/journeys/[id]/log/actions'

export function LogTimeForm({ journeyId }: { journeyId: string }) {
  const today = new Date().toISOString().split('T')[0]

  const [state, formAction, pending] = useActionState(
    async (_prev: { error: string } | null, formData: FormData) => {
      const result = await createTimeEntry(journeyId, formData)
      if (result && 'error' in result) return result
      return null
    },
    null
  )

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Duration <span className="text-red-500">*</span>
        </label>
        <div className="mt-1 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <input
              name="hours"
              type="number"
              min="0"
              defaultValue="0"
              className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <span className="text-sm text-gray-500">h</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              name="minutes"
              type="number"
              min="0"
              max="59"
              defaultValue="0"
              className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <span className="text-sm text-gray-500">m</span>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="loggedAt" className="block text-sm font-medium text-gray-700">
          Date <span className="text-gray-400">(optional, defaults to today)</span>
        </label>
        <input
          id="loggedAt"
          name="loggedAt"
          type="date"
          defaultValue={today}
          className="mt-1 block w-48 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Notes <span className="text-gray-400">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="What did you work on?"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
        >
          {pending ? 'Saving...' : 'Log time'}
        </button>
        <Link href={`/journeys/${journeyId}`} className="text-sm text-gray-500 hover:text-gray-700">
          Cancel
        </Link>
      </div>
    </form>
  )
}
