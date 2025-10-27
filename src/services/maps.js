export const findNearbyDoctors = async (latitude, longitude, searchTerm = 'doctor') => {
  try {
    const functionUrl = import.meta.env.PROD
      ? '/.netlify/functions/tomtom-search'
      : import.meta.env.VITE_TOMTOM_FUNCTION_URL || '/.netlify/functions/tomtom-search';

    if (!functionUrl) {
      throw new Error('TomTom function URL not configured');
    }

    const response = await fetch(`${functionUrl}?lat=${latitude}&lon=${longitude}&query=${encodeURIComponent(searchTerm)}`);

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.error || 'Failed to fetch nearby providers');
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.slice(0, 6).map(place => ({
      name: place.name,
      address: place.address,
      phone: place.phone,
      distance: place.distance,
      rating: place.rating || 'N/A',
      url: place.url,
      categories: place.categories,
      isOpen: place.isOpen ?? false
    }));
  } catch (error) {
    console.error('Error finding nearby doctors:', error);
    throw new Error(error.message || 'Unable to find nearby doctors. Please try again later.');
  }
};

export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
};
