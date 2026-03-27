import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { Users, MapPin, Clock, TrendingUp, Download, RefreshCw, Filter, Calendar, Search } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface TripStats {
  totalTrips: number
  modeDistribution: Record<string, number>
  companionStats: {
    tripsWithCompanions: number
    totalCompanions: number
  }
  timeDistribution: Record<string, number>
  submissionDates: string[]
}

interface Trip {
  tripId: string
  origin: string
  destination: string
  mode: string
  startTime: string
  companions: Array<{ ageGroup: string; gender: string }>
  submittedAt: string
}

interface DashboardProps {
  accessToken?: string
}

export function DataDashboard({ accessToken }: DashboardProps = {}) {
  const [stats, setStats] = useState<TripStats | null>(null)
  const [trips, setTrips] = useState<Trip[]>([])
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'overview' | 'details' | 'analytics'>('overview')
  
  // Filter states
  const [filters, setFilters] = useState({
    mode: 'all',
    dateFrom: '',
    dateTo: '',
    companionCount: 'any',
    searchTerm: ''
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const authHeader = accessToken ? `Bearer ${accessToken}` : `Bearer ${publicAnonKey}`
      
      // Load statistics
      const statsResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/trips/stats`, {
        headers: {
          'Authorization': authHeader
        }
      })
      const statsData = await statsResponse.json()
      setStats(statsData)

      // Load trip details
      const tripsResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/trips`, {
        headers: {
          'Authorization': authHeader
        }
      })
      const tripsData = await tripsResponse.json()
      setTrips(tripsData.trips || [])
      setFilteredTrips(tripsData.trips || [])

    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Apply filters to trips
  useEffect(() => {
    let filtered = [...trips]

    if (filters.mode && filters.mode !== 'all') {
      filtered = filtered.filter(trip => trip.mode === filters.mode)
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(trip => 
        new Date(trip.submittedAt) >= new Date(filters.dateFrom)
      )
    }

    if (filters.dateTo) {
      filtered = filtered.filter(trip => 
        new Date(trip.submittedAt) <= new Date(filters.dateTo)
      )
    }

    if (filters.companionCount && filters.companionCount !== 'any') {
      const count = parseInt(filters.companionCount)
      if (count === 0) {
        filtered = filtered.filter(trip => trip.companions.length === 0)
      } else {
        filtered = filtered.filter(trip => trip.companions.length >= count)
      }
    }

    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase()
      filtered = filtered.filter(trip => 
        trip.origin.toLowerCase().includes(term) ||
        trip.destination.toLowerCase().includes(term) ||
        trip.mode.toLowerCase().includes(term)
      )
    }

    setFilteredTrips(filtered)
  }, [filters, trips])

  const updateFilter = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({
      mode: 'all',
      dateFrom: '',
      dateTo: '',
      companionCount: 'any',
      searchTerm: ''
    })
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <RefreshCw className="w-8 h-8 mx-auto animate-spin text-blue-600" />
          <p className="mt-2 text-gray-600">Loading data...</p>
        </CardContent>
      </Card>
    )
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-600">No data available</p>
        </CardContent>
      </Card>
    )
  }

  const modeChartData = Object.entries(stats.modeDistribution).map(([mode, count]) => ({
    mode: mode.length > 10 ? mode.substring(0, 10) + '...' : mode,
    fullMode: mode,
    count
  }))

  const timeChartData = Object.entries(stats.timeDistribution).map(([time, count]) => ({
    time,
    count
  })).sort((a, b) => {
    const hourA = parseInt(a.time.split(':')[0])
    const hourB = parseInt(b.time.split(':')[0])
    return hourA - hourB
  })

  const pieColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316']

  const exportData = (format: 'json' | 'csv' | 'excel' = 'json') => {
    if (format === 'csv') {
      exportToCSV()
    } else if (format === 'excel') {
      exportToExcel()
    } else {
      const dataStr = JSON.stringify({ stats, trips: filteredTrips }, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `tripsnap-data-${new Date().toISOString().split('T')[0]}.json`
      link.click()
      URL.revokeObjectURL(url)
    }
  }

  const exportToCSV = () => {
    const headers = ['Trip ID', 'Origin', 'Destination', 'Mode', 'Start Time', 'Companions', 'Submitted At']
    const csvData = [
      headers.join(','),
      ...filteredTrips.map(trip => [
        trip.tripId,
        `"${trip.origin}"`,
        `"${trip.destination}"`,
        `"${trip.mode}"`,
        trip.startTime,
        trip.companions.length,
        trip.submittedAt
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvData], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tripsnap-data-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportToExcel = () => {
    // Simple Excel export (HTML table format that Excel can read)
    const excelData = `
      <table>
        <tr>
          <th>Trip ID</th>
          <th>Origin</th>
          <th>Destination</th>
          <th>Mode</th>
          <th>Start Time</th>
          <th>Companions</th>
          <th>Submitted At</th>
        </tr>
        ${filteredTrips.map(trip => `
          <tr>
            <td>${trip.tripId}</td>
            <td>${trip.origin}</td>
            <td>${trip.destination}</td>
            <td>${trip.mode}</td>
            <td>${trip.startTime}</td>
            <td>${trip.companions.length}</td>
            <td>${trip.submittedAt}</td>
          </tr>
        `).join('')}
      </table>
    `

    const blob = new Blob([excelData], { type: 'application/vnd.ms-excel' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tripsnap-data-${new Date().toISOString().split('T')[0]}.xls`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Generate time series data for analytics
  const getTimeSeriesData = () => {
    const dailyCounts = {}
    filteredTrips.forEach(trip => {
      const date = trip.submittedAt.split('T')[0]
      dailyCounts[date] = (dailyCounts[date] || 0) + 1
    })

    return Object.entries(dailyCounts)
      .map(([date, count]) => ({ date, trips: count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30) // Last 30 days
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Trip Data Insights</h2>
        <div className="flex space-x-2">
          <Button
            variant={view === 'overview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('overview')}
          >
            Overview
          </Button>
          <Button
            variant={view === 'details' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('details')}
          >
            Details
          </Button>
          <Button
            variant={view === 'analytics' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setView('analytics')}
          >
            Analytics
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-sm">
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-gray-600">Transportation Mode</label>
              <Select value={filters.mode} onValueChange={(value) => updateFilter('mode', value)}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="All modes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All modes</SelectItem>
                  <SelectItem value="Walking">Walking</SelectItem>
                  <SelectItem value="Car (Personal)">Car (Personal)</SelectItem>
                  <SelectItem value="Bus (Public)">Bus (Public)</SelectItem>
                  <SelectItem value="Bicycle">Bicycle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-600">Companions</label>
              <Select value={filters.companionCount} onValueChange={(value) => updateFilter('companionCount', value)}>
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="0">Solo trips</SelectItem>
                  <SelectItem value="1">1+ companions</SelectItem>
                  <SelectItem value="2">2+ companions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-gray-600">From Date</label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => updateFilter('dateFrom', e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-600">To Date</label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => updateFilter('dateTo', e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-gray-600">Search Locations</label>
            <div className="relative">
              <Search className="absolute left-2 top-2 w-3 h-3 text-gray-400" />
              <Input
                placeholder="Search origin or destination..."
                value={filters.searchTerm}
                onChange={(e) => updateFilter('searchTerm', e.target.value)}
                className="h-8 pl-7 text-xs"
              />
            </div>
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={clearFilters} className="flex-1">
              Clear Filters
            </Button>
            <Badge variant="secondary" className="px-2 py-1">
              {filteredTrips.length} of {trips.length} trips
            </Badge>
          </div>
        </CardContent>
      </Card>

      {view === 'overview' && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-600">Filtered Trips</p>
                    <p className="text-lg font-bold">{filteredTrips.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3">
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-xs text-gray-600">With Companions</p>
                    <p className="text-lg font-bold">
                      {filteredTrips.filter(trip => trip.companions.length > 0).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Mode Distribution Chart */}
          {modeChartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Transportation Modes</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={modeChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="mode" 
                      fontSize={10}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis fontSize={10} />
                    <Tooltip 
                      labelFormatter={(label, payload) => {
                        const item = payload?.[0]?.payload
                        return item?.fullMode || label
                      }}
                    />
                    <Bar dataKey="count" fill="#3B82F6" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Time Distribution */}
          {timeChartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Trip Times</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={timeChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="time" 
                      fontSize={10}
                      angle={-45}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis fontSize={10} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10B981" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Mode Distribution Pie Chart */}
          {modeChartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Mode Share</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={modeChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      dataKey="count"
                      label={({ mode, count }) => `${mode}: ${count}`}
                      labelStyle={{ fontSize: 10 }}
                    >
                      {modeChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {view === 'analytics' && (
        <>
          {/* Time Series Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Trips Over Time (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={getTimeSeriesData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    fontSize={10}
                    tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis fontSize={10} />
                  <Tooltip 
                    labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="trips" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Advanced Analytics */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="p-3">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {filteredTrips.length > 0 ? 
                      (filteredTrips.reduce((sum, trip) => sum + trip.companions.length, 0) / filteredTrips.length).toFixed(1) : 
                      '0'
                    }
                  </div>
                  <div className="text-xs text-gray-600">Avg Companions</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3">
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">
                    {Math.round((filteredTrips.filter(trip => trip.companions.length > 0).length / Math.max(filteredTrips.length, 1)) * 100)}%
                  </div>
                  <div className="text-xs text-gray-600">Social Trips</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Peak Hours Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Peak Travel Hours</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { time: '6:00-9:00 AM', trips: filteredTrips.filter(t => {
                    const hour = new Date(t.startTime).getHours()
                    return hour >= 6 && hour < 9
                  }).length, color: 'bg-blue-500' },
                  { time: '9:00-12:00 PM', trips: filteredTrips.filter(t => {
                    const hour = new Date(t.startTime).getHours()
                    return hour >= 9 && hour < 12
                  }).length, color: 'bg-green-500' },
                  { time: '12:00-3:00 PM', trips: filteredTrips.filter(t => {
                    const hour = new Date(t.startTime).getHours()
                    return hour >= 12 && hour < 15
                  }).length, color: 'bg-yellow-500' },
                  { time: '3:00-6:00 PM', trips: filteredTrips.filter(t => {
                    const hour = new Date(t.startTime).getHours()
                    return hour >= 15 && hour < 18
                  }).length, color: 'bg-orange-500' },
                  { time: '6:00-9:00 PM', trips: filteredTrips.filter(t => {
                    const hour = new Date(t.startTime).getHours()
                    return hour >= 18 && hour < 21
                  }).length, color: 'bg-red-500' }
                ].map((slot, index) => {
                  const maxTrips = Math.max(...filteredTrips.map(() => 1)) * 5 // Normalize
                  const width = maxTrips > 0 ? (slot.trips / maxTrips) * 100 : 0
                  return (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-xs w-20">{slot.time}</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${slot.color}`}
                          style={{ width: `${Math.max(width, slot.trips > 0 ? 10 : 0)}%` }}
                        />
                      </div>
                      <span className="text-xs w-6">{slot.trips}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {view === 'details' && (
        <div className="space-y-3">
          {filteredTrips.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-gray-600">
                  {trips.length === 0 ? 'No trips recorded yet' : 'No trips match the current filters'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredTrips.map((trip) => (
              <Card key={trip.tripId}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {trip.tripId.split('_')[1]}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(trip.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">
                        <span className="font-medium">{trip.origin}</span> → <span className="font-medium">{trip.destination}</span>
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">{trip.mode}</Badge>
                        {trip.companions.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            +{trip.companions.length} companions
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(trip.startTime).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    
                    {trip.companions.length > 0 && (
                      <div className="text-xs text-gray-600 pl-6">
                        Companions: {trip.companions.map(c => `${c.ageGroup}, ${c.gender}`).join('; ')}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3 pt-4">
        <div className="flex space-x-2">
          <Button variant="outline" onClick={loadData} className="flex-1">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => exportData('json')} className="flex-1">
            <Download className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => exportData('csv')} className="text-sm">
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => exportData('excel')} className="text-sm">
            Export Excel
          </Button>
        </div>
      </div>

      {/* Footer Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-3 text-center">
          <p className="text-xs text-blue-700">
            Data collected for NATPAC transportation planning research
          </p>
          <p className="text-xs text-blue-600 mt-1">
            All personal information is kept anonymous and secure
          </p>
        </CardContent>
      </Card>
    </div>
  )
}