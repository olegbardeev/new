import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useSearchStore } from '../../src/store/searchStore';
import { travelpayoutsApi } from '../../src/api/travelpayouts';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.7;

export default function HomeScreen() {
  const router = useRouter();
  const { origin, destination, setOrigin, setDestination } = useSearchStore();
  const [flightDeals, setFlightDeals] = useState([]);
  const [hotelDeals, setHotelDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(function loadDataEffect() {
    loadDeals();
  }, []);

  async function loadDeals() {
    try {
      setLoading(true);
      const flights = await travelpayoutsApi.getPopularFlightDeals();
      const hotels = await travelpayoutsApi.getHotelDeals();
      setFlightDeals(flights.slice(0, 5));
      setHotelDeals(hotels.slice(0, 4));
    } catch (error) {
      console.error('Error loading deals:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch() {
    if (origin && destination) {
      router.push('/flights');
    }
  }

  async function openAffiliateLink(url) {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  function swapCities() {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1519666336592-e225a99dcd2f?w=800' }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>FlyDoha</Text>
            <Text style={styles.heroSubtitle}>
              Compare flights & hotels from 800+ airlines
            </Text>
          </View>
        </View>

        {/* Quick Search */}
        <View style={styles.searchCard}>
          <Text style={styles.searchTitle}>Quick Search</Text>
          <View style={styles.searchRow}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="location" size={20} color="#1976D2" />
              <TextInput
                style={styles.searchInput}
                placeholder="From (e.g., DOH)"
                value={origin}
                onChangeText={setOrigin}
                autoCapitalize="characters"
                maxLength={3}
              />
            </View>
            <TouchableOpacity style={styles.swapButton} onPress={swapCities}>
              <Ionicons name="swap-horizontal" size={20} color="#1976D2" />
            </TouchableOpacity>
            <View style={styles.searchInputContainer}>
              <Ionicons name="location" size={20} color="#1976D2" />
              <TextInput
                style={styles.searchInput}
                placeholder="To (e.g., DXB)"
                value={destination}
                onChangeText={setDestination}
                autoCapitalize="characters"
                maxLength={3}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Ionicons name="search" size={20} color="#fff" />
            <Text style={styles.searchButtonText}>Search Flights</Text>
          </TouchableOpacity>
        </View>

        {/* Flight Deals Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Flight Deals</Text>
            <TouchableOpacity onPress={function() { router.push('/deals'); }}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <ActivityIndicator size="large" color="#1976D2" style={styles.loader} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dealsScroll}>
              {flightDeals.map(function(deal, index) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.dealCard}
                    onPress={function() { openAffiliateLink(deal.link); }}
                  >
                    <Image source={{ uri: deal.image }} style={styles.dealImage} />
                    <View style={styles.dealBadge}>
                      <Text style={styles.dealBadgeText}>-{deal.discount}%</Text>
                    </View>
                    <View style={styles.dealInfo}>
                      <Text style={styles.dealRoute}>{deal.origin} → {deal.destination}</Text>
                      <Text style={styles.dealAirline}>{deal.airline}</Text>
                      <Text style={styles.dealPrice}>${deal.price}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Hotel Deals Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Hotel Deals</Text>
            <TouchableOpacity onPress={function() { router.push('/hotels'); }}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <ActivityIndicator size="large" color="#1976D2" style={styles.loader} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dealsScroll}>
              {hotelDeals.map(function(hotel, index) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.hotelCard}
                    onPress={function() { openAffiliateLink(hotel.link); }}
                  >
                    <Image source={{ uri: hotel.image }} style={styles.hotelImage} />
                    <View style={styles.saveBadge}>
                      <Text style={styles.saveBadgeText}>Save {hotel.discount}%</Text>
                    </View>
                    <View style={styles.hotelInfo}>
                      <Text style={styles.hotelName} numberOfLines={1}>{hotel.name}</Text>
                      <Text style={styles.hotelLocation}>{hotel.location}</Text>
                      <View style={styles.hotelStars}>
                        {Array.from({ length: hotel.stars }).map(function(_, i) {
                          return <Ionicons key={i} name="star" size={12} color="#FFD700" />;
                        })}
                      </View>
                      <View style={styles.priceRow}>
                        <Text style={styles.oldPrice}>${hotel.originalPrice}</Text>
                        <Text style={styles.newPrice}>${hotel.price}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Partners Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trusted Partners</Text>
          <View style={styles.partnersGrid}>
            {[
              { name: 'Aviasales', icon: 'airplane-outline' },
              { name: 'Booking.com', icon: 'bed-outline' },
              { name: 'Trip.com', icon: 'globe-outline' },
              { name: 'Agoda', icon: 'business-outline' },
            ].map(function(partner, index) {
              return (
                <View key={index} style={styles.partnerItem}>
                  <View style={styles.partnerIcon}>
                    <Ionicons name={partner.icon} size={24} color="#1976D2" />
                  </View>
                  <Text style={styles.partnerName}>{partner.name}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  heroSection: {
    height: 220,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(25, 118, 210, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  searchCard: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: -40,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#1a1a1a',
  },
  swapButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButton: {
    backgroundColor: '#1976D2',
    borderRadius: 8,
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  seeAll: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '600',
  },
  dealsScroll: {
    marginLeft: -4,
  },
  loader: {
    height: 180,
  },
  dealCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  dealImage: {
    width: '100%',
    height: 120,
  },
  dealBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#e53935',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dealBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  dealInfo: {
    padding: 12,
  },
  dealRoute: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  dealAirline: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  dealPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1976D2',
    marginTop: 4,
  },
  hotelCard: {
    width: CARD_WIDTH * 0.85,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  hotelImage: {
    width: '100%',
    height: 100,
  },
  saveBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  saveBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  hotelInfo: {
    padding: 10,
  },
  hotelName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  hotelLocation: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  hotelStars: {
    flexDirection: 'row',
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  oldPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  newPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4CAF50',
  },
  partnersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  partnerItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
  },
  partnerIcon: {
    width: 56,
    height: 56,
    backgroundColor: '#E3F2FD',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  partnerName: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  bottomPadding: {
    height: 24,
  },
});
