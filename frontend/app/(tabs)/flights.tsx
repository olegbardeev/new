import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
  Modal,
  Image,
  ImageBackground,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, addDays } from 'date-fns';
import { useSearchStore } from '../../src/store/searchStore';
import { travelpayoutsApi, AFFILIATE_CONFIG } from '../../src/api/travelpayouts';
import { t, useLanguageStore } from '../../src/i18n';

export default function FlightsScreen() {
  const {
    origin,
    destination,
    departDate,
    returnDate,
    adults,
    children,
    infants,
    tripType,
    setOrigin,
    setDestination,
    setDepartDate,
    setReturnDate,
    setAdults,
    setChildren,
    setInfants,
    setTripType,
  } = useSearchStore();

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

  const [showDepartPicker, setShowDepartPicker] = useState(false);
  const [showReturnPicker, setShowReturnPicker] = useState(false);
  const [showPassengerModal, setShowPassengerModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [flightDeals, setFlightDeals] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(function loadDealsEffect() {
    loadFlightDeals();
  }, []);

  async function loadFlightDeals() {
    try {
      const deals = await travelpayoutsApi.getPopularFlightDeals();
      setFlightDeals(deals);
    } catch (error) {
      console.error('Error loading flight deals:', error);
    }
  }

  async function handleSearch() {
    if (!origin || !destination) {
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const results = await travelpayoutsApi.searchFlights(
        origin.toUpperCase(),
        destination.toUpperCase(),
        departDate,
        tripType === 'roundtrip' ? returnDate : undefined
      );
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching flights:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function openBookingLink(flight) {
    const url = travelpayoutsApi.generateFlightLink(
      origin.toUpperCase(),
      destination.toUpperCase(),
      departDate,
      tripType === 'roundtrip' ? returnDate : undefined
    );
    try {
      router.push('/browser?url=' + encodeURIComponent(url));
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  async function openDealLink(deal) {
    try {
      router.push('/browser?url=' + encodeURIComponent(deal.link));
    } catch (error) {
      console.error('Error opening deal link:', error);
    }
  }

  function swapLocations() {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  }

  function handleDepartDateChange(event, selectedDate) {
    if (Platform.OS === 'android') {
      setShowDepartPicker(false);
    }
    if (selectedDate) {
      setDepartDate(selectedDate);
    }
  }

  function handleReturnDateChange(event, selectedDate) {
    if (Platform.OS === 'android') {
      setShowReturnPicker(false);
    }
    if (selectedDate) {
      setReturnDate(selectedDate);
    }
  }

  const totalPassengers = adults + children + infants;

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
            <Text style={[styles.headerSubtitle, zhSpacing]}>{t('compare800Airlines')}</Text>

            {/* Search Area - Separate Glass Boxes on background */}
            <View style={styles.searchArea}>
              {/* Trip Type - separate glass buttons */}
              <View style={styles.tripTypeRow}>
                <TouchableOpacity
                  style={[styles.tripTypeBtn, tripType === 'roundtrip' && styles.tripTypeBtnActive]}
                  onPress={function() { setTripType('roundtrip'); }}
                >
                  <Text style={[styles.tripTypeBtnText, tripType === 'roundtrip' && styles.tripTypeBtnTextActive]}>
                    {t('roundTrip')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tripTypeBtn, tripType === 'oneway' && styles.tripTypeBtnActive]}
                  onPress={function() { setTripType('oneway'); }}
                >
                  <Text style={[styles.tripTypeBtnText, tripType === 'oneway' && styles.tripTypeBtnTextActive]}>
                    {t('oneWay')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* From */}
              <View style={styles.glassInput}>
                <Ionicons name="airplane-outline" size={20} color="#1976D2" />
                <View style={styles.inputLabelWrap}>
                  <Text style={styles.inputLabel}>{t('fromIATA')}</Text>
                  <TextInput
                    style={styles.glassInputText}
                    placeholder=""
                    placeholderTextColor="rgba(0,0,0,0.45)"
                    value={origin}
                    onChangeText={setOrigin}
                    autoCapitalize="characters"
                    maxLength={3}
                  />
                </View>
              </View>

              <View style={styles.swapRow}>
                <TouchableOpacity style={styles.swapBtn} onPress={swapLocations}>
                  <Ionicons name="swap-vertical" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>

              {/* To */}
              <View style={styles.glassInput}>
                <Ionicons name="location-outline" size={20} color="#1976D2" />
                <View style={styles.inputLabelWrap}>
                  <Text style={styles.inputLabel}>{t('toIATA')}</Text>
                  <TextInput
                    style={styles.glassInputText}
                    placeholder=""
                    placeholderTextColor="rgba(0,0,0,0.45)"
                    value={destination}
                    onChangeText={setDestination}
                    autoCapitalize="characters"
                    maxLength={3}
                  />
                </View>
              </View>

              {/* Dates */}
              <View style={styles.glassDateRow}>
                <TouchableOpacity
                  style={styles.glassDateBtn}
                  onPress={function() { setShowDepartPicker(true); }}
                >
                  <Ionicons name="calendar-outline" size={18} color="#1976D2" />
                  <View style={styles.dateContent}>
                    <Text style={styles.dateLabel}>{t('depart')}</Text>
                    <Text style={styles.dateValue}>{format(departDate, 'MMM dd')}</Text>
                  </View>
                </TouchableOpacity>
                {tripType === 'roundtrip' && (
                  <TouchableOpacity
                    style={styles.glassDateBtn}
                    onPress={function() { setShowReturnPicker(true); }}
                  >
                    <Ionicons name="calendar-outline" size={18} color="#1976D2" />
                    <View style={styles.dateContent}>
                      <Text style={styles.dateLabel}>{t('return')}</Text>
                      <Text style={styles.dateValue}>{format(returnDate, 'MMM dd')}</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>

              {/* Passengers */}
              <TouchableOpacity
                style={styles.glassInput}
                onPress={function() { setShowPassengerModal(true); }}
              >
                <Ionicons name="people-outline" size={20} color="#1976D2" />
                <Text style={styles.glassPassText}>
                  {totalPassengers} {totalPassengers > 1 ? t('passengers') : t('passenger')}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#666" />
              </TouchableOpacity>

              {/* Search */}
              <TouchableOpacity
                style={[styles.searchButton, (!origin || !destination) && styles.searchButtonDisabled]}
                onPress={handleSearch}
                disabled={!origin || !destination}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <View style={styles.searchButtonContent}>
                    <Ionicons name="search" size={20} color="#fff" />
                    <Text style={styles.searchButtonText}>{t('searchFlights')}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
          <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.7)', '#fff']}
            style={styles.heroFade}
          />
        </View>

        {/* Search Results */}
        {hasSearched && (
          <View style={styles.resultsSection}>
            {loading ? (
              <Text style={styles.resultsTitle}>Searching...</Text>
            ) : searchResults.length > 0 && searchResults[0].price > 0 ? (
              <View>
                <Text style={styles.resultsTitle}>{searchResults.length} Flights Found</Text>
                {searchResults.map(function(flight, index) {
                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.resultCard}
                      onPress={function() { openBookingLink(flight); }}
                    >
                      <View style={styles.resultHeader}>
                        <Text style={styles.resultAirline}>{flight.airline}</Text>
                        <Text style={styles.resultPrice}>${flight.price}</Text>
                      </View>
                      <View style={styles.resultRoute}>
                        <View style={styles.routePoint}>
                          <Text style={styles.routeCode}>{flight.origin}</Text>
                          <Text style={styles.routeTime}>{flight.departureTime}</Text>
                        </View>
                        <View style={styles.routeLine}>
                          <View style={styles.routeLineInner} />
                          <Ionicons name="airplane" size={16} color="#1976D2" />
                          <View style={styles.routeLineInner} />
                        </View>
                        <View style={styles.routePoint}>
                          <Text style={styles.routeCode}>{flight.destination}</Text>
                          <Text style={styles.routeTime}>{flight.arrivalTime}</Text>
                        </View>
                      </View>
                      <View style={styles.resultFooter}>
                        <Text style={styles.resultStops}>
                          {flight.stops === 0 ? 'Direct' : flight.stops + ' stop' + (flight.stops > 1 ? 's' : '')}
                        </Text>
                        <TouchableOpacity style={styles.bookButton}>
                          <Text style={styles.bookButtonText}>Book Now</Text>
                          <Ionicons name="arrow-forward" size={16} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : !loading ? (
              <View style={styles.compareSection}>
                <View style={styles.compareIcon}>
                  <Ionicons name="search" size={32} color="#1976D2" />
                </View>
                <Text style={styles.compareTitle}>
                  {origin.toUpperCase()} → {destination.toUpperCase()}
                </Text>
                <Text style={styles.compareSubtitle}>
                  Compare prices from 800+ airlines on Aviasales
                </Text>
                <TouchableOpacity
                  style={styles.compareButton}
                  onPress={function() {
                    var url = travelpayoutsApi.generateFlightLink(
                      origin.toUpperCase(),
                      destination.toUpperCase(),
                      departDate,
                      tripType === 'roundtrip' ? returnDate : undefined
                    );
                    router.push('/browser?url=' + encodeURIComponent(url));
                  }}
                >
                  <Ionicons name="airplane" size={20} color="#fff" />
                  <Text style={styles.compareButtonText}>Compare Prices on Aviasales</Text>
                  <Ionicons name="open-outline" size={16} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.compareNote}>
                  You will be redirected to Aviasales to see live prices and book
                </Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Flight Deals */}
        {!hasSearched && (
          <View style={styles.dealsSection}>
            <Text style={styles.dealsSectionTitle}>{t('todaysFlightDeals')}</Text>
            {flightDeals.map(function(deal, index) {
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.dealCard}
                    activeOpacity={0.85}
                  onPress={function() { openDealLink(deal); }}
                >
                  <View style={styles.dealLeft}>
                    <Text style={styles.dealRoute}>{deal.origin} → {deal.destination}</Text>
                    <Text style={styles.dealAirline}>{deal.airline}</Text>
                  </View>
                  <View style={styles.dealRight}>
                    <View style={styles.dealDiscount}>
                      <Text style={styles.dealDiscountText}>-{deal.discount}%</Text>
                    </View>
                    <Text style={styles.dealPrice}>${deal.price}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>

      {/* Date Pickers for iOS */}
      {Platform.OS === 'ios' && showDepartPicker && (
        <Modal visible={showDepartPicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Departure Date</Text>
                <TouchableOpacity onPress={function() { setShowDepartPicker(false); }}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={departDate}
                mode="date"
                display="spinner"
                minimumDate={new Date()}
                onChange={handleDepartDateChange}
                style={styles.iosPicker}
              />
              <TouchableOpacity style={styles.doneButton} onPress={function() { setShowDepartPicker(false); }}>
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS === 'ios' && showReturnPicker && (
        <Modal visible={showReturnPicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Return Date</Text>
                <TouchableOpacity onPress={function() { setShowReturnPicker(false); }}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={returnDate}
                mode="date"
                display="spinner"
                minimumDate={departDate}
                onChange={handleReturnDateChange}
                style={styles.iosPicker}
              />
              <TouchableOpacity style={styles.doneButton} onPress={function() { setShowReturnPicker(false); }}>
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Date Pickers */}
      {Platform.OS === 'android' && showDepartPicker && (
        <DateTimePicker
          value={departDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={handleDepartDateChange}
        />
      )}

      {Platform.OS === 'android' && showReturnPicker && (
        <DateTimePicker
          value={returnDate}
          mode="date"
          display="default"
          minimumDate={departDate}
          onChange={handleReturnDateChange}
        />
      )}

      {/* Passenger Modal */}
      <Modal visible={showPassengerModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.passengerModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Passengers</Text>
              <TouchableOpacity onPress={function() { setShowPassengerModal(false); }}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            {/* Adults */}
            <View style={styles.passengerRow}>
              <View>
                <Text style={styles.passengerLabel}>Adults</Text>
                <Text style={styles.passengerSubLabel}>12+ years</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={[styles.counterButton, adults <= 1 && styles.counterButtonDisabled]}
                  onPress={function() { if (adults > 1) setAdults(adults - 1); }}
                  disabled={adults <= 1}
                >
                  <Ionicons name="remove" size={20} color={adults <= 1 ? '#ccc' : '#1976D2'} />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{adults}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={function() { setAdults(adults + 1); }}
                >
                  <Ionicons name="add" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Children */}
            <View style={styles.passengerRow}>
              <View>
                <Text style={styles.passengerLabel}>Children</Text>
                <Text style={styles.passengerSubLabel}>2-11 years</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={[styles.counterButton, children <= 0 && styles.counterButtonDisabled]}
                  onPress={function() { if (children > 0) setChildren(children - 1); }}
                  disabled={children <= 0}
                >
                  <Ionicons name="remove" size={20} color={children <= 0 ? '#ccc' : '#1976D2'} />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{children}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={function() { setChildren(children + 1); }}
                >
                  <Ionicons name="add" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Infants */}
            <View style={styles.passengerRow}>
              <View>
                <Text style={styles.passengerLabel}>Infants</Text>
                <Text style={styles.passengerSubLabel}>Under 2 years</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={[styles.counterButton, infants <= 0 && styles.counterButtonDisabled]}
                  onPress={function() { if (infants > 0) setInfants(infants - 1); }}
                  disabled={infants <= 0}
                >
                  <Ionicons name="remove" size={20} color={infants <= 0 ? '#ccc' : '#1976D2'} />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{infants}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={function() { setInfants(infants + 1); }}
                >
                  <Ionicons name="add" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.doneButton} onPress={function() { setShowPassengerModal(false); }}>
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    padding: 16,
    paddingTop: 20,
    paddingBottom: 16,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 18,
    padding: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  headerLogo: {
    width: 250,
    height: 250,
  },
  headerSubtitle: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '700',
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  searchArea: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  tripTypeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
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
  glassInputText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  inputLabelWrap: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  inputLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 1,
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
  glassDateRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  glassDateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  glassPassText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#1a1a1a',
  },
  tripTypeBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  tripTypeBtnActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderColor: '#1976D2',
    borderWidth: 1.5,
  },
  tripTypeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  tripTypeBtnTextActive: {
    color: '#1976D2',
  },
  searchForm: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
  },
  tripTypeContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  tripTypeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  tripTypeActive: {
    backgroundColor: '#42A5F5',
  },
  tripTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tripTypeTextActive: {
    color: '#fff',
  },
  locationRow: {
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 52,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#1a1a1a',
  },
  swapButton: {
    position: 'absolute',
    right: 12,
    top: 20,
    backgroundColor: '#fff',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1,
  },
  datesRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginRight: 8,
  },
  dateContent: {
    marginLeft: 10,
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginTop: 2,
  },
  passengersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 16,
  },
  passengersText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#1a1a1a',
  },
  searchButton: {
    backgroundColor: '#42A5F5',
    borderRadius: 8,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#42A5F5',
    opacity: 0.7,
  },
  searchButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  datePickerModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  passengerModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  iosPicker: {
    height: 200,
  },
  doneButton: {
    backgroundColor: '#42A5F5',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  passengerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  passengerLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  passengerSubLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterButtonDisabled: {
    backgroundColor: '#f5f5f5',
  },
  counterValue: {
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: 'center',
  },
  resultsSection: {
    padding: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.06)',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultAirline: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  resultPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1976D2',
  },
  resultRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  routePoint: {
    alignItems: 'center',
  },
  routeCode: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  routeTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  routeLine: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  routeLineInner: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultStops: {
    fontSize: 13,
    color: '#666',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#42A5F5',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  compareSection: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  compareIcon: {
    width: 64,
    height: 64,
    backgroundColor: '#E3F2FD',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  compareTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  compareSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  compareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#42A5F5',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  compareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 8,
  },
  compareNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  dealsSection: {
    padding: 16,
  },
  dealsSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0D47A1',
    marginBottom: 12,
  },
  dealCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.06)',
  },
  dealLeft: {
    flex: 1,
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
  dealRight: {
    alignItems: 'flex-end',
  },
  dealDiscount: {
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 4,
  },
  dealDiscountText: {
    color: '#E53935',
    fontSize: 12,
    fontWeight: '700',
  },
  dealPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1976D2',
  },
  bottomPadding: {
    height: 24,
  },
  heroFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
  },
});
