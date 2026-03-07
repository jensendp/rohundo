'use client'

import { useActionState } from 'react'
import { createJourney } from '../actions'

export default function NewJourneyPage() {
  const [state, formAction, pending] = useActionState(
    async (_prev: { error: string } | null, formData: FormData) => {
      const result = await createJourney(formData)
      if (result && 'error' in result) return result
      return null
    },
    null
  )

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900">Start a new journey</h1>
      <p className="mt-1 text-gray-500">Define your 100-hour goal. You can always edit it later.</p>

      <form action={formAction} className="mt-8 space-y-5">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Journey title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="e.g. Learn Rust, Master Chess Openings"
          />
        </div>

        <div>
          <label htmlFor="discipline" className="block text-sm font-medium text-gray-700">
            Discipline <span className="text-red-500">*</span>
          </label>
          <input
            id="discipline"
            name="discipline"
            type="text"
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="e.g. Programming, Music, Fitness"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="What are you working toward? What does success look like?"
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            id="isPublic"
            name="isPublic"
            type="checkbox"
            defaultChecked
            className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          <label htmlFor="isPublic" className="text-sm text-gray-700">
            Make this journey public
          </label>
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
            {pending ? 'Creating...' : 'Create journey'}
          </button>
          <a href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            Cancel
          </a>
        </div>
      </form>
    </div>
  )
}
