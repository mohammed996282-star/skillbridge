
import { supabase } from './supabase'

export type StudentData = Record<string, unknown>

const CACHE_DURATION = 30_000

const cache = new Map<
  string,
  { data: StudentData; expiresAt: number }
>()

const pendingRequests = new Map<string, Promise<StudentData>>()

async function getCurrentUserId(): Promise<string> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()

  if (error) throw error

  if (!session?.user) {
    throw new Error('Please log in first.')
  }

  return session.user.id
}

async function loadForUser(userId: string): Promise<StudentData> {
  const cached = cache.get(userId)

  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const pending = pendingRequests.get(userId)

  if (pending) return pending

  const request = (async () => {
    const { data, error } = await supabase
      .from('student_data')
      .select('data')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) throw error

    const result = (data?.data as StudentData) ?? {}

    cache.set(userId, {
      data: result,
      expiresAt: Date.now() + CACHE_DURATION,
    })

    return result
  })()

  pendingRequests.set(userId, request)

  try {
    return await request
  } finally {
    pendingRequests.delete(userId)
  }
}

export async function loadStudentData(): Promise<StudentData> {
  const userId = await getCurrentUserId()
  return loadForUser(userId)
}

export async function saveStudentData(
  updates: StudentData
): Promise<void> {
  const userId = await getCurrentUserId()

  const currentData = await loadForUser(userId)

  const updatedData = {
    ...currentData,
    ...updates,
  }

  const { error } = await supabase
    .from('student_data')
    .upsert(
      {
        user_id: userId,
        data: updatedData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )

  if (error) throw error

  cache.set(userId, {
    data: updatedData,
    expiresAt: Date.now() + CACHE_DURATION,
  })
}

// Clear cached data when the user changes or signs out
supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT' || event === 'SIGNED_IN') {
    cache.clear()
    pendingRequests.clear()
  }
})
