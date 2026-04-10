import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { travelpayoutsApi, AFFILIATE_CONFIG } from '../../src/api/travelpayouts';
import { t, useLanguageStore } from '../../src/i18n';
import { DealsRowSkeleton } from '../../src/components/Skeleton';

var screenWidth = Dimensions.get('window').width;

export default function DealsScreen() {
  var router = useRouter();
  var { locale, isRTL } = useLanguageStore();
  var isZH = locale === 'zh';
  var zhSpacing = isZH ? { letterSpacing: 2 } : null;
  var scrollY = useRef(new Animated.Value(0)).current;
  var AnimatedImageBg = Animated.createAnimatedComponent(ImageBackground);
  var parallaxTranslate = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [0, -80],
    extrapolate: 'clamp',
  });
  var [activeTab, setActiveTab] = useState('flights');
  var [flightDeals, setFlightDeals] = useState([]);
  var [hotelDeals, setHotelDeals] = useState([]);
  var [packageDeals, setPackageDeals] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function loadDealsEffect() {
    loadDeals();
  }, []);

  async function loadDeals() {
    try {
      setLoading(true);
      var flights = await travelpayoutsApi.getPopularFlightDeals();
      var hotels = await travelpayoutsApi.getHotelDeals();
      var packages = await travelpayoutsApi.getPackageDeals();
      setFlightDeals(flights);
      setHotelDeals(hotels);
      setPackageDeals(packages);
    } catch (error) {
      console.error('Error loading deals:', error);
    } finally {
      setLoading(false);
    }
  }

  async function openLink(url) {
    try {
      router.push('/browser?url=' + encodeURIComponent(url));
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  var tabs = [
    { key: 'flights', label: 'Flights', icon: 'airplane' },
    { key: 'hotels', label: 'Hotels', icon: 'bed' },
    { key: 'packages', label: 'Packages', icon: 'gift' },
  ];

  function renderTabs() {
    return (
      <View style={styles.tabContainer}>
        {tabs.map(function(tab) {
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={function() { setActiveTab(tab.key); }}
            >
              <Ionicons
                name={tab.icon}
                size={20}
                color={activeTab === tab.key ? '#1976D2' : '#666'}
              />
              <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  function renderFlightDeals() {
    return (
      <View style={styles.dealsContainer}>
        <Text style={styles.sectionTitle}>Flight Deals of the Day</Text>
        <View style={styles.sectionAccent} />
        <Text style={styles.sectionSubtitle}>Best prices worldwide — updated every 6 hours</Text>
        {flightDeals.map(function(deal, index) {
          return (
            <TouchableOpacity
              key={index}
              style={styles.flightCard}
              onPress={function() { openLink(deal.link); }}
            >
              <Image source={{ uri: deal.image }} style={styles.flightImage} />
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>-{deal.discount}%</Text>
              </View>
              <View style={styles.flightInfo}>
                <Text style={styles.flightRoute}>{deal.origin} → {deal.destination}</Text>
                <Text style={styles.flightAirline}>{deal.airline}</Text>
                <View style={styles.flightPriceRow}>
                  <Text style={styles.flightPrice}>${deal.price}</Text>
                  <TouchableOpacity style={styles.bookNowButton} onPress={function() { openLink(deal.link); }}>
                    <Text style={styles.bookNowText}>Book Now</Text>
                    <Ionicons name="arrow-forward" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  function renderHotelDeals() {
    return (
      <View style={styles.dealsContainer}>
        <Text style={styles.sectionTitle}>Hotel Deals of the Day</Text>
        <View style={styles.sectionAccent} />
        <Text style={styles.sectionSubtitle}>Handpicked luxury stays at unbeatable prices</Text>
        {hotelDeals.map(function(hotel, index) {
          return (
            <TouchableOpacity
              key={index}
              style={styles.hotelCard}
              onPress={function() { openLink(hotel.link); }}
            >
              <Image source={{ uri: hotel.image }} style={styles.hotelImage} />
              <View style={styles.saveBadge}>
                <Text style={styles.saveText}>Save {hotel.discount}%</Text>
              </View>
              <View style={styles.hotelInfo}>
                <View style={styles.hotelHeader}>
                  <View style={styles.stars}>
                    {Array.from({ length: hotel.stars }).map(function(_, i) {
                      return <Ionicons key={i} name="star" size={14} color="#FFD700" />;
                    })}
                  </View>
                  <Text style={styles.partnerLabel}>{hotel.partner}</Text>
                </View>
                <Text style={styles.hotelName}>{hotel.name}</Text>
                <Text style={styles.hotelLocation}>
                  <Ionicons name="location-outline" size={14} color="#666" /> {hotel.location}
                </Text>
                <View style={styles.hotelPriceRow}>
                  <View>
                    <Text style={styles.oldPrice}>${hotel.originalPrice}</Text>
                    <Text style={styles.newPrice}>${hotel.price}<Text style={styles.perNight}>/night</Text></Text>
                  </View>
                  <TouchableOpacity style={styles.viewButton}>
                    <Text style={styles.viewButtonText}>View Deal</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  function renderPackageDeals() {
    return (
      <View style={styles.dealsContainer}>
        <Text style={styles.sectionTitle}>Flight + Hotel Packages</Text>
        <View style={styles.sectionAccent} />
        <Text style={styles.sectionSubtitle}>All-in-one travel bundles at the best value</Text>
        {packageDeals.map(function(pkg, index) {
          return (
            <TouchableOpacity
              key={index}
              style={styles.packageCard}
              onPress={function() { openLink(pkg.link); }}
            >
              <Image source={{ uri: pkg.image }} style={styles.packageImage} />
              <View style={styles.packageBadge}>
                <Text style={styles.packageBadgeText}>{pkg.badge}</Text>
              </View>
              <View style={styles.packageInfo}>
                <Text style={styles.packageTitle}>{pkg.title}</Text>
                <Text style={styles.packageFlight}>
                  <Ionicons name="airplane-outline" size={14} color="#666" /> {pkg.flightInfo}
                </Text>
                <Text style={styles.packageHotel}>
                  <Ionicons name="bed-outline" size={14} color="#666" /> {pkg.hotelInfo}
                </Text>
                <View style={styles.packageIncludes}>
                  {pkg.includes.map(function(item, i) {
                    return (
                      <View key={i} style={styles.includeTag}>
                        <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                        <Text style={styles.includeText}>{item}</Text>
                      </View>
                    );
                  })}
                </View>
                <View style={styles.packagePriceRow}>
                  <View>
                    <Text style={styles.packagePrice}>${pkg.price}</Text>
                    <Text style={styles.perPerson}>/person</Text>
                  </View>
                  <TouchableOpacity style={styles.bookPackageButton} onPress={function() { openLink(pkg.link); }}>
                    <Text style={styles.bookPackageText}>Book Now</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  var partners = ['Aviasales', 'Agoda', 'Trip.com', 'Booking.com', 'Expedia'];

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
      {/* Header with Parallax Background */}
      <View style={styles.header}>
        <AnimatedImageBg
          source={require('../../assets/images/header-bg.png')}
          style={[styles.parallaxBg, { transform: [{ translateY: parallaxTranslate }] }]}
          resizeMode="cover"
        >
          <View />
        </AnimatedImageBg>
        <View style={styles.headerOverlay}>
          <View style={styles.glassContainer}>
            <Image
              source={require('../../assets/images/flydoha-logo-white.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.subtitleDivider} />
          <Text style={[styles.headerSubtitle, zhSpacing]}>{t('exclusiveOffers')}</Text>

          {/* Tabs - glass buttons on background */}
          <View style={styles.tabArea}>
            {tabs.map(function(tab) {
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.tab, activeTab === tab.key && styles.activeTab]}
                  onPress={function() { setActiveTab(tab.key); }}
                >
                  <Ionicons
                    name={tab.icon}
                    size={18}
                    color={activeTab === tab.key ? '#1976D2' : 'rgba(255,255,255,0.8)'}
                  />
                  <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.7)', '#fff']}
          style={styles.heroFade}
        />
      </View>

        {loading ? (
          <DealsRowSkeleton count={3} />
        ) : (
          <View>
            {activeTab === 'flights' && renderFlightDeals()}
            {activeTab === 'hotels' && renderHotelDeals()}
            {activeTab === 'packages' && renderPackageDeals()}
          </View>
        )}

        {/* Partner Logos */}
        <View style={styles.partnersSection}>
          <Text style={styles.partnersTitle}>Prices from trusted partners</Text>
          <View style={styles.partnersRow}>
            {partners.map(function(partner, i) {
              return (
                <View key={i} style={styles.partnerBadge}>
                  <Text style={styles.partnerName}>{partner}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    minHeight: 560,
    overflow: 'hidden',
  },
  parallaxBg: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    width: '100%',
    height: 640,
  },
  headerOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: 20,
    paddingTop: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 20,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  headerLogo: {
    width: 210,
    height: 210,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '400',
    fontStyle: 'italic',
    marginTop: 4,
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitleDivider: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
    marginVertical: 6,
    borderRadius: 1,
  },
  tabArea: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 30,
    paddingHorizontal: 10,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 30,
    paddingHorizontal: 10,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  activeTab: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderColor: '#1976D2',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    marginLeft: 6,
  },
  activeTabText: {
    color: '#1976D2',
  },
  heroFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
  },
  loader: {
    marginTop: 60,
  },
  dealsContainer: {
    padding: 16,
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
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    marginBottom: 16,
  },
  flightCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  flightImage: {
    width: '100%',
    height: 140,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#E53935',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  discountText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  flightInfo: {
    padding: 16,
  },
  flightRoute: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  flightAirline: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  flightPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  flightPrice: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1976D2',
  },
  bookNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#42A5F5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  bookNowText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  hotelCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  hotelImage: {
    width: '100%',
    height: 160,
  },
  saveBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  saveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  hotelInfo: {
    padding: 16,
  },
  hotelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stars: {
    flexDirection: 'row',
  },
  partnerLabel: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
  },
  hotelName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  hotelLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  hotelPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  oldPrice: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  newPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4CAF50',
  },
  perNight: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#666',
  },
  viewButton: {
    borderWidth: 1,
    borderColor: '#1976D2',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  viewButtonText: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '600',
  },
  packageCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  packageImage: {
    width: '100%',
    height: 180,
  },
  packageBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  packageBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  packageInfo: {
    padding: 16,
  },
  packageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  packageFlight: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  packageHotel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  packageIncludes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  includeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 4,
  },
  includeText: {
    fontSize: 12,
    color: '#2E7D32',
    marginLeft: 4,
  },
  packagePriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  packagePrice: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1976D2',
  },
  perPerson: {
    fontSize: 14,
    color: '#666',
  },
  bookPackageButton: {
    backgroundColor: '#42A5F5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  bookPackageText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  partnersSection: {
    padding: 16,
    alignItems: 'center',
  },
  partnersTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  partnersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  partnerBadge: {
    backgroundColor: '#f5f7fa',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  partnerName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 24,
  },
});
