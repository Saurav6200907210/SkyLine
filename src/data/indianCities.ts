// Comprehensive list of Indian cities for flight booking
// This is the single source of truth for cities across the application

export const INDIAN_CITIES = [
  // Metro Cities
  'Delhi',
  'Mumbai',
  'Bangalore',
  'Chennai',
  'Kolkata',
  'Hyderabad',
  // Tier-2 Cities
  'Ahmedabad',
  'Pune',
  'Jaipur',
  'Lucknow',
  'Chandigarh',
  'Kochi',
  'Goa',
  'Indore',
  'Nagpur',
  'Bhopal',
  'Patna',
  'Coimbatore',
  'Thiruvananthapuram',
  'Visakhapatnam',
  // Tier-3 Cities
  'Varanasi',
  'Amritsar',
  'Udaipur',
  'Srinagar',
  'Guwahati',
  'Bhubaneswar',
  'Ranchi',
  'Raipur',
  'Mangalore',
  'Madurai',
  'Tiruchirappalli',
  'Dehradun',
  'Agra',
  'Jodhpur',
  'Vadodara',
  'Surat',
  'Rajkot',
  'Aurangabad',
  'Mysore',
  'Hubli',
  'Imphal',
  'Dibrugarh',
  'Bagdogra',
  'Port Blair',
  'Leh',
] as const;

export type IndianCity = typeof INDIAN_CITIES[number];

// Airlines operating in India
export const INDIAN_AIRLINES = [
  'IndiGo',
  'Air India',
  'Vistara',
  'Akasa Air',
  'SpiceJet',
  'AirAsia India',
  'Alliance Air',
  'Star Air',
  'FlyBig',
  'Air India Express',
] as const;

export type IndianAirline = typeof INDIAN_AIRLINES[number];
