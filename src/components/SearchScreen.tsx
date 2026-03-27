import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Input } from './ui/input'
import { Badge } from './ui/badge'
import { Search, MapPin, Heart, Clock, Star, Map, Navigation } from 'lucide-react'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface SearchResult {
  id: string
  name: string
  address: string
  type: string
  coordinates?: { lat: number; lng: number }
  rating?: number
  image?: string
}

interface Favorite {
  favoriteId: string
  name: string
  address: string
  type: string
  coordinates?: { lat: number; lng: number }
}

interface SearchScreenProps {
  onLocationSelect: (location: { name: string; address: string; coordinates?: any }) => void
  onBack: () => void
  accessToken: string
}

export function SearchScreen({ onLocationSelect, onBack, accessToken }: SearchScreenProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [searchType, setSearchType] = useState<'general' | 'beach' | 'hill' | 'city'>('general')
  const [isLoading, setIsLoading] = useState(false)

  // Background images based on search type
  const backgrounds = {
    general: "https://images.unsplash.com/photo-1687580712698-7a6d7f9d9d49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2JpbGUlMjB0cmFuc3BvcnRhdGlvbiUyMHRyYXZlbCUyMG1hcHxlbnwxfHx8fDE3NTc0MjEwMDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    beach: "https://images.unsplash.com/photo-1624225714034-933778bb34c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHNjZW5pYyUyMG9jZWFuJTIwdmlld3xlbnwxfHx8fDE3NTc0MzQyMDl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    hill: "https://images.unsplash.com/photo-1734883502990-c002b4e47026?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3VudGFpbiUyMGhpbGwlMjBzdGF0aW9uJTIwc2NlbmljfGVufDF8fHx8MTc1NzQzNDIxMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    city: "https://images.unsplash.com/photo-1690022107126-5fa507a2c26c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwdXJiYW4lMjBsYW5kc2NhcGV8ZW58MXx8fHwxNzU3NDM0MjE3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
  }

  useEffect(() => {
    loadFavorites()
    loadRecentSearches()
  }, [])

  useEffect(() => {
    // Detect search type based on query
    const query = searchQuery.toLowerCase()
    if (query.includes('beach') || query.includes('sea') || query.includes('ocean') || query.includes('coast')) {
      setSearchType('beach')
    } else if (query.includes('hill') || query.includes('mountain') || query.includes('peak') || query.includes('valley')) {
      setSearchType('hill')
    } else if (query.includes('city') || query.includes('urban') || query.includes('downtown') || query.includes('metro')) {
      setSearchType('city')
    } else {
      setSearchType('general')
    }
  }, [searchQuery])

  const loadFavorites = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/favorites`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      })
      const data = await response.json()
      if (data.favorites) {
        setFavorites(data.favorites)
      }
    } catch (error) {
      console.error('Error loading favorites:', error)
    }
  }

  const loadRecentSearches = () => {
    const stored = localStorage.getItem('tripsnap_recent_searches')
    if (stored) {
      setRecentSearches(JSON.parse(stored))
    }
  }

  const saveRecentSearch = (query: string) => {
    const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem('tripsnap_recent_searches', JSON.stringify(updated))
  }

  const simulateSearch = async (query: string) => {
    setIsLoading(true)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock search results based on query type
    const mockResults: SearchResult[] = []
    
    if (searchType === 'beach') {
      mockResults.push(
        { id: '1', name: 'Marina Beach', address: 'Chennai, Tamil Nadu', type: 'Beach', rating: 4.2 },
        { id: '2', name: 'Kovalam Beach', address: 'Thiruvananthapuram, Kerala', type: 'Beach', rating: 4.5 },
        { id: '3', name: 'Varkala Beach', address: 'Varkala, Kerala', type: 'Beach', rating: 4.4 }
      )
    } else if (searchType === 'hill') {
      mockResults.push(
        { id: '4', name: 'Munnar Hill Station', address: 'Idukki, Kerala', type: 'Hill Station', rating: 4.6 },
        { id: '5', name: 'Ooty', address: 'Nilgiris, Tamil Nadu', type: 'Hill Station', rating: 4.3 },
        { id: '6', name: 'Kodaikanal', address: 'Dindigul, Tamil Nadu', type: 'Hill Station', rating: 4.4 }
      )
    } else if (searchType === 'city') {
      mockResults.push(
        { id: '7', name: 'Kochi City Center', address: 'Ernakulam, Kerala', type: 'City Center', rating: 4.1 },
        { id: '8', name: 'Chennai Central', address: 'Chennai, Tamil Nadu', type: 'City Center', rating: 4.0 },
        { id: '9', name: 'Bangalore City', address: 'Bangalore, Karnataka', type: 'City Center', rating: 4.2 }
      )
    } else {
      mockResults.push(
        { id: '10', name: `${query} Center`, address: `${query}, India`, type: 'Location', rating: 4.0 },
        { id: '11', name: `${query} Station`, address: `${query}, India`, type: 'Transit', rating: 3.8 },
        { id: '12', name: `${query} Market`, address: `${query}, India`, type: 'Commercial', rating: 4.1 }
      )
    }
    
    setSearchResults(mockResults)
    setIsLoading(false)
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    saveRecentSearch(searchQuery)
    await simulateSearch(searchQuery)
  }

  const handleLocationSelect = async (location: SearchResult | Favorite) => {
    const locationData = {
      name: location.name,
      address: location.address,
      coordinates: location.coordinates || { lat: 0, lng: 0 }
    }
    
    onLocationSelect(locationData)
  }

  const saveFavorite = async (location: SearchResult) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          name: location.name,
          address: location.address,
          coordinates: location.coordinates || { lat: 0, lng: 0 },
          type: location.type
        })
      })

      const result = await response.json()
      if (result.success) {
        loadFavorites() // Refresh favorites list
      }
    } catch (error) {
      console.error('Error saving favorite:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dynamic Background Header */}
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback
          src={backgrounds[searchType]}
          alt={`${searchType} background`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Search Bar */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-white rounded-lg shadow-lg p-3">
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search places, beaches, hills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 pr-4"
                />
              </div>
              <Button onClick={handleSearch} disabled={isLoading}>
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="absolute top-4 left-4 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20"
        >
          ← Back
        </Button>
      </div>

      <div className="max-w-md mx-auto px-4 py-4 space-y-4">
        {/* Search Type Indicator */}
        {searchQuery && (
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="capitalize">
              {searchType === 'general' ? 'General' : `${searchType} destinations`}
            </Badge>
            {searchType !== 'general' && (
              <span className="text-sm text-gray-600">
                Showing {searchType} results
              </span>
            )}
          </div>
        )}

        {/* Recent Searches */}
        {!searchQuery && recentSearches.length > 0 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Clock className="w-4 h-4 text-gray-600" />
                <h3 className="font-medium">Recent Searches</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((search, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setSearchQuery(search)}
                    className="text-xs"
                  >
                    {search}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Favorites */}
        {!searchQuery && favorites.length > 0 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Heart className="w-4 h-4 text-red-500" />
                <h3 className="font-medium">Favorite Places</h3>
              </div>
              <div className="space-y-2">
                {favorites.slice(0, 3).map((favorite) => (
                  <div
                    key={favorite.favoriteId}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                    onClick={() => handleLocationSelect(favorite)}
                  >
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-600" />
                      <div>
                        <p className="font-medium text-sm">{favorite.name}</p>
                        <p className="text-xs text-gray-600">{favorite.address}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {favorite.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Search className="w-4 h-4 text-gray-600" />
                <h3 className="font-medium">Search Results</h3>
              </div>
              <div className="space-y-3">
                {searchResults.map((result) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleLocationSelect(result)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium">{result.name}</h4>
                        {result.rating && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className="text-xs text-gray-600">{result.rating}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{result.address}</p>
                      <Badge variant="outline" className="text-xs mt-1">
                        {result.type}
                      </Badge>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          saveFavorite(result)
                        }}
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Navigation className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Quick Search</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => setSearchQuery('beach')}
                className="flex items-center space-x-2"
              >
                <span>🏖️</span>
                <span>Beaches</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setSearchQuery('hill station')}
                className="flex items-center space-x-2"
              >
                <span>⛰️</span>
                <span>Hills</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setSearchQuery('city center')}
                className="flex items-center space-x-2"
              >
                <span>🏙️</span>
                <span>Cities</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => setSearchQuery('temple')}
                className="flex items-center space-x-2"
              >
                <span>🛕</span>
                <span>Temples</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}