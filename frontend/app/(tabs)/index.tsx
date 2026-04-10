import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  TextInput,
  ActivityIndicator,
  Dimensions,
  I18nManager,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
import AirportSearch from '../../src/components/AirportSearch';
import { useSearchStore } from '../../src/store/searchStore';
import { travelpayoutsApi } from '../../src/api/travelpayouts';
import { t, useLanguageStore } from '../../src/i18n';
import { DealsRowSkeleton, HotelsRowSkeleton } from '../../src/components/Skeleton';

var screenWidth = Dimensions.get('window').width;
var AnimatedImageBg = Animated.createAnimatedComponent(ImageBackground);
var CARD_WIDTH = screenWidth * 0.7;

export default function HomeScreen() {
  var router = useRouter();
  var { origin, destination, setOrigin, setDestination, originDisplay, destinationDisplay, setOriginDisplay, setDestinationDisplay } = useSearchStore();
  var { locale, isRTL, loadSavedLocale } = useLanguageStore();
  var isZH = locale === 'zh';
  var zhSpacing = isZH ? { letterSpacing: 2 } : null;
  var [flightDeals, setFlightDeals] = useState([]);
  var [hotelDeals, setHotelDeals] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    loadSavedLocale();
    loadDeals();
  }, []);

  async function loadDeals() {
    try {
      setLoading(true);
      var flights = await travelpayoutsApi.getPopularFlightDeals();
      var hotels = await travelpayoutsApi.getHotelDeals();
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
      router.push('/browser?url=' + encodeURIComponent(url));
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  function swapCities() {
    var temp = origin;
    setOrigin(destination);
    setDestination(temp);
  }

  var flexDirection = isRTL ? 'row-reverse' : 'row';
  var scrollY = useRef(new Animated.Value(0)).current;
  var parallaxTranslate = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [0, -80],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Hero Section with Parallax Background */}
        <View style={styles.heroSection}>
          <AnimatedImageBg
            source={require('../../assets/images/header-bg.png')}
            style={[styles.parallaxBg, { transform: [{ translateY: parallaxTranslate }] }]}
            resizeMode="cover"
          >
            <View />
          </AnimatedImageBg>
          <View style={styles.heroOverlay}>
            <View style={styles.heroContent}>
              <View style={styles.glassContainer}>
                <Image
                  source={require('../../assets/images/flydoha-logo-white.png')}
                  style={styles.heroLogo}
                  resizeMode="contain"
                />
              </View>
              <Text style={[styles.heroTagline, zhSpacing]}>
                {t('flightsHotelsWorldwide')}
              </Text>
              <View style={styles.taglineDivider} />
              <Text style={[styles.heroSubtitle, zhSpacing]}>
                {t('compareFlightsHotels')}
              </Text>
            </View>

            <View style={styles.searchArea}>
              <View style={styles.searchTitleRow}>
                <View style={styles.searchTitleLine} />
                <Text style={[styles.searchTitle, isRTL && styles.textRight, zhSpacing]}>{t('quickSearch')}</Text>
                <View style={styles.searchTitleLine} />
              </View>
              <AirportSearch
                value={origin}
                displayValue={originDisplay}
                onSelect={function(code, display) { setOrigin(code); setOriginDisplay(display); }}
                placeholder={t('fromCity')}
                icon="airplane-outline"
                style={{ zIndex: 102 }}
              />
              <View style={styles.swapRow}>
                <TouchableOpacity style={styles.swapBtn} onPress={swapCities}>
                  <Ionicons name="swap-vertical" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>
              <AirportSearch
                value={destination}
                displayValue={destinationDisplay}
                onSelect={function(code, display) { setDestination(code); setDestinationDisplay(display); }}
                placeholder={t('toCity')}
                icon="location-outline"
                style={{ zIndex: 101 }}
              />
            </View>

            {/* Search Button inside hero */}
            <View style={styles.searchButtonWrap}>
              <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                <Ionicons name="search" size={20} color="#fff" />
                <Text style={[styles.searchButtonText, zhSpacing]}>{t('searchFlights')}</Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Gradient fade from background to content */}
          <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.7)', '#fff']}
            style={styles.heroFade}
          />
        </View>

        {/* Flight Deals Section */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { flexDirection: flexDirection }]}>
            <View>
              <Text style={styles.sectionTitle}>{t('flightDeals')}</Text>
              <View style={styles.sectionAccent} />
            </View>
            <TouchableOpacity onPress={function() { router.push('/deals'); }}>
              <Text style={styles.seeAll}>{t('seeAll')}</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <DealsRowSkeleton count={3} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dealsScroll}>
              {flightDeals.map(function(deal, index) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.dealCard}
                    activeOpacity={0.85}
                    onPress={function() { openAffiliateLink(deal.link); }}
                  >
                    <Image source={{ uri: deal.image }} style={styles.dealImage} />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.4)']}
                      style={styles.imageGradient}
                    />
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
          <View style={[styles.sectionHeader, { flexDirection: flexDirection }]}>
            <View>
              <Text style={[styles.sectionTitle, zhSpacing]}>{t('hotelDeals')}</Text>
              <View style={styles.sectionAccent} />
            </View>
            <TouchableOpacity onPress={function() { router.push('/hotels'); }}>
              <Text style={styles.seeAll}>{t('seeAll')}</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <HotelsRowSkeleton count={3} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dealsScroll}>
              {hotelDeals.map(function(hotel, index) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.hotelCard}
                    activeOpacity={0.85}
                    onPress={function() { openAffiliateLink(hotel.link); }}
                  >
                    <Image source={{ uri: hotel.image }} style={styles.hotelImage} />
                    <View style={styles.saveBadge}>
                      <Text style={styles.saveBadgeText}>{t('save')} {hotel.discount}%</Text>
                    </View>
                    <View style={styles.hotelInfo}>
                      <Text style={styles.hotelName} numberOfLines={1}>{hotel.name}</Text>
                      <Text style={styles.hotelLocation}>{hotel.location}</Text>
                      <View style={styles.hotelStars}>
                        {Array.from({ length: hotel.stars }).map(function(_, i) {
                          return <Ionicons key={i} name="star" size={12} color="#FFD700" />;
                        })}
                      </View>
                      <View style={[styles.priceRow, { flexDirection: flexDirection }]}>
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
          <Text style={[styles.sectionTitle, isRTL && styles.textRight, zhSpacing]}>{t('trustedPartners')}</Text>
          <View style={[styles.sectionAccent, isRTL && { alignSelf: 'flex-end' }]} />
          <View style={styles.partnersGrid}>
            {[
              { name: 'Aviasales', icon: 'airplane-outline', link: 'https://aviasales.tpm.li/xnd9Kxd1' },
              { name: 'Booking', icon: 'bed-outline', link: 'https://booking.tpm.li/Kl4rYjWG' },
              { name: 'Trip.com', icon: 'globe-outline', link: 'https://trip.tpm.li/Rj1jLSiq' },
              { name: 'Agoda', icon: 'business-outline', link: 'https://www.agoda.com/?cid=1827032' },
              { name: 'Klook', icon: 'ticket-outline', link: 'https://klook.tpm.li/LRNDhOO1' },
              { name: 'GetYourGuide', icon: 'compass-outline', link: 'https://getyourguide.tpm.li/dsBioUW6' },
              { name: 'DiscoverCars', icon: 'car-sport-outline', link: 'https://discovercars.tpm.li/KVaViQVC' },
              { name: 'Airalo', icon: 'wifi-outline', link: 'https://airalo.tpm.li/6atKhlXF' },
            ].map(function(partner, index) {
              return (
                <TouchableOpacity key={index} style={styles.partnerItem} onPress={function() {
                  router.push('/browser?url=' + encodeURIComponent(partner.link));
                }} activeOpacity={0.7}>
                  <View style={styles.partnerIcon}>
                    <Ionicons name={partner.icon} size={24} color="#1976D2" />
                  </View>
                  <Text style={styles.partnerName}>{partner.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

var styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  heroSection: {
    minHeight: 560,
    overflow: 'hidden',
  },
  parallaxBg: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    bottom: -40,
    width: '100%',
    height: 640,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 10,
  },
  heroContent: {
    alignItems: 'center',
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 18,
    padding: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    width: 170,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  heroLogo: {
    width: 220,
    height: 220,
  },
  heroTagline: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    textTransform: 'uppercase',
  },
  taglineDivider: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginVertical: 6,
    borderRadius: 1,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '400',
    fontStyle: 'italic',
    marginTop: 2,
    textAlign: 'center',
    paddingHorizontal: 20,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  textRight: {
    textAlign: 'right',
  },
  searchArea: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 90,
  },
  searchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginHorizontal: 12,
  },
  searchTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  searchTitleLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  heroFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  glassInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  searchInputText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.5)',
    outlineStyle: 'none',
  },
  swapRow: {
    alignItems: 'center',
    marginVertical: 2,
  },
  swapBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButton: {
    backgroundColor: '#42A5F5',
    borderRadius: 8,
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonWrap: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 4,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0D47A1',
    letterSpacing: 0.3,
  },
  sectionAccent: {
    width: 32,
    height: 3,
    backgroundColor: '#1976D2',
    borderRadius: 2,
    marginTop: 6,
  },
  seeAll: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '700',
    letterSpacing: 0.2,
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
    borderRadius: 16,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.06)',
  },
  dealImage: {
    width: '100%',
    height: 130,
  },
  dealBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#e53935',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  dealBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dealInfo: {
    padding: 14,
  },
  dealRoute: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.3,
  },
  dealAirline: {
    fontSize: 13,
    color: '#888',
    marginTop: 3,
  },
  dealPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1976D2',
    marginTop: 6,
  },
  hotelCard: {
    width: CARD_WIDTH * 0.85,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.06)',
  },
  hotelImage: {
    width: '100%',
    height: 110,
  },
  saveBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#43A047',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  saveBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  hotelInfo: {
    padding: 12,
  },
  hotelName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.2,
  },
  hotelLocation: {
    fontSize: 12,
    color: '#888',
    marginTop: 3,
  },
  hotelStars: {
    flexDirection: 'row',
    marginTop: 5,
  },
  priceRow: {
    alignItems: 'center',
    marginTop: 6,
  },
  oldPrice: {
    fontSize: 13,
    color: '#bbb',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  newPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#43A047',
  },
  partnersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  partnerItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
  },
  partnerIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#E8F0FE',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.1)',
  },
  partnerName: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 24,
  },
});
