import { create } from 'zustand';
import { addDays } from 'date-fns';
import { SearchState } from '../types';

export const useSearchStore = create<SearchState>((set) => ({
  origin: 'DOH',
  destination: '',
  departDate: addDays(new Date(), 7),
  returnDate: addDays(new Date(), 14),
  adults: 1,
  children: 0,
  infants: 0,
  tripType: 'roundtrip',
  setOrigin: (origin) => set({ origin: origin.toUpperCase() }),
  setDestination: (destination) => set({ destination: destination.toUpperCase() }),
  setDepartDate: (departDate) => set({ departDate }),
  setReturnDate: (returnDate) => set({ returnDate }),
  setAdults: (adults) => set({ adults }),
  setChildren: (children) => set({ children }),
  setInfants: (infants) => set({ infants }),
  setTripType: (tripType) => set({ tripType }),
}));
