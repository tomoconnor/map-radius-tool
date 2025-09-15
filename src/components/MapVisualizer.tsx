import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Marker, useMap } from 'react-leaflet';
import { LatLng, Icon, DivIcon } from 'leaflet';
import { MapPin, Navigation, Settings } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Custom marker icons
const currentLocationIcon = new DivIcon({
  html: `<div class="bg-blue-500 rounded-full w-4 h-4 border-2 border-white shadow-lg animate-pulse"></div>`,
  className: 'custom-div-icon',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

interface LocationState {
  lat: number;
  lng: number;
  accuracy?: number;
}

interface MapControllerProps {
  position: LocationState | null;
  distance: number;
  unit: string;
}

// Component to handle map centering
const MapController: React.FC<MapControllerProps> = ({ position }) => {
  const map = useMap();
  
  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], 15);
    }
  }, [position, map]);
  
  return null;
};

const MapVisualizer: React.FC = () => {
  const [position, setPosition] = useState<LocationState | null>(null);
  const [distance, setDistance] = useState<number>(1000);
  const [unit, setUnit] = useState<'meters' | 'kilometers'>('meters');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [showControls, setShowControls] = useState<boolean>(true);

  useEffect(() => {
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy
          });
          setLoading(false);
        },
        (error) => {
          setError(`Location error: ${error.message}`);
          setLoading(false);
          // Fallback to a default location (London)
          setPosition({ lat: 51.505, lng: -0.09 });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    } else {
      setError('Geolocation is not supported by this browser');
      setLoading(false);
      // Fallback to a default location
      setPosition({ lat: 51.505, lng: -0.09 });
    }
  }, []);

  const handleDistanceChange = (value: number) => {
    setDistance(Math.max(1, value));
  };

  const getDistanceInMeters = () => {
    return unit === 'kilometers' ? distance * 1000 : distance;
  };

  const formatDistance = () => {
    return `${distance} ${unit}`;
  };

  const getCurrentLocation = () => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        });
        setLoading(false);
      },
      (error) => {
        setError(`Location error: ${error.message}`);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Getting your location...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* Map Container */}
      <div className="h-screen w-full">
        {position && (
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={15}
            className="h-full w-full z-0"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Current location marker */}
            <Marker
              position={[position.lat, position.lng]}
              icon={currentLocationIcon}
            />
            
            {/* Accuracy circle if available */}
            {position.accuracy && (
              <Circle
                center={[position.lat, position.lng]}
                radius={position.accuracy}
                pathOptions={{
                  fillColor: 'lightblue',
                  fillOpacity: 0.1,
                  color: 'blue',
                  weight: 1,
                  dashArray: '5, 5'
                }}
              />
            )}
            
            {/* Distance radius circle */}
            <Circle
              center={[position.lat, position.lng]}
              radius={getDistanceInMeters()}
              pathOptions={{
                fillColor: '#3B82F6',
                fillOpacity: 0.1,
                color: '#3B82F6',
                weight: 2,
                opacity: 0.8
              }}
            />
            
            <MapController position={position} distance={distance} unit={unit} />
          </MapContainer>
        )}
      </div>

      {/* Control Panel */}
      <div className={`absolute top-4 left-4 right-4 z-10 transition-transform duration-300 ${showControls ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="bg-white rounded-xl shadow-lg p-4 max-w-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" />
              Radius Visualizer
            </h2>
            <button
              onClick={() => setShowControls(!showControls)}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Settings className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          
          {error && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">{error}</p>
            </div>
          )}
          
          <div className="space-y-4">
            {/* Distance Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Distance: {formatDistance()}
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max={unit === 'kilometers' ? '100' : '100000'}
                  value={distance}
                  onChange={(e) => handleDistanceChange(Number(e.target.value))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
                <select
                  value={unit}
                  onChange={(e) => {
                    const newUnit = e.target.value as 'meters' | 'kilometers';
                    setUnit(newUnit);
                    // Convert distance when switching units
                    if (newUnit === 'kilometers' && unit === 'meters') {
                      setDistance(Math.max(0.1, distance / 1000));
                    } else if (newUnit === 'meters' && unit === 'kilometers') {
                      setDistance(distance * 1000);
                    }
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="meters">meters</option>
                  <option value="kilometers">km</option>
                </select>
              </div>
            </div>
            
            {/* Quick distance buttons */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quick Select:
              </label>
              <div className="flex flex-wrap gap-2">
                {unit === 'meters' 
                  ? [100, 500, 1000, 2000, 5000].map(val => (
                      <button
                        key={val}
                        onClick={() => setDistance(val)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          distance === val 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {val}m
                      </button>
                    ))
                  : [0.5, 1, 2, 5, 10].map(val => (
                      <button
                        key={val}
                        onClick={() => setDistance(val)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          distance === val 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {val}km
                      </button>
                    ))
                }
              </div>
            </div>
            
            {/* Update location button */}
            <button
              onClick={getCurrentLocation}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Navigation className="w-4 h-4" />
              {loading ? 'Updating...' : 'Update Location'}
            </button>
          </div>
        </div>
      </div>

      {/* Toggle Controls Button (when hidden) */}
      {!showControls && (
        <button
          onClick={() => setShowControls(true)}
          className="absolute top-4 left-4 z-10 p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
        >
          <Settings className="w-5 h-5 text-gray-700" />
        </button>
      )}

      {/* Map controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button
          onClick={() => {
            // Zoom in functionality would go here
          }}
          className="p-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow"
        >
          <span className="text-lg font-bold text-gray-700">+</span>
        </button>
        <button
          onClick={() => {
            // Zoom out functionality would go here
          }}
          className="p-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow"
        >
          <span className="text-lg font-bold text-gray-700">−</span>
        </button>
      </div>
    </div>
  );
};

export default MapVisualizer;