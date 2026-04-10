import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ImageBackground,
  ActivityIndicator,
  Modal,
  Platform,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, addDays } from 'date-fns';
import { travelpayoutsApi, AFFILIATE_CONFIG } from '../../src/api/travelpayouts';
import { t, useLanguageStore } from '../../src/i18n';
import { HotelsRowSkeleton } from '../../src/components/Skeleton';

const { width } = Dimensions.get('window');

export default function HotelsScreen() {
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
  const [destination, setDestination] = useState('');
  const [checkInDate, setCheckInDate] = useState(addDays(new Date(), 7));
  const [checkOutDate, setCheckOutDate] = useState(addDays(new Date(), 10));
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);
  const [showGuestsModal, setShowGuestsModal] = useState(false);
  const [hotelDeals, setHotelDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(function loadHotelsEffect() {
    loadHotelDeals();
  }, []);

  async function loadHotelDeals() {
    try {
      setLoading(true);
      const deals = await travelpayoutsApi.getHotelDeals();
      setHotelDeals(deals);
    } catch (error) {
      console.error('Error loading hotel deals:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!destination) return;
    
    var checkIn = format(checkInDate, 'yyyy-MM-dd');
    var checkOut = format(checkOutDate, 'yyyy-MM-dd');
    var url = 'https://www.agoda.com/search?city=' + encodeURIComponent(destination) + '&checkIn=' + checkIn + '&checkOut=' + checkOut + '&rooms=' + rooms + '&adults=' + guests + '&cid=' + AFFILIATE_CONFIG.AGODA_CID;
    
    try {
      router.push('/browser?url=' + encodeURIComponent(url));
    } catch (error) {
      console.error('Error opening Agoda:', error);
    }
  }

  async function openHotelDeal(hotel) {
    try {
      router.push('/browser?url=' + encodeURIComponent(hotel.link));
    } catch (error) {
      console.error('Error opening hotel link:', error);
    }
  }

  function handleCheckInChange(event, selectedDate) {
    if (Platform.OS === 'android') {
      setShowCheckInPicker(false);
    }
    if (selectedDate) {
      setCheckInDate(selectedDate);
    }
  }

  function handleCheckOutChange(event, selectedDate) {
    if (Platform.OS === 'android') {
      setShowCheckOutPicker(false);
    }
    if (selectedDate) {
      setCheckOutDate(selectedDate);
    }
  }

  var popularDestinations = [
    { name: 'Dubai', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400' },
    { name: 'Bangkok', image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=400' },
    { name: 'Bali', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400' },
    { name: 'Maldives', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400' },
    { name: 'Singapore', image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400' },
  ];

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
            <Text style={[styles.headerSubtitle, zhSpacing]}>{t('bestHotelRates')}</Text>

            {/* Search Area - glass boxes on background */}
            <View style={styles.searchArea}>
              {/* Destination */}
              <View style={styles.glassInput}>
                <Ionicons name="location-outline" size={20} color="#1976D2" />
                <TextInput
                  style={styles.glassInputText}
                  placeholder={t('whereGoing')}
                  placeholderTextColor="rgba(0,0,0,0.45)"
                  value={destination}
                  onChangeText={setDestination}
                />
              </View>

              {/* Dates */}
              <View style={styles.glassDateRow}>
                <TouchableOpacity
                  style={styles.glassDateBtn}
                  onPress={function() { setShowCheckInPicker(true); }}
                >
                  <Ionicons name="calendar-outline" size={18} color="#1976D2" />
                  <View style={styles.dateContent}>
                    <Text style={styles.dateLabel}>{t('checkIn')}</Text>
                    <Text style={styles.dateValue}>{format(checkInDate, 'MMM dd')}</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.glassDateBtn}
                  onPress={function() { setShowCheckOutPicker(true); }}
                >
                  <Ionicons name="calendar-outline" size={18} color="#1976D2" />
                  <View style={styles.dateContent}>
                    <Text style={styles.dateLabel}>{t('checkOut')}</Text>
                    <Text style={styles.dateValue}>{format(checkOutDate, 'MMM dd')}</Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Guests */}
              <TouchableOpacity
                style={styles.glassInput}
                onPress={function() { setShowGuestsModal(true); }}
              >
                <Ionicons name="people-outline" size={20} color="#1976D2" />
                <Text style={styles.glassPassText}>
                  {guests} {guests > 1 ? t('guests') : t('guest')}, {rooms} {rooms > 1 ? t('rooms') : t('room')}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#666" />
              </TouchableOpacity>

              {/* Search */}
              <TouchableOpacity
                style={[styles.searchButton, !destination && styles.searchButtonDisabled]}
                onPress={handleSearch}
                disabled={!destination}
              >
                <Ionicons name="search" size={20} color="#fff" />
                <Text style={styles.searchButtonText}>{t('searchHotels')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Hotel Deals */}
        <View style={styles.dealsSection}>
          <Text style={styles.dealsSectionTitle}>{t('hotelDealsOfDay')}</Text>
          <View style={styles.sectionAccent} />
          <Text style={styles.dealsSectionSubtitle}>{t('handpickedStays')}</Text>
          
          {loading ? (
            <HotelsRowSkeleton count={3} />
          ) : (
            hotelDeals.map(function(hotel, index) {
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.hotelCard}
                  onPress={function() { openHotelDeal(hotel); }}
                >
                  <Image source={{ uri: hotel.image }} style={styles.hotelImage} />
                  <View style={styles.saveBadge}>
                    <Text style={styles.saveBadgeText}>Save {hotel.discount}%</Text>
                  </View>
                  <View style={styles.hotelInfo}>
                    <View style={styles.hotelHeader}>
                      <View style={styles.hotelStars}>
                        {Array.from({ length: hotel.stars }).map(function(_, i) {
                          return <Ionicons key={i} name="star" size={14} color="#FFD700" />;
                        })}
                      </View>
                      <Text style={styles.hotelPartner}>{hotel.partner}</Text>
                    </View>
                    <Text style={styles.hotelName}>{hotel.name}</Text>
                    <Text style={styles.hotelLocation}>
                      <Ionicons name="location-outline" size={14} color="#666" /> {hotel.location}
                    </Text>
                    <View style={styles.priceRow}>
                      <View>
                        <Text style={styles.oldPrice}>${hotel.originalPrice}</Text>
                        <Text style={styles.newPrice}>${hotel.price}<Text style={styles.perNight}>/night</Text></Text>
                      </View>
                      <TouchableOpacity style={styles.viewDealButton}>
                        <Text style={styles.viewDealText}>View Deal</Text>
                        <Ionicons name="arrow-forward" size={16} color="#1976D2" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Popular Destinations for Hotels */}
        <View style={styles.popularSection}>
          <Text style={styles.popularTitle}>Popular Destinations</Text>
          <View style={styles.sectionAccent} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularDestinations.map(function(dest, index) {
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.destCard}
                  onPress={function() {
                    setDestination(dest.name);
                  }}
                >
                  <Image source={{ uri: dest.image }} style={styles.destImage} />
                  <View style={styles.destOverlay}>
                    <Text style={styles.destName}>{dest.name}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>

      {/* iOS Date Pickers */}
      {Platform.OS === 'ios' && showCheckInPicker && (
        <Modal visible={showCheckInPicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('checkIn')}</Text>
                <TouchableOpacity onPress={function() { setShowCheckInPicker(false); }}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={checkInDate}
                mode="date"
                display="spinner"
                minimumDate={new Date()}
                onChange={handleCheckInChange}
                style={styles.iosPicker}
              />
              <TouchableOpacity style={styles.doneButton} onPress={function() { setShowCheckInPicker(false); }}>
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS === 'ios' && showCheckOutPicker && (
        <Modal visible={showCheckOutPicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('checkOut')}</Text>
                <TouchableOpacity onPress={function() { setShowCheckOutPicker(false); }}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={checkOutDate}
                mode="date"
                display="spinner"
                minimumDate={checkInDate}
                onChange={handleCheckOutChange}
                style={styles.iosPicker}
              />
              <TouchableOpacity style={styles.doneButton} onPress={function() { setShowCheckOutPicker(false); }}>
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Date Pickers */}
      {Platform.OS === 'android' && showCheckInPicker && (
        <DateTimePicker
          value={checkInDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={handleCheckInChange}
        />
      )}

      {Platform.OS === 'android' && showCheckOutPicker && (
        <DateTimePicker
          value={checkOutDate}
          mode="date"
          display="default"
          minimumDate={checkInDate}
          onChange={handleCheckOutChange}
        />
      )}

      {/* Guests Modal */}
      <Modal visible={showGuestsModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.guestsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('guests')} & {t('rooms')}</Text>
              <TouchableOpacity onPress={function() { setShowGuestsModal(false); }}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            {/* Guests */}
            <View style={styles.guestRow}>
              <View>
                <Text style={styles.guestLabel}>Guests</Text>
                <Text style={styles.guestSubLabel}>Total travelers</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={[styles.counterButton, guests <= 1 && styles.counterButtonDisabled]}
                  onPress={function() { if (guests > 1) setGuests(guests - 1); }}
                  disabled={guests <= 1}
                >
                  <Ionicons name="remove" size={20} color={guests <= 1 ? '#ccc' : '#1976D2'} />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{guests}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={function() { setGuests(guests + 1); }}
                >
                  <Ionicons name="add" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Rooms */}
            <View style={styles.guestRow}>
              <View>
                <Text style={styles.guestLabel}>Rooms</Text>
                <Text style={styles.guestSubLabel}>Number of rooms</Text>
              </View>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={[styles.counterButton, rooms <= 1 && styles.counterButtonDisabled]}
                  onPress={function() { if (rooms > 1) setRooms(rooms - 1); }}
                  disabled={rooms <= 1}
                >
                  <Ionicons name="remove" size={20} color={rooms <= 1 ? '#ccc' : '#1976D2'} />
                </TouchableOpacity>
                <Text style={styles.counterValue}>{rooms}</Text>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={function() { setRooms(rooms + 1); }}
                >
                  <Ionicons name="add" size={20} color="#1976D2" />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.doneButton} onPress={function() { setShowGuestsModal(false); }}>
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
    fontSize: 21,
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
    paddingTop: 60,
    paddingBottom: 8,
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
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    outlineStyle: 'none',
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
  searchForm: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 52,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#1a1a1a',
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
  guestsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 16,
  },
  guestsText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#1a1a1a',
  },
  searchButton: {
    backgroundColor: '#42A5F5',
    borderRadius: 8,
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#42A5F5',
    opacity: 0.7,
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
  guestsModal: {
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
  guestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  guestLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  guestSubLabel: {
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
  dealsSection: {
    padding: 16,
    paddingTop: 40,
  },
  dealsSectionTitle: {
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
  dealsSectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    marginBottom: 16,
  },
  loader: {
    height: 200,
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
    borderRadius: 4,
  },
  saveBadgeText: {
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
  hotelStars: {
    flexDirection: 'row',
  },
  hotelPartner: {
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
  priceRow: {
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
  viewDealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1976D2',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  viewDealText: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  popularSection: {
    padding: 16,
  },
  popularTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0D47A1',
    letterSpacing: 0.3,
    marginBottom: 0,
  },
  destCard: {
    width: 140,
    height: 100,
    borderRadius: 16,
    marginRight: 12,
    overflow: 'hidden',
  },
  destImage: {
    width: '100%',
    height: '100%',
  },
  destOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
    padding: 10,
  },
  destName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomPadding: {
    height: 24,
  },
});
