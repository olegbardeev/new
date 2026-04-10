export interface FlightDeal {
  origin: string;
  destination: string;
  airline: string;
  price: number;
  discount: number;
  image: string;
  link: string;
}

export interface FlightSearchResult {
  origin: string;
  destination: string;
  airline: string;
  price: number;
  departureTime: string;
  arrivalTime: string;
  stops: number;
  duration: string;
  link: string;
}

export interface HotelDeal {
  name: string;
  location: string;
  stars: number;
  price: number;
  originalPrice: number;
  discount: number;
  image: string;
  partner: string;
  link: string;
}

export interface PackageDeal {
  title: string;
  destination: string;
  flightInfo: string;
  hotelInfo: string;
  includes: string[];
  price: number;
  badge: string;
  image: string;
  link: string;
}

export interface PopularDestination {
  city: string;
  country: string;
  code: string;
  image: string;
  price?: number;
  link: string;
}

export interface SearchState {
  origin: string;
  destination: string;
  originDisplay: string;
  destinationDisplay: string;
  departDate: Date;
  returnDate: Date;
  adults: number;
  children: number;
  infants: number;
  tripType: 'roundtrip' | 'oneway';
  setOrigin: (origin: string) => void;
  setDestination: (destination: string) => void;
  setOriginDisplay: (display: string) => void;
  setDestinationDisplay: (display: string) => void;
  setDepartDate: (date: Date) => void;
  setReturnDate: (date: Date) => void;
  setAdults: (count: number) => void;
  setChildren: (count: number) => void;
  setInfants: (count: number) => void;
  setTripType: (type: 'roundtrip' | 'oneway') => void;
}
