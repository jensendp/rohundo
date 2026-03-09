'use client'

import { useState, useTransition } from 'react'
import { deleteTimeEntry } from '@/app/(app)/journeys/[id]/actions'

type Props = { entryId: string; journeyId: string }

export function DeleteTimeEntryButton({ entryId, journeyId }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteTimeEntry(entryId, journeyId)
      if (result && 'error' in result) {
        setError(result.error)
        setConfirming(false)
      }
    })
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
        >
          {isPending ? 'Deleting...' : 'Confirm'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="text-xs font-medium text-gray-400 hover:text-gray-600 disabled:opacity-50"
        >
          Cancel
        </button>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="text-xs font-medium text-gray-400 hover:text-red-600"
    >
      Delete
    </button>
  )
}
