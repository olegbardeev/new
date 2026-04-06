import axios from 'axios';
import Constants from 'expo-constants';
import { format } from 'date-fns';
import { FlightDeal, FlightSearchResult, HotelDeal, PackageDeal, PopularDestination } from '../types';

// Affiliate Configuration
export const AFFILIATE_CONFIG = {
  TRAVELPAYOUTS_TOKEN: '5765bf3c0751af498ff20ca735acb135',
  TRAVELPAYOUTS_MARKER: '338014',
  AGODA_CID: '1827032',
};

// Backend API URL - use the proxy URL for API calls
const getApiBaseUrl = (): string => {
  const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || '';
  if (backendUrl) {
    return backendUrl + '/api';
  }
  // Fallback for local development
  return '/api';
};

const API_BASE = getApiBaseUrl();

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// Destination images mapping (for client-side fallback)
const DESTINATION_IMAGES: Record<string, string> = {
  'DXB': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400',
  'BOM': 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=400',
  'DEL': 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400',
  'BKK': 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=400',
  'SIN': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400',
  'LHR': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400',
  'IST': 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=400',
  'CAI': 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=400',
  'KUL': 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=400',
  'MLE': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400',
  'CDG': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400',
  'NRT': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400',
  'default': 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400',
};

const getDestinationImage = (code: string): string => {
  return DESTINATION_IMAGES[code] || DESTINATION_IMAGES['default'];
};

// API Functions
export const travelpayoutsApi = {
  // Get popular flight deals from Doha (via backend)
  getPopularFlightDeals: async (): Promise<FlightDeal[]> => {
    try {
      console.log('[API] Fetching flight deals from backend...');
      const response = await apiClient.get('/flights/deals', {
        params: { origin: 'DOH', limit: 10 },
      });

      const data = response.data;
      if (data?.success && data?.deals && data.deals.length > 0) {
        console.log(`[API] Got ${data.deals.length} flight deals (source: ${data.source})`);
        return data.deals.map((deal: any) => ({
          origin: deal.origin,
          destination: deal.destination,
          airline: deal.airline,
          price: deal.price,
          discount: deal.discount,
          image: deal.image || getDestinationImage(deal.destination),
          link: deal.link,
        }));
      }

      console.log('[API] No deals from backend, using local fallback');
      return getStaticFlightDeals();
    } catch (error) {
      console.error('[API] Error fetching flight deals:', error);
      return getStaticFlightDeals();
    }
  },

  // Search flights (via backend)
  searchFlights: async (
    origin: string,
    destination: string,
    departDate: Date,
    returnDate?: Date
  ): Promise<FlightSearchResult[]> => {
    try {
      console.log(`[API] Searching flights ${origin} -> ${destination}...`);
      const params: any = {
        origin: origin.toUpperCase(),
        destination: destination.toUpperCase(),
        depart_date: format(departDate, 'yyyy-MM-dd'),
      };
      if (returnDate) {
        params.return_date = format(returnDate, 'yyyy-MM-dd');
      }

      const response = await apiClient.get('/flights/search', { params });
      const data = response.data;

      if (data?.success && data?.results && data.results.length > 0) {
        console.log(`[API] Found ${data.results.length} flight results (source: ${data.source})`);
        return data.results.map((r: any) => ({
          origin: r.origin,
          destination: r.destination,
          airline: r.airline,
          price: r.price,
          departureTime: r.departureTime || '--:--',
          arrivalTime: r.arrivalTime || '--:--',
          stops: r.stops || 0,
          duration: r.duration || '',
          link: r.link || data.bookingLink,
        }));
      }

      // No API results — generate redirect-based results
      console.log('[API] No search results, generating redirect results');
      return generateRedirectResults(
        origin.toUpperCase(),
        destination.toUpperCase(),
        data?.bookingLink || generateFlightDeepLink(origin, destination, departDate, returnDate),
      );
    } catch (error) {
      console.error('[API] Error searching flights:', error);
      return generateRedirectResults(
        origin.toUpperCase(),
        destination.toUpperCase(),
        generateFlightDeepLink(origin, destination, departDate, returnDate),
      );
    }
  },

  // Generate flight booking link
  generateFlightLink: (
    origin: string,
    destination: string,
    departDate: Date,
    returnDate?: Date
  ): string => {
    return generateFlightDeepLink(origin, destination, departDate, returnDate);
  },

  // Get hotel deals (via backend)
  getHotelDeals: async (): Promise<HotelDeal[]> => {
    try {
      console.log('[API] Fetching hotel deals from backend...');
      const response = await apiClient.get('/hotels/deals');
      const data = response.data;
      
      if (data?.success && data?.deals) {
        console.log(`[API] Got ${data.deals.length} hotel deals`);
        return data.deals;
      }
      
      return getStaticHotelDeals();
    } catch (error) {
      console.error('[API] Error fetching hotel deals:', error);
      return getStaticHotelDeals();
    }
  },

  // Get package deals (curated)
  getPackageDeals: async (): Promise<PackageDeal[]> => {
    return [
      {
        title: 'Bali Paradise Escape',
        destination: 'Bali',
        flightInfo: 'Round-trip flight via Qatar Airways',
        hotelInfo: '5 nights at The Ritz-Carlton, Bali',
        includes: ['Breakfast', 'Airport Transfer', 'Pool Villa'],
        price: 1299,
        badge: 'Best Seller',
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600',
        link: 'https://trip.tpm.li/Rj1jLSiq',
      },
      {
        title: 'Tokyo Explorer',
        destination: 'Tokyo',
        flightInfo: 'Round-trip via Japan Airlines',
        hotelInfo: '4 nights Park Hyatt Tokyo',
        includes: ['Breakfast', 'Metro Pass'],
        price: 1649,
        badge: 'Popular',
        image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600',
        link: 'https://trip.tpm.li/Rj1jLSiq',
      },
      {
        title: 'Maldives Luxury Retreat',
        destination: 'Maldives',
        flightInfo: 'Round-trip via Emirates',
        hotelInfo: '7 nights Water Villa',
        includes: ['All-Inclusive', 'Seaplane', 'Spa'],
        price: 2899,
        badge: 'Premium',
        image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600',
        link: 'https://trip.tpm.li/Rj1jLSiq',
      },
      {
        title: 'Dubai Grandeur',
        destination: 'Dubai',
        flightInfo: 'Round-trip via Emirates',
        hotelInfo: '4 nights at Atlantis The Palm',
        includes: ['Breakfast', 'Aquaventure Access', 'Desert Safari'],
        price: 1899,
        badge: 'Trending',
        image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600',
        link: 'https://trip.tpm.li/Rj1jLSiq',
      },
    ];
  },

  // Get popular destinations from Doha (via backend)
  getPopularDestinations: async (): Promise<PopularDestination[]> => {
    try {
      console.log('[API] Fetching popular destinations from backend...');
      const response = await apiClient.get('/flights/destinations', {
        params: { origin: 'DOH' },
      });
      
      const data = response.data;
      if (data?.success && data?.destinations && data.destinations.length > 0) {
        console.log(`[API] Got ${data.destinations.length} destinations (source: ${data.source})`);
        return data.destinations;
      }
      
      return getStaticDestinations();
    } catch (error) {
      console.error('[API] Error fetching destinations:', error);
      return getStaticDestinations();
    }
  },
};

// Helper functions
function generateFlightDeepLink(
  origin: string,
  destination: string,
  departDate?: Date,
  returnDate?: Date
): string {
  const depart = departDate ? format(departDate, 'ddMM') : format(new Date(), 'ddMM');
  const ret = returnDate ? format(returnDate, 'ddMM') : '';
  
  // Aviasales deeplink format
  const searchParams = `${origin}${depart}${destination}${ret}1`;
  return `https://www.aviasales.com/search/${searchParams}?marker=${AFFILIATE_CONFIG.TRAVELPAYOUTS_MARKER}`;
}

function getAirlineName(code: string): string {
  const airlines: Record<string, string> = {
    'QR': 'Qatar Airways',
    'EK': 'Emirates',
    'EY': 'Etihad Airways',
    'TK': 'Turkish Airlines',
    'SV': 'Saudia',
    'GF': 'Gulf Air',
    'AI': 'Air India',
    '6E': 'IndiGo',
    'WY': 'Oman Air',
    'MS': 'EgyptAir',
    'FZ': 'flydubai',
    'G9': 'Air Arabia',
  };
  return airlines[code] || code || 'Multiple Airlines';
}

function getStaticFlightDeals(): FlightDeal[] {
  return [
    {
      origin: 'DOH',
      destination: 'DXB',
      airline: 'Qatar Airways',
      price: 89,
      discount: 25,
      image: getDestinationImage('DXB'),
      link: generateFlightDeepLink('DOH', 'DXB'),
    },
    {
      origin: 'DOH',
      destination: 'BKK',
      airline: 'Qatar Airways',
      price: 489,
      discount: 30,
      image: getDestinationImage('BKK'),
      link: generateFlightDeepLink('DOH', 'BKK'),
    },
    {
      origin: 'DOH',
      destination: 'LHR',
      airline: 'Qatar Airways',
      price: 599,
      discount: 22,
      image: getDestinationImage('LHR'),
      link: generateFlightDeepLink('DOH', 'LHR'),
    },
    {
      origin: 'DOH',
      destination: 'SIN',
      airline: 'Qatar Airways',
      price: 449,
      discount: 28,
      image: getDestinationImage('SIN'),
      link: generateFlightDeepLink('DOH', 'SIN'),
    },
    {
      origin: 'DOH',
      destination: 'MLE',
      airline: 'Qatar Airways',
      price: 399,
      discount: 35,
      image: getDestinationImage('MLE'),
      link: generateFlightDeepLink('DOH', 'MLE'),
    },
  ];
}

function getStaticHotelDeals(): HotelDeal[] {
  return [
    {
      name: 'Mandarin Oriental Bangkok',
      location: 'Bangkok, Thailand',
      stars: 5,
      price: 349,
      originalPrice: 520,
      discount: 33,
      image: 'https://images.unsplash.com/photo-1602693680104-b8ae3138c22b?w=600',
      partner: 'Agoda',
      link: `https://www.agoda.com/mandarin-oriental-bangkok/hotel/bangkok-th.html?cid=${AFFILIATE_CONFIG.AGODA_CID}`,
    },
    {
      name: 'The Ritz-Carlton, Bali',
      location: 'Bali, Indonesia',
      stars: 5,
      price: 459,
      originalPrice: 680,
      discount: 32,
      image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600',
      partner: 'Agoda',
      link: `https://www.agoda.com/ritz-carlton-bali/hotel/bali-id.html?cid=${AFFILIATE_CONFIG.AGODA_CID}`,
    },
    {
      name: 'Marina Bay Sands',
      location: 'Singapore',
      stars: 5,
      price: 419,
      originalPrice: 590,
      discount: 29,
      image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600',
      partner: 'Agoda',
      link: `https://www.agoda.com/marina-bay-sands/hotel/singapore-sg.html?cid=${AFFILIATE_CONFIG.AGODA_CID}`,
    },
    {
      name: 'Burj Al Arab Jumeirah',
      location: 'Dubai, UAE',
      stars: 5,
      price: 899,
      originalPrice: 1200,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600',
      partner: 'Agoda',
      link: `https://www.agoda.com/burj-al-arab-jumeirah/hotel/dubai-ae.html?cid=${AFFILIATE_CONFIG.AGODA_CID}`,
    },
  ];
}

function getStaticDestinations(): PopularDestination[] {
  return [
    { city: 'Dubai', country: 'UAE', code: 'DXB', image: getDestinationImage('DXB'), price: 89, link: generateFlightDeepLink('DOH', 'DXB') },
    { city: 'Mumbai', country: 'India', code: 'BOM', image: getDestinationImage('BOM'), price: 199, link: generateFlightDeepLink('DOH', 'BOM') },
    { city: 'Bangkok', country: 'Thailand', code: 'BKK', image: getDestinationImage('BKK'), price: 489, link: generateFlightDeepLink('DOH', 'BKK') },
    { city: 'London', country: 'UK', code: 'LHR', image: getDestinationImage('LHR'), price: 599, link: generateFlightDeepLink('DOH', 'LHR') },
    { city: 'Singapore', country: 'Singapore', code: 'SIN', image: getDestinationImage('SIN'), price: 449, link: generateFlightDeepLink('DOH', 'SIN') },
    { city: 'Istanbul', country: 'Turkey', code: 'IST', image: getDestinationImage('IST'), price: 349, link: generateFlightDeepLink('DOH', 'IST') },
    { city: 'Cairo', country: 'Egypt', code: 'CAI', image: getDestinationImage('CAI'), price: 279, link: generateFlightDeepLink('DOH', 'CAI') },
    { city: 'Male', country: 'Maldives', code: 'MLE', image: getDestinationImage('MLE'), price: 399, link: generateFlightDeepLink('DOH', 'MLE') },
    { city: 'Delhi', country: 'India', code: 'DEL', image: getDestinationImage('DEL'), price: 219, link: generateFlightDeepLink('DOH', 'DEL') },
    { city: 'Kuala Lumpur', country: 'Malaysia', code: 'KUL', image: getDestinationImage('KUL'), price: 429, link: generateFlightDeepLink('DOH', 'KUL') },
    { city: 'Paris', country: 'France', code: 'CDG', image: getDestinationImage('CDG'), price: 549, link: generateFlightDeepLink('DOH', 'CDG') },
    { city: 'Tokyo', country: 'Japan', code: 'NRT', image: getDestinationImage('NRT'), price: 699, link: generateFlightDeepLink('DOH', 'NRT') },
  ];
}

function generateRedirectResults(
  origin: string,
  destination: string,
  bookingLink: string
): FlightSearchResult[] {
  // Create a single "redirect" result that sends users to Aviasales search
  const airlines = ['Qatar Airways', 'Emirates', 'Etihad Airways', 'Turkish Airlines', 'flydubai'];
  const results: FlightSearchResult[] = [];
  
  for (let i = 0; i < 3; i++) {
    results.push({
      origin,
      destination,
      airline: airlines[i % airlines.length],
      price: 0, // Price shown on partner site
      departureTime: '--:--',
      arrivalTime: '--:--',
      stops: i,
      duration: '',
      link: bookingLink,
    });
  }
  
  return results;
}
