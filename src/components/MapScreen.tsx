import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { MapPin, Navigation, Clock, Save, Route, AlertCircle, Car, Fuel, Coffee } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface Location {
  name: string
  address: string
  coordinates: { lat: number; lng: number }
}

interface RouteInfo {
  distance: string
  duration: string
  mode: string
}

interface LocalUpdate {
  id: string
  type: 'roadblock' | 'fuel' | 'rest' | 'amenity'
  title: string
  description: string
  location: string
  severity: 'low' | 'medium' | 'high'
}

interface MapScreenProps {
  origin?: Location
  destination?: Location
  onBack: () => void
  onStartTrip: (routeData: any) => void
  accessToken: string
}

export function MapScreen({ origin, destination, onBack, onStartTrip, accessToken }: MapScreenProps) {
  const [selectedMode, setSelectedMode] = useState('Car (Personal)')
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [routeName, setRouteName] = useState('')
  const [localUpdates, setLocalUpdates] = useState<LocalUpdate[]>([])
  const [waypoints, setWaypoints] = useState<Location[]>([])

  const transportModes = [
    'Walking', 'Bicycle', 'Motorcycle/Scooter', 'Car (Personal)', 
    'Car (Shared)', 'Auto-rickshaw', 'Bus (Public)', 'Bus (Private)',
    'Train/Metro', 'Taxi/Cab'
  ]

  useEffect(() => {
    if (origin && destination) {
      calculateRoute()
      loadLocalUpdates()
    }
  }, [origin, destination, selectedMode])

  const calculateRoute = async () => {
    setIsLoading(true)
    
    // Simulate route calculation
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Mock route calculation based on mode
    const distances = {
      'Walking': '2.3 km',
      'Bicycle': '2.1 km',
      'Car (Personal)': '3.8 km',
      'Bus (Public)': '4.2 km',
      'Train/Metro': '3.2 km'
    }

    const durations = {
      'Walking': '28 min',
      'Bicycle': '12 min',
      'Car (Personal)': '15 min',
      'Bus (Public)': '25 min',
      'Train/Metro': '18 min'
    }

    setRouteInfo({
      distance: distances[selectedMode] || '3.5 km',
      duration: durations[selectedMode] || '20 min',
      mode: selectedMode
    })

    setIsLoading(false)
  }

  const loadLocalUpdates = () => {
    // Mock local updates
    const updates: LocalUpdate[] = [
      {
        id: '1',
        type: 'roadblock',
        title: 'Road Construction',
        description: 'Lane closure on MG Road, expect delays',
        location: 'MG Road Junction',
        severity: 'medium'
      },
      {
        id: '2',
        type: 'fuel',
        title: 'Fuel Available',
        description: 'Indian Oil petrol pump - 200m ahead',
        location: 'Near route',
        severity: 'low'
      },
      {
        id: '3',
        type: 'rest',
        title: 'Rest Area',
        description: 'Coffee shop and restrooms available',
        location: '1.5 km ahead',
        severity: 'low'
      }
    ]
    setLocalUpdates(updates)
  }

  const getUpdateIcon = (type: string) => {
    switch (type) {
      case 'roadblock': return <AlertCircle className="w-4 h-4 text-orange-500" />
      case 'fuel': return <Fuel className="w-4 h-4 text-blue-500" />
      case 'rest': return <Coffee className="w-4 h-4 text-green-500" />
      default: return <MapPin className="w-4 h-4 text-gray-500" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-500 bg-red-50'
      case 'medium': return 'border-orange-500 bg-orange-50'
      default: return 'border-blue-500 bg-blue-50'
    }
  }

  const saveRoute = async () => {
    if (!routeName.trim() || !origin || !destination) return

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/routes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          name: routeName,
          origin: origin.name,
          destination: destination.name,
          waypoints,
          mode: selectedMode,
          estimatedDuration: routeInfo?.duration || 'Unknown'
        })
      })

      const result = await response.json()
      if (result.success) {
        alert('Route saved successfully!')
        setRouteName('')
      }
    } catch (error) {
      console.error('Error saving route:', error)
      alert('Failed to save route')
    }
  }

  const handleStartTrip = () => {
    const routeData = {
      origin,
      destination,
      waypoints,
      mode: selectedMode,
      routeInfo,
      localUpdates
    }
    onStartTrip(routeData)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={onBack}>
            ← Back
          </Button>
          <h1 className="font-semibold">Route Planning</h1>
          <div></div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-4 space-y-4">
        {/* Route Overview */}
        {origin && destination && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Route className="w-5 h-5" />
                <span>Route Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">{origin.name}</span>
                </div>
                <div className="ml-1.5 border-l-2 border-gray-300 h-4"></div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm font-medium">{destination.name}</span>
                </div>
              </div>

              <div className="mt-4">
                <label className="text-sm font-medium">Transportation Mode</label>
                <Select value={selectedMode} onValueChange={setSelectedMode}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {transportModes.map((mode) => (
                      <SelectItem key={mode} value={mode}>
                        {mode}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {isLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-600 mt-2">Calculating route...</p>
                </div>
              ) : routeInfo && (
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-center">
                    <div className="text-lg font-bold text-blue-600">{routeInfo.distance}</div>
                    <div className="text-xs text-gray-600">Distance</div>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg text-center">
                    <div className="text-lg font-bold text-green-600">{routeInfo.duration}</div>
                    <div className="text-xs text-gray-600">Duration</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Map Placeholder */}
        <Card>
          <CardContent className="p-0">
            <div className="relative h-48 bg-gradient-to-br from-blue-100 to-green-100 rounded-lg overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <MapPin className="w-8 h-8 text-gray-600 mx-auto" />
                  <p className="text-sm text-gray-600">Interactive Map View</p>
                  <p className="text-xs text-gray-500">Route visualization would appear here</p>
                </div>
              </div>
              
              {/* Mock route line */}
              {origin && destination && (
                <svg className="absolute inset-0 w-full h-full">
                  <path
                    d="M 50 150 Q 150 100 250 50"
                    stroke="#3B82F6"
                    strokeWidth="3"
                    fill="none"
                    strokeDasharray="5,5"
                  />
                  <circle cx="50" cy="150" r="6" fill="#10B981" />
                  <circle cx="250" cy="50" r="6" fill="#EF4444" />
                </svg>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Context-Aware Guidance */}
        {selectedMode && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                {selectedMode === 'Walking' ? '🚶 Walking Guide' : 
                 selectedMode.includes('Car') ? '🚗 Driving Guide' : 
                 selectedMode.includes('Bus') ? '🚌 Transit Guide' : '🚴 Travel Guide'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {selectedMode === 'Walking' && (
                  <>
                    <p>• Use pedestrian pathways and sidewalks</p>
                    <p>• Cross at designated zebra crossings</p>
                    <p>• Stay hydrated, carry water</p>
                  </>
                )}
                {selectedMode.includes('Car') && (
                  <>
                    <p>• Check parking availability at destination</p>
                    <p>• Current fuel prices: ₹102.50/L</p>
                    <p>• Avoid peak hours (8-10 AM, 6-8 PM)</p>
                  </>
                )}
                {selectedMode.includes('Bus') && (
                  <>
                    <p>• Next bus arrives in 8 minutes</p>
                    <p>• Bus fare: ₹15-25 depending on distance</p>
                    <p>• Buy tickets via mobile app for convenience</p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Local Updates */}
        {localUpdates.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5" />
                <span>Local Updates</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {localUpdates.map((update) => (
                <div
                  key={update.id}
                  className={`p-3 border-l-4 rounded-r-lg ${getSeverityColor(update.severity)}`}
                >
                  <div className="flex items-start space-x-2">
                    {getUpdateIcon(update.type)}
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{update.title}</h4>
                      <p className="text-xs text-gray-600">{update.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{update.location}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Save Route */}
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3">
              <Input
                placeholder="Save this route with a name..."
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
              />
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={saveRoute}
                  disabled={!routeName.trim()}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Route
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleStartTrip}
                  disabled={!origin || !destination}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Start Trip
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}