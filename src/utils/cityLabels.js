/**
 * City name resolver and label generator for TSP map visualization.
 * Matches coordinates against known world/preset cities or assigns clean sequential labels.
 */

const KNOWN_CITIES = [
  // Indian Cities
  { name: "Bengaluru", lng: 77.5946, lat: 12.9716 },
  { name: "Hyderabad", lng: 78.4867, lat: 17.3850 },
  { name: "Mumbai", lng: 72.8777, lat: 19.0760 },
  { name: "Delhi", lng: 77.1025, lat: 28.7041 },
  { name: "Chennai", lng: 80.2707, lat: 13.0827 },
  { name: "Pune", lng: 73.8567, lat: 18.5204 },
  { name: "Kolkata", lng: 88.3639, lat: 22.5726 },
  { name: "Ahmedabad", lng: 72.5714, lat: 23.0225 },
  { name: "Jaipur", lng: 75.7873, lat: 26.9124 },
  { name: "Kochi", lng: 76.2673, lat: 9.9312 },
  { name: "Mangalore", lng: 74.8560, lat: 12.9141 },
  { name: "Mysuru", lng: 76.6552, lat: 12.2958 },

  // European Capitals
  { name: "London", lng: -0.1278, lat: 51.5074 },
  { name: "Paris", lng: 2.3522, lat: 48.8566 },
  { name: "Berlin", lng: 13.4050, lat: 52.5200 },
  { name: "Rome", lng: 12.4964, lat: 41.9028 },
  { name: "Madrid", lng: -3.7038, lat: 40.4168 },
  { name: "Vienna", lng: 16.3738, lat: 48.2082 },
  { name: "Amsterdam", lng: 4.9041, lat: 52.3676 },
  { name: "Brussels", lng: 4.3517, lat: 50.8503 },
  { name: "Prague", lng: 14.4378, lat: 50.0755 },
  { name: "Warsaw", lng: 21.0122, lat: 52.2297 },

  // US Cities (Preset & default usTop12 dataset)
  { name: "New York", lng: -74.0060, lat: 40.7128 },
  { name: "New York", lng: -73.858, lat: 40.565 },
  { name: "Washington DC", lng: -77.550, lat: 38.772 },
  { name: "Buffalo", lng: -78.912, lat: 42.667 },
  { name: "Boston", lng: -70.958, lat: 42.667 },
  { name: "Miami", lng: -80.274, lat: 26.177 },
  { name: "Atlanta", lng: -84.405, lat: 34.109 },
  { name: "Tampa", lng: -82.560, lat: 28.248 },
  { name: "Tallahassee", lng: -84.669, lat: 30.089 },
  { name: "New Orleans", lng: -89.898, lat: 29.747 },
  { name: "Dallas", lng: -96.7970, lat: 32.7767 },
  { name: "Dallas", lng: -96.622, lat: 32.641 },
  { name: "Houston", lng: -95.3698, lat: 29.7604 },
  { name: "Houston", lng: -95.304, lat: 29.288 },
  { name: "Austin", lng: -97.765, lat: 30.089 },
  { name: "Amarillo", lng: -101.895, lat: 34.977 },
  { name: "Phoenix", lng: -112.0740, lat: 33.4484 },
  { name: "Phoenix", lng: -112.223, lat: 33.231 },
  { name: "Flagstaff", lng: -111.388, lat: 35.013 },
  { name: "Las Vegas", lng: -115.562, lat: 36.086 },
  { name: "Los Angeles", lng: -118.2437, lat: 34.0522 },
  { name: "Los Angeles", lng: -118.639, lat: 33.999 },
  { name: "San Diego", lng: -117.1611, lat: 32.7157 },
  { name: "San Diego", lng: -117.232, lat: 32.973 },
  { name: "San Francisco", lng: -122.4194, lat: 37.7749 },
  { name: "San Francisco", lng: -123.121, lat: 38.222 },
  { name: "Eureka", lng: -124.264, lat: 41.130 },
  { name: "Reno", lng: -120.133, lat: 39.725 },
  { name: "Salt Lake City", lng: -111.827, lat: 41.130 },
  { name: "Denver", lng: -105.235, lat: 39.961 },
  { name: "Chicago", lng: -87.6298, lat: 41.8781 },
  { name: "Chicago", lng: -87.437, lat: 41.690 },
  { name: "Minneapolis", lng: -93.106, lat: 45.291 },
  { name: "St. Louis", lng: -90.206, lat: 38.772 },
  { name: "Spokane", lng: -117.276, lat: 47.503 },
  { name: "Portland", lng: -122.726, lat: 45.876 },
  { name: "Seattle", lng: -122.813, lat: 48.152 },
  { name: "Philadelphia", lng: -75.1652, lat: 39.9526 },
  { name: "San Antonio", lng: -98.4936, lat: 29.4241 }
];

/**
 * Returns city name if coordinate is within ~0.8 degrees (~80km) of a known city,
 * otherwise returns sequential label `C${index + 1}`.
 */
export const getCityName = (lng, lat, index) => {
  let closestName = null;
  let minDistanceSq = 0.8 * 0.8; // threshold

  for (const city of KNOWN_CITIES) {
    const dLng = lng - city.lng;
    const dLat = lat - city.lat;
    const distSq = dLng * dLng + dLat * dLat;
    if (distSq < minDistanceSq) {
      minDistanceSq = distSq;
      closestName = city.name;
    }
  }

  return closestName || `C${index + 1}`;
};

/**
 * Transforms an array of [lng, lat] points into Deck.gl TextLayer data objects.
 */
export const getCityLabelsData = (points = []) => {
  if (!points) return [];
  return points.map((p, idx) => ({
    position: [p[0], p[1]],
    text: getCityName(p[0], p[1], idx),
    index: idx
  }));
};
