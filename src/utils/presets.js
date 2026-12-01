/**
 * Standard benchmark datasets and real-world city coordinate presets.
 * Note: Points are stored as [longitude, latitude] matching Deck.gl & MapPlot format.
 */

export const PRESET_DATASETS = [
  {
    name: "Indian Tech Capitals (10 Cities)",
    description: "Major IT & metropolitan centers across India",
    viewport: { latitude: 20.5937, longitude: 78.9629, zoom: 4.2 },
    points: [
      [77.5946, 12.9716], // Bengaluru
      [78.4867, 17.3850], // Hyderabad
      [72.8777, 19.0760], // Mumbai
      [77.1025, 28.7041], // Delhi
      [80.2707, 13.0827], // Chennai
      [73.8567, 18.5204], // Pune
      [88.3639, 22.5726], // Kolkata
      [72.5714, 23.0225], // Ahmedabad
      [75.7873, 26.9124], // Jaipur
      [76.2673, 9.9312]   // Kochi
    ]
  },
  {
    name: "European Capitals (10 Cities)",
    description: "Classic European metropolitan capitals",
    viewport: { latitude: 50.8503, longitude: 4.3517, zoom: 4.0 },
    points: [
      [-0.1278, 51.5074], // London
      [2.3522, 48.8566],  // Paris
      [13.4050, 52.5200], // Berlin
      [12.4964, 41.9028], // Rome
      [-3.7038, 40.4168], // Madrid
      [16.3738, 48.2082], // Vienna
      [4.9041, 52.3676],  // Amsterdam
      [4.3517, 50.8503],  // Brussels
      [14.4378, 50.0755], // Prague
      [21.0122, 52.2297]  // Warsaw
    ]
  },
  {
    name: "US Major Metros (10 Cities)",
    description: "Major economic hubs across the United States",
    viewport: { latitude: 37.0902, longitude: -95.7129, zoom: 3.5 },
    points: [
      [-74.0060, 40.7128], // New York
      [-118.2437, 34.0522], // Los Angeles
      [-87.6298, 41.8781],  // Chicago
      [-95.3698, 29.7604],  // Houston
      [-112.0740, 33.4484], // Phoenix
      [-75.1652, 39.9526],  // Philadelphia
      [-98.4936, 29.4241],  // San Antonio
      [-117.1611, 32.7157], // San Diego
      [-96.7970, 32.7767],  // Dallas
      [-122.4194, 37.7749]  // San Francisco
    ]
  },
  {
    name: "DAA Viva Demo (6 Cities - Exact DP vs B&B)",
    description: "Ideal small instance for instant Held-Karp vs Branch & Bound step-by-step tracing",
    viewport: { latitude: 15.0, longitude: 77.0, zoom: 5.0 },
    points: [
      [77.5946, 12.9716], // Bengaluru
      [78.4867, 17.3850], // Hyderabad
      [80.2707, 13.0827], // Chennai
      [76.2673, 9.9312],  // Kochi
      [74.8560, 12.9141], // Mangalore
      [76.6552, 12.2958]  // Mysuru
    ]
  }
];
