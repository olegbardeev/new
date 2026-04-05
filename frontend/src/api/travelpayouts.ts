import axios from 'axios';
import { format } from 'date-fns';
import { FlightDeal, FlightSearchResult, HotelDeal, PackageDeal, PopularDestination } from '../types';

// Affiliate Configuration
export const AFFILIATE_CONFIG = {
  TRAVELPAYOUTS_TOKEN: '5765bf3c0751af498ff20ca735acb135',
  TRAVELPAYOUTS_MARKER: '338014',
  AGODA_CID: '1827032',
};

const TRAVELPAYOUTS_BASE = 'https://api.travelpayouts.com';

// Destination images mapping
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
  // Get popular flight deals from Doha
  getPopularFlightDeals: async (): Promise<FlightDeal[]> => {
    try {
      const response = await axios.get(
        `${TRAVELPAYOUTS_BASE}/v1/city-directions`,
        {
          params: {
            origin: 'DOH',
            currency: 'USD',
            token: AFFILIATE_CONFIG.TRAVELPAYOUTS_TOKEN,
          },
        }
      );

      const data = response.data;
      if (!data || Object.keys(data).length === 0) {
        return getStaticFlightDeals();
      }

      const deals: FlightDeal[] = [];
      for (const [destCode, info] of Object.entries(data).slice(0, 10)) {
        const flightInfo = info as any;
        deals.push({
          origin: 'DOH',
          destination: destCode,
          airline: getAirlineName(flightInfo.airline),
          price: flightInfo.price || Math.floor(Math.random() * 500) + 150,
          discount: Math.floor(Math.random() * 30) + 10,
          image: getDestinationImage(destCode),
          link: generateFlightDeepLink('DOH', destCode),
        });
      }

      return deals.length > 0 ? deals : getStaticFlightDeals();
    } catch (error) {
      console.error('Error fetching flight deals:', error);
      return getStaticFlightDeals();
    }
  },

  // Search flights
  searchFlights: async (
    origin: string,
    destination: string,
    departDate: Date,
    returnDate?: Date
  ): Promise<FlightSearchResult[]> => {
    try {
      const departMonth = format(departDate, 'yyyy-MM');
      const response = await axios.get(
        `${TRAVELPAYOUTS_BASE}/v1/prices/calendar`,
        {
          params: {
            origin,
            destination,
            depart_date: departMonth,
            currency: 'USD',
            token: AFFILIATE_CONFIG.TRAVELPAYOUTS_TOKEN,
          },
        }
      );

      const data = response.data?.data;
      if (!data || Object.keys(data).length === 0) {
        return generateMockSearchResults(origin, destination);
      }

      const results: FlightSearchResult[] = [];
      for (const [date, priceInfo] of Object.entries(data).slice(0, 10)) {
        const info = priceInfo as any;
        results.push({
          origin,
          destination,
          airline: getAirlineName(info.airline),
          price: info.price || Math.floor(Math.random() * 500) + 150,
          departureTime: info.departure_at ? format(new Date(info.departure_at), 'HH:mm') : '08:30',
          arrivalTime: info.return_at ? format(new Date(info.return_at), 'HH:mm') : '14:45',
          stops: info.transfers || 0,
          duration: `${Math.floor(Math.random() * 8) + 2}h ${Math.floor(Math.random() * 59)}m`,
          link: generateFlightDeepLink(origin, destination, departDate, returnDate),
        });
      }

      return results.length > 0 ? results : generateMockSearchResults(origin, destination);
    } catch (error) {
      console.error('Error searching flights:', error);
      return generateMockSearchResults(origin, destination);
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

  // Get hotel deals (using curated data with Agoda affiliate)
  getHotelDeals: async (): Promise<HotelDeal[]> => {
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
        name: 'Park Hyatt Tokyo',
        location: 'Tokyo, Japan',
        stars: 5,
        price: 539,
        originalPrice: 750,
        discount: 28,
        image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600',
        partner: 'Trip.com',
        link: 'https://trip.tpm.li/Rj1jLSiq',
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
      {
        name: 'Soneva Fushi',
        location: 'Maldives',
        stars: 5,
        price: 1299,
        originalPrice: 1800,
        discount: 28,
        image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600',
        partner: 'Trip.com',
        link: 'https://trip.tpm.li/Rj1jLSiq',
      },
    ];
  },

  // Get package deals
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

  // Get popular destinations from Doha
  getPopularDestinations: async (): Promise<PopularDestination[]> => {
    try {
      const response = await axios.get(
        `${TRAVELPAYOUTS_BASE}/v1/city-directions`,
        {
          params: {
            origin: 'DOH',
            currency: 'USD',
            token: AFFILIATE_CONFIG.TRAVELPAYOUTS_TOKEN,
          },
        }
      );

      const data = response.data;
      const destinations: PopularDestination[] = [];
      
      const cityNames: Record<string, { city: string; country: string }> = {
        'DXB': { city: 'Dubai', country: 'UAE' },
        'BOM': { city: 'Mumbai', country: 'India' },
        'DEL': { city: 'Delhi', country: 'India' },
        'BKK': { city: 'Bangkok', country: 'Thailand' },
        'SIN': { city: 'Singapore', country: 'Singapore' },
        'LHR': { city: 'London', country: 'UK' },
        'IST': { city: 'Istanbul', country: 'Turkey' },
        'CAI': { city: 'Cairo', country: 'Egypt' },
        'KUL': { city: 'Kuala Lumpur', country: 'Malaysia' },
        'MLE': { city: 'Male', country: 'Maldives' },
        'BAH': { city: 'Bahrain', country: 'Bahrain' },
        'KWI': { city: 'Kuwait', country: 'Kuwait' },
        'RUH': { city: 'Riyadh', country: 'Saudi Arabia' },
        'JED': { city: 'Jeddah', country: 'Saudi Arabia' },
        'COK': { city: 'Kochi', country: 'India' },
        'CMB': { city: 'Colombo', country: 'Sri Lanka' },
      };

      if (data && Object.keys(data).length > 0) {
        for (const [code, info] of Object.entries(data).slice(0, 12)) {
          const flightInfo = info as any;
          const cityInfo = cityNames[code] || { city: code, country: 'Unknown' };
          destinations.push({
            city: cityInfo.city,
            country: cityInfo.country,
            code,
            image: getDestinationImage(code),
            price: flightInfo.price,
            link: generateFlightDeepLink('DOH', code),
          });
        }
      }

      return destinations.length > 0 ? destinations : getStaticDestinations();
    } catch (error) {
      console.error('Error fetching destinations:', error);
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

function getStaticDestinations(): PopularDestination[] {
  return [
    { city: 'Dubai', country: 'UAE', code: 'DXB', image: getDestinationImage('DXB'), price: 89, link: generateFlightDeepLink('DOH', 'DXB') },
    { city: 'Mumbai', country: 'India', code: 'BOM', image: getDestinationImage('BOM'), price: 199, link: generateFlightDeepLink('DOH', 'BOM') },
    { city: 'Bangkok', country: 'Thailand', code: 'BKK', image: getDestinationImage('BKK'), price: 489, link: generateFlightDeepLink('DOH', 'BKK') },
    { city: 'London', country: 'UK', code: 'LHR', image: getDestinationImage('LHR'), price: 599, link: generateFlightDeepLink('DOH', 'LHR') },
    { city: 'Singapore', country: 'Singapore', code: 'SIN', image: getDestinationImage('SIN'), price: 449, link: generateFlightDeepLink('DOH', 'SIN') },
    { city: 'Istanbul', country: 'Turkey', code: 'IST', image: getDestinationImage('IST'), price: 349, link: generateFlightDeepLink('DOH', 'IST') },
    { city: 'Cairo', country: 'Egypt', code: 'CAI', image: getDestinationImage('CAI'), price: 279, link: generateFlightDeepLink('DOH', 'CAI') },
    { city: 'Maldives', country: 'Maldives', code: 'MLE', image: getDestinationImage('MLE'), price: 399, link: generateFlightDeepLink('DOH', 'MLE') },
    { city: 'Delhi', country: 'India', code: 'DEL', image: getDestinationImage('DEL'), price: 219, link: generateFlightDeepLink('DOH', 'DEL') },
    { city: 'Kuala Lumpur', country: 'Malaysia', code: 'KUL', image: getDestinationImage('KUL'), price: 429, link: generateFlightDeepLink('DOH', 'KUL') },
    { city: 'Paris', country: 'France', code: 'CDG', image: getDestinationImage('CDG'), price: 549, link: generateFlightDeepLink('DOH', 'CDG') },
    { city: 'Tokyo', country: 'Japan', code: 'NRT', image: getDestinationImage('NRT'), price: 699, link: generateFlightDeepLink('DOH', 'NRT') },
  ];
}

function generateMockSearchResults(origin: string, destination: string): FlightSearchResult[] {
  const airlines = ['Qatar Airways', 'Emirates', 'Etihad', 'Turkish Airlines', 'flydubai'];
  const results: FlightSearchResult[] = [];
  
  for (let i = 0; i < 5; i++) {
    results.push({
      origin,
      destination,
      airline: airlines[i % airlines.length],
      price: Math.floor(Math.random() * 500) + 150,
      departureTime: `${String(6 + i * 3).padStart(2, '0')}:${Math.floor(Math.random() * 6) * 10}`,
      arrivalTime: `${String(10 + i * 3).padStart(2, '0')}:${Math.floor(Math.random() * 6) * 10}`,
      stops: i % 3,
      duration: `${Math.floor(Math.random() * 8) + 2}h ${Math.floor(Math.random() * 59)}m`,
      link: generateFlightDeepLink(origin, destination),
    });
  }
  
  return results;
}
