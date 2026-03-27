import React, { useState, useEffect } from 'react'
import { TripForm } from './components/TripForm'
import { DataDashboard } from './components/DataDashboard'
import { AuthScreen } from './components/AuthScreen'
import { SearchScreen } from './components/SearchScreen'
import { MapScreen } from './components/MapScreen'
import { Button } from './components/ui/button'
import { Card, CardContent } from './components/ui/card'
import { Avatar, AvatarFallback } from './components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './components/ui/dropdown-menu'
import { MapPin, BarChart3, Search, Route, User, LogOut, Settings } from 'lucide-react'
import { ImageWithFallback } from './components/figma/ImageWithFallback'
import { supabase } from './utils/supabase/client'

interface Location {
  name: string
  address: string
  coordinates?: { lat: number; lng: number }
}

export default function App() {
  const [currentView, setCurrentView] = useState<'auth' | 'home' | 'search' | 'map' | 'form' | 'dashboard'>('home')
  const [user, setUser] = useState<any>(null)
  const [accessToken, setAccessToken] = useState<string>('')
  const [selectedOrigin, setSelectedOrigin] = useState<Location | null>(null)
  const [selectedDestination, setSelectedDestination] = useState<Location | null>(null)
  const [searchingFor, setSearchingFor] = useState<'origin' | 'destination' | null>(null)



  useEffect(() => {
    // Check for existing session on app load
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) {
          console.warn('Session check failed:', error)
          return
        }
        if (session?.user) {
          setUser(session.user)
          setAccessToken(session.access_token || '')
          setCurrentView('home')
        }
      } catch (err) {
        console.warn('Session check error:', err)
        // Silently fail - user can still use the app without auth
      }
    }
    checkSession()
  }, [])

  const handleAuthSuccess = async (authUser: any) => {
    setUser(authUser)
    // Get the session to access the access token
    try {
      const { data: { session } } = await supabase.auth.getSession()
      setAccessToken(session?.access_token || '')
    } catch (err) {
      console.warn('Failed to get session:', err)
    }
    setCurrentView('home')
  }

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.warn('Sign out error:', err)
    }
    setUser(null)
    setAccessToken('')
    setCurrentView('auth')
  }

  const handleLocationSelect = (location: Location) => {
    if (searchingFor === 'origin') {
      setSelectedOrigin(location)
    } else if (searchingFor === 'destination') {
      setSelectedDestination(location)
    }
    setSearchingFor(null)
    setCurrentView('home')
  }

  const handleStartSearch = (type: 'origin' | 'destination') => {
    if (!user) {
      setCurrentView('auth')
      return
    }
    setSearchingFor(type)
    setCurrentView('search')
  }

  const handlePlanRoute = () => {
    if (!user) {
      setCurrentView('auth')
      return
    }
    if (selectedOrigin && selectedDestination) {
      setCurrentView('map')
    }
  }

  const handleStartTrip = (routeData: any) => {
    setCurrentView('form')
  }

  if (currentView === 'auth') {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />
  }

  if (currentView === 'search') {
    return (
      <SearchScreen 
        onLocationSelect={handleLocationSelect}
        onBack={() => setCurrentView('home')}
        accessToken={accessToken}
      />
    )
  }

  if (currentView === 'map') {
    return (
      <MapScreen
        origin={selectedOrigin}
        destination={selectedDestination}
        onBack={() => setCurrentView('home')}
        onStartTrip={handleStartTrip}
        accessToken={accessToken}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">TripSnap</span>
          </div>
          
          <div className="flex items-center space-x-2">
            {currentView !== 'home' && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setCurrentView('home')}
              >
                Home
              </Button>
            )}
            
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-blue-600 text-white text-sm">
                      {user.user_metadata?.name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="text-sm">
                    <User className="w-4 h-4 mr-2" />
                    {user.user_metadata?.name || user.email}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        {currentView === 'home' && (
          <div className="space-y-6">
            {/* Welcome Message */}
            {user ? (
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardContent className="p-4">
                  <h2 className="font-semibold text-gray-900">
                    Welcome back, {user.user_metadata?.name || 'User'}! 👋
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Ready to track your next journey?
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardContent className="p-4">
                  <h2 className="font-semibold text-gray-900">
                    Welcome to TripSnap! 👋
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    <Button 
                      variant="link" 
                      className="p-0 h-auto text-blue-600" 
                      onClick={() => setCurrentView('auth')}
                    >
                      Sign in
                    </Button> to save your trips and access all features.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Smart Search Bar */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Search className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold">Plan Your Trip</h3>
                </div>
                
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 text-left"
                    onClick={() => handleStartSearch('origin')}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-gray-600">
                        {selectedOrigin ? selectedOrigin.name : 'Choose starting point...'}
                      </span>
                    </div>
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 text-left"
                    onClick={() => handleStartSearch('destination')}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-gray-600">
                        {selectedDestination ? selectedDestination.name : 'Choose destination...'}
                      </span>
                    </div>
                  </Button>

                  {selectedOrigin && selectedDestination && (
                    <Button 
                      className="w-full h-12 bg-blue-600 hover:bg-blue-700"
                      onClick={handlePlanRoute}
                    >
                      <Route className="w-5 h-5 mr-2" />
                      Plan Route & Start Trip
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2"
                onClick={() => user ? setCurrentView('form') : setCurrentView('auth')}
              >
                <MapPin className="w-6 h-6 text-blue-600" />
                <span className="text-sm">Quick Trip</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2"
                onClick={() => setCurrentView('dashboard')}
              >
                <BarChart3 className="w-6 h-6 text-green-600" />
                <span className="text-sm">Analytics</span>
              </Button>
            </div>

            {/* Hero Section */}
            <div className="text-center space-y-4">
              <div className="relative w-full h-40 rounded-xl overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1687580712698-7a6d7f9d9d49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2JpbGUlMjB0cmFuc3BvcnRhdGlvbiUyMHRyYXZlbCUyMG1hcHxlbnwxfHx8fDE3NTc0MjEwMDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Transportation mapping"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-3 text-white">
                  <h1 className="text-lg font-bold">Smart Trip Tracking</h1>
                  <p className="text-xs opacity-90">Help NATPAC improve transportation planning</p>
                </div>
              </div>
            </div>

            {/* Features */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <h3 className="font-semibold">Enhanced Features</h3>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <div>🗺️ Interactive maps</div>
                  <div>🔍 Smart search</div>
                  <div>📍 Route planning</div>
                  <div>💾 Save favorites</div>
                  <div>👥 Companion tracking</div>
                  <div>📊 Data insights</div>
                  <div>🔐 Privacy protected</div>
                  <div>☁️ Cloud sync</div>
                </div>
              </CardContent>
            </Card>

            {/* Footer */}
            <div className="text-center pt-4">
              <p className="text-xs text-gray-500">
                Powered by NATPAC • Transportation Planning Research
              </p>
            </div>
          </div>
        )}

        {currentView === 'form' && (
          <TripForm 
            onComplete={() => setCurrentView('home')} 
            accessToken={accessToken}
            prefilledOrigin={selectedOrigin}
            prefilledDestination={selectedDestination}
          />
        )}

        {currentView === 'dashboard' && (
          <DataDashboard accessToken={accessToken} />
        )}
      </div>
    </div>
  )
}