import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Helper function to verify user authentication
async function verifyAuth(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return null;
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return null;
  }
  
  return user;
}

// Generate unique trip ID
function generateTripId(): string {
  return `TRIP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// User signup
app.post('/make-server-ad49148c/auth/signup', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password, name, phone } = body

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, phone },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })

    if (error) {
      return c.json({ error: error.message }, 400)
    }

    console.log(`User created successfully: ${email}`)
    return c.json({ success: true, user: data.user })

  } catch (error) {
    console.log(`Error creating user: ${error}`)
    return c.json({ error: 'Failed to create user', details: error.message }, 500)
  }
})

// Submit trip data
app.post('/make-server-ad49148c/trips', async (c) => {
  try {
    const user = await verifyAuth(c.req.raw)
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }

    const body = await c.req.json()
    const { origin, destination, mode, startTime, companions, userConsent, deviceInfo, routeData } = body

    if (!userConsent) {
      return c.json({ error: 'User consent is required' }, 400)
    }

    const tripId = generateTripId()
    const timestamp = new Date().toISOString()

    // Store trip data
    const tripData = {
      tripId,
      userId: user.id,
      userEmail: user.email,
      origin,
      destination,
      mode,
      startTime,
      companions: companions || [],
      userConsent,
      deviceInfo: deviceInfo || {},
      routeData: routeData || {},
      submittedAt: timestamp,
      status: 'submitted'
    }

    await kv.set(`trip:${tripId}`, tripData)

    // Store in trip index for easy retrieval
    const existingTrips = await kv.get('trips:all') || []
    existingTrips.push(tripId)
    await kv.set('trips:all', existingTrips)

    // Store user's trip list
    const userTrips = await kv.get(`user:trips:${user.id}`) || []
    userTrips.push(tripId)
    await kv.set(`user:trips:${user.id}`, userTrips)

    console.log(`Trip data stored successfully: ${tripId}`)
    
    return c.json({ 
      success: true, 
      tripId,
      message: 'Trip data submitted successfully'
    })

  } catch (error) {
    console.log(`Error storing trip data: ${error}`)
    return c.json({ error: 'Failed to store trip data', details: error.message }, 500)
  }
})

// Get all trips (for NATPAC scientists)
app.get('/make-server-ad49148c/trips', async (c) => {
  try {
    const tripIds = await kv.get('trips:all') || []
    const trips = []

    for (const tripId of tripIds) {
      const tripData = await kv.get(`trip:${tripId}`)
      if (tripData) {
        trips.push(tripData)
      }
    }

    return c.json({ trips, count: trips.length })

  } catch (error) {
    console.log(`Error retrieving trip data: ${error}`)
    return c.json({ error: 'Failed to retrieve trip data', details: error.message }, 500)
  }
})

// Get trip statistics
app.get('/make-server-ad49148c/trips/stats', async (c) => {
  try {
    const tripIds = await kv.get('trips:all') || []
    const trips = []

    for (const tripId of tripIds) {
      const tripData = await kv.get(`trip:${tripId}`)
      if (tripData) {
        trips.push(tripData)
      }
    }

    const stats = {
      totalTrips: trips.length,
      modeDistribution: {},
      companionStats: {
        tripsWithCompanions: 0,
        totalCompanions: 0
      },
      timeDistribution: {},
      submissionDates: trips.map(t => t.submittedAt?.split('T')[0]).filter(Boolean)
    }

    trips.forEach(trip => {
      // Mode distribution
      const mode = trip.mode || 'Unknown'
      stats.modeDistribution[mode] = (stats.modeDistribution[mode] || 0) + 1

      // Companion stats
      if (trip.companions && trip.companions.length > 0) {
        stats.companionStats.tripsWithCompanions++
        stats.companionStats.totalCompanions += trip.companions.length
      }

      // Time distribution
      if (trip.startTime) {
        const hour = new Date(trip.startTime).getHours()
        const timeSlot = `${hour}:00-${hour + 1}:00`
        stats.timeDistribution[timeSlot] = (stats.timeDistribution[timeSlot] || 0) + 1
      }
    })

    return c.json(stats)

  } catch (error) {
    console.log(`Error generating trip statistics: ${error}`)
    return c.json({ error: 'Failed to generate statistics', details: error.message }, 500)
  }
})

// Save favorite places
app.post('/make-server-ad49148c/favorites', async (c) => {
  try {
    const user = await verifyAuth(c.req.raw)
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }

    const body = await c.req.json()
    const { name, address, coordinates, type } = body

    const favoriteId = `fav_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const favoriteData = {
      favoriteId,
      userId: user.id,
      name,
      address,
      coordinates,
      type,
      createdAt: new Date().toISOString()
    }

    await kv.set(`favorite:${favoriteId}`, favoriteData)

    // Update user's favorites list
    const userFavorites = await kv.get(`user:favorites:${user.id}`) || []
    userFavorites.push(favoriteId)
    await kv.set(`user:favorites:${user.id}`, userFavorites)

    return c.json({ success: true, favoriteId })

  } catch (error) {
    console.log(`Error saving favorite: ${error}`)
    return c.json({ error: 'Failed to save favorite', details: error.message }, 500)
  }
})

// Get user favorites
app.get('/make-server-ad49148c/favorites', async (c) => {
  try {
    const user = await verifyAuth(c.req.raw)
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }

    const favoriteIds = await kv.get(`user:favorites:${user.id}`) || []
    const favorites = []

    for (const favoriteId of favoriteIds) {
      const favoriteData = await kv.get(`favorite:${favoriteId}`)
      if (favoriteData) {
        favorites.push(favoriteData)
      }
    }

    return c.json({ favorites })

  } catch (error) {
    console.log(`Error retrieving favorites: ${error}`)
    return c.json({ error: 'Failed to retrieve favorites', details: error.message }, 500)
  }
})

// Save frequently used routes
app.post('/make-server-ad49148c/routes', async (c) => {
  try {
    const user = await verifyAuth(c.req.raw)
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }

    const body = await c.req.json()
    const { name, origin, destination, waypoints, mode, estimatedDuration } = body

    const routeId = `route_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const routeData = {
      routeId,
      userId: user.id,
      name,
      origin,
      destination,
      waypoints: waypoints || [],
      mode,
      estimatedDuration,
      createdAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      useCount: 1
    }

    await kv.set(`route:${routeId}`, routeData)

    // Update user's routes list
    const userRoutes = await kv.get(`user:routes:${user.id}`) || []
    userRoutes.push(routeId)
    await kv.set(`user:routes:${user.id}`, userRoutes)

    return c.json({ success: true, routeId })

  } catch (error) {
    console.log(`Error saving route: ${error}`)
    return c.json({ error: 'Failed to save route', details: error.message }, 500)
  }
})

// Get user routes
app.get('/make-server-ad49148c/routes', async (c) => {
  try {
    const user = await verifyAuth(c.req.raw)
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }

    const routeIds = await kv.get(`user:routes:${user.id}`) || []
    const routes = []

    for (const routeId of routeIds) {
      const routeData = await kv.get(`route:${routeId}`)
      if (routeData) {
        routes.push(routeData)
      }
    }

    // Sort by most recently used
    routes.sort((a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime())

    return c.json({ routes })

  } catch (error) {
    console.log(`Error retrieving routes: ${error}`)
    return c.json({ error: 'Failed to retrieve routes', details: error.message }, 500)
  }
})

// Health check
app.get('/make-server-ad49148c/health', (c) => {
  return c.json({ status: 'healthy', service: 'TripSnap API' })
})

Deno.serve(app.fetch)