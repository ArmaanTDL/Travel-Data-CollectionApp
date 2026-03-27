import React, { useState } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Switch } from './ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'
import { MapPin, Clock, Users, Car, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface Companion {
  ageGroup: string
  gender: string
}

interface TripData {
  origin: string
  destination: string
  mode: string
  startTime: string
  companions: Companion[]
  userConsent: boolean
}

interface TripFormProps {
  onComplete: () => void
  accessToken?: string
  prefilledOrigin?: { name: string; address: string; coordinates?: { lat: number; lng: number } }
  prefilledDestination?: { name: string; address: string; coordinates?: { lat: number; lng: number } }
}

export function TripForm({ onComplete, accessToken, prefilledOrigin, prefilledDestination }: TripFormProps) {
  const [step, setStep] = useState(1)
  const [tripData, setTripData] = useState<TripData>({
    origin: prefilledOrigin?.name || '',
    destination: prefilledDestination?.name || '',
    mode: '',
    startTime: '',
    companions: [],
    userConsent: false
  })
  const [hasCompanions, setHasCompanions] = useState(false)
  const [companionCount, setCompanionCount] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const transportModes = [
    'Walking', 'Bicycle', 'Motorcycle/Scooter', 'Car (Personal)', 
    'Car (Shared)', 'Auto-rickshaw', 'Bus (Public)', 'Bus (Private)',
    'Train/Metro', 'Taxi/Cab', 'Other'
  ]

  const ageGroups = ['0-12', '13-18', '19-35', '36-60', '60+']
  const genders = ['Male', 'Female', 'Other']

  const updateTripData = (field: keyof TripData, value: any) => {
    setTripData(prev => ({ ...prev, [field]: value }))
  }

  const updateCompanion = (index: number, field: keyof Companion, value: string) => {
    const updatedCompanions = [...tripData.companions]
    updatedCompanions[index] = { ...updatedCompanions[index], [field]: value }
    updateTripData('companions', updatedCompanions)
  }

  const handleCompanionCountChange = (count: number) => {
    setCompanionCount(count)
    const companions = Array.from({ length: count }, (_, i) => 
      tripData.companions[i] || { ageGroup: '', gender: '' }
    )
    updateTripData('companions', companions)
  }

  const canProceedStep1 = tripData.origin && tripData.destination && tripData.mode && tripData.startTime && tripData.userConsent
  const canProceedStep2 = !hasCompanions || tripData.companions.every(c => c.ageGroup && c.gender)

  const submitTrip = async () => {
    setIsSubmitting(true)
    try {
      const deviceInfo = {
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      }

      const authHeader = accessToken ? `Bearer ${accessToken}` : `Bearer ${publicAnonKey}`
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-ad49148c/trips`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader
        },
        body: JSON.stringify({
          ...tripData,
          companions: hasCompanions ? tripData.companions : [],
          deviceInfo
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setSubmitSuccess(true)
        setTimeout(() => {
          onComplete()
        }, 2000)
      } else {
        throw new Error(result.error || 'Failed to submit trip')
      }
    } catch (error) {
      console.error('Error submitting trip:', error)
      alert('Failed to submit trip. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitSuccess) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-4">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
          <h3 className="text-xl font-semibold text-green-600">Trip Submitted Successfully!</h3>
          <p className="text-gray-600">Thank you for contributing to transportation planning research.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Progress Indicator */}
      <div className="flex items-center justify-between mb-6">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= num ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              {num}
            </div>
            {num < 3 && (
              <div className={`w-12 h-1 mx-2 ${
                step > num ? 'bg-blue-600' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Basic Trip Info */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="w-5 h-5" />
              <span>Trip Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="origin">Origin</Label>
              <Input
                id="origin"
                placeholder="Where are you starting from?"
                value={tripData.origin}
                onChange={(e) => updateTripData('origin', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="destination">Destination</Label>
              <Input
                id="destination"
                placeholder="Where are you going?"
                value={tripData.destination}
                onChange={(e) => updateTripData('destination', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Mode of Transport</Label>
              <Select value={tripData.mode} onValueChange={(value) => updateTripData('mode', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select transportation mode" />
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

            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={tripData.startTime}
                onChange={(e) => updateTripData('startTime', e.target.value)}
              />
            </div>

            <Separator className="my-4" />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="consent" className="text-sm font-medium">
                  I consent to share this trip data for transportation planning research
                </Label>
                <Switch
                  id="consent"
                  checked={tripData.userConsent}
                  onCheckedChange={(checked) => updateTripData('userConsent', checked)}
                />
              </div>
              <p className="text-xs text-gray-500">
                Your data will be used anonymously for transportation planning by NATPAC scientists.
              </p>
            </div>

            <Button 
              className="w-full" 
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
            >
              Next: Companions <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Companions */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Travel Companions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Are you traveling with others?</Label>
                <Switch
                  checked={hasCompanions}
                  onCheckedChange={setHasCompanions}
                />
              </div>
            </div>

            {hasCompanions && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Number of companions</Label>
                  <Select value={companionCount.toString()} onValueChange={(value) => handleCompanionCountChange(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} {num === 1 ? 'person' : 'people'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  {tripData.companions.map((companion, index) => (
                    <div key={index} className="p-3 border rounded-lg space-y-3">
                      <h4 className="font-medium">Companion {index + 1}</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-sm">Age Group</Label>
                          <Select 
                            value={companion.ageGroup} 
                            onValueChange={(value) => updateCompanion(index, 'ageGroup', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Age" />
                            </SelectTrigger>
                            <SelectContent>
                              {ageGroups.map((age) => (
                                <SelectItem key={age} value={age}>{age}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Gender</Label>
                          <Select 
                            value={companion.gender} 
                            onValueChange={(value) => updateCompanion(index, 'gender', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Gender" />
                            </SelectTrigger>
                            <SelectContent>
                              {genders.map((gender) => (
                                <SelectItem key={gender} value={gender}>{gender}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button 
                className="flex-1" 
                onClick={() => setStep(3)}
                disabled={!canProceedStep2}
              >
                Review <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>Review & Submit</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Origin:</span>
                <span className="font-medium">{tripData.origin}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Destination:</span>
                <span className="font-medium">{tripData.destination}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Mode:</span>
                <Badge variant="secondary">{tripData.mode}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Start Time:</span>
                <span className="font-medium">
                  {new Date(tripData.startTime).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Companions:</span>
                <span className="font-medium">
                  {hasCompanions ? `${tripData.companions.length} people` : 'Traveling alone'}
                </span>
              </div>
              
              {hasCompanions && tripData.companions.length > 0 && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium mb-2">Companion Details:</h4>
                  <div className="space-y-1">
                    {tripData.companions.map((companion, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>Companion {index + 1}:</span>
                        <span>{companion.ageGroup}, {companion.gender}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-gray-600">Consent provided for data sharing</span>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button 
                className="flex-1" 
                onClick={submitTrip}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Trip'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}