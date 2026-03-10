'use client'

import { useState, useTransition } from 'react'
import { deleteJourney } from '@/app/(app)/journeys/actions'
import { ConfirmModal } from '@/components/ui/confirm-modal'

export function DeleteJourneyButton({ journeyId }: { journeyId: string }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteJourney(journeyId)
      if (result && 'error' in result) {
        setError(result.error)
      }
      // on success deleteJourney redirects to /dashboard — no need to close
    })
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        Delete journey
      </button>
      {open && (
        <ConfirmModal
          title="Delete journey?"
          description="This journey and all its time entries will be permanently deleted. This cannot be undone."
          confirmLabel="Delete journey"
          isPending={isPending}
          error={error}
          onConfirm={handleConfirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  )
}
