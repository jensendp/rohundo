'use client'

import { useState, useTransition } from 'react'
import { deleteTimeEntry } from '@/app/(app)/journeys/[id]/actions'
import { ConfirmModal } from '@/components/ui/confirm-modal'

type Props = { entryId: string; journeyId: string }

export function DeleteTimeEntryButton({ entryId, journeyId }: Props) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteTimeEntry(entryId, journeyId)
      if (result && 'error' in result) {
        setError(result.error)
      } else {
        setOpen(false)
      }
    })
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs font-medium text-gray-400 hover:text-red-600"
      >
        Delete
      </button>
      {open && (
        <ConfirmModal
          title="Delete time entry?"
          description="This entry will be permanently removed and your progress will be updated."
          confirmLabel="Delete"
          isPending={isPending}
          error={error}
          onConfirm={handleConfirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  )
}
