import { useState } from 'react'; 
import LocationOnIcon from '@mui/icons-material/LocationOn';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
}

const LocationPicker = ({ onLocationSelect }: LocationPickerProps) => {
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(false);

  const getCurrentLocation = () => {
    setIsUsingCurrentLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLatitude(lat.toFixed(6));
          setLongitude(lng.toFixed(6));
          onLocationSelect(lat, lng); 
          setIsUsingCurrentLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsUsingCurrentLocation(false);
          alert('Unable to get your location. Please enter coordinates manually.');
        }
      );
    } else {
      setIsUsingCurrentLocation(false);
      alert('Geolocation is not supported by your browser');
    }
  };

  const handleLatitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLatitude(value);
    
    if (value && longitude) {
      const lat = parseFloat(value);
      const lng = parseFloat(longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        onLocationSelect(lat, lng);
      }
    }
  };

  const handleLongitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLongitude(value);
    
    if (latitude && value) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(value);
      if (!isNaN(lat) && !isNaN(lng)) {
        onLocationSelect(lat, lng);
      }
    }
  };

  return (
    <div>
      <label className="block text-slate-700 text-sm font-medium mb-2">
        Pharmacy Location
      </label>

      <div className="space-y-3">
        <button
          type="button"
          onClick={getCurrentLocation}
          disabled={isUsingCurrentLocation}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-blue-400 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LocationOnIcon sx={{ fontSize: 20 }} />
          {isUsingCurrentLocation ? 'Getting Location...' : 'Use Current Location'}
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-slate-500">or enter manually</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-600 text-xs mb-1">Latitude</label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={handleLatitudeChange}
              placeholder="0.000000"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
            />
          </div>
          <div>
            <label className="block text-slate-600 text-xs mb-1">Longitude</label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={handleLongitudeChange}
              placeholder="0.000000"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
            />
          </div>
        </div>

        {latitude && longitude && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
            <div className="flex items-start gap-2">
              <LocationOnIcon sx={{ fontSize: 16, marginTop: '2px', flexShrink: 0 }} />
              <div>
                <p className="font-medium">Location Set</p>
                <p className="text-xs mt-1">
                  Lat: {latitude}, Lng: {longitude}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationPicker;
