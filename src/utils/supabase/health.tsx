import { projectId, publicAnonKey } from './info'

let healthCheckCache: { isHealthy: boolean; lastCheck: number } | null = null
const CACHE_DURATION = 60000 // 1 minute

export async function checkSupabaseHealth(): Promise<boolean> {
  // Return cached result if available and fresh
  if (healthCheckCache && Date.now() - healthCheckCache.lastCheck < CACHE_DURATION) {
    return healthCheckCache.isHealthy
  }

  try {
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`
      },
      signal: AbortSignal.timeout(5000) // 5 second timeout
    })

    const isHealthy = response.ok
    healthCheckCache = { isHealthy, lastCheck: Date.now() }
    return isHealthy
  } catch (error) {
    console.warn('Supabase health check failed:', error)
    healthCheckCache = { isHealthy: false, lastCheck: Date.now() }
    return false
  }
}
