import { auth } from '@/lib/auth'

export default async function DashboardPage() {
  const session = await auth()

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">
        Welcome, {session?.user?.name ?? 'there'}
      </h1>
      <p className="mt-2 text-gray-500">
        Your journeys will appear here. Let&apos;s start your first one.
      </p>
    </div>
  )
}
