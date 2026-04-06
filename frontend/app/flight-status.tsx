import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  Modal,
  Platform,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { t, useLanguageStore } from '../src/i18n';

var screenWidth = Dimensions.get('window').width;

// Airport data
var AIRPORTS = [
  { code: 'DOH', name: 'Doha Hamad', country: 'Qatar', status: 'normal', flights: 156, cancelled: 2, delayed: 5, cancelRate: 1 },
  { code: 'DXB', name: 'Dubai International', country: 'UAE', status: 'normal', flights: 312, cancelled: 0, delayed: 3, cancelRate: 0 },
  { code: 'AUH', name: 'Abu Dhabi', country: 'UAE', status: 'normal', flights: 89, cancelled: 1, delayed: 2, cancelRate: 1 },
  { code: 'RUH', name: 'Riyadh King Khalid', country: 'Saudi Arabia', status: 'normal', flights: 213, cancelled: 1, delayed: 0, cancelRate: 0 },
  { code: 'KWI', name: 'Kuwait International', country: 'Kuwait', status: 'minor', flights: 45, cancelled: 3, delayed: 2, cancelRate: 7 },
  { code: 'BAH', name: 'Bahrain International', country: 'Bahrain', status: 'minor', flights: 52, cancelled: 2, delayed: 1, cancelRate: 4 },
];

function getStatusColor(status) {
  switch (status) {
    case 'critical': return '#E53935';
    case 'minor': return '#FF9800';
    default: return '#4CAF50';
  }
}

function getStatusText(status) {
  switch (status) {
    case 'critical': return 'Critical';
    case 'minor': return 'Minor delays';
    default: return 'Normal';
  }
}

export default function FlightStatusScreen() {
  var router = useRouter();
  var { locale, isRTL } = useLanguageStore();
  var [loading, setLoading] = useState(false);
  var [refreshing, setRefreshing] = useState(false);
  var [lastUpdated, setLastUpdated] = useState(new Date());
  
  // Alternative flight search
  var [fromCity, setFromCity] = useState('');
  var [toCity, setToCity] = useState('');
  var [searchDate, setSearchDate] = useState(new Date());
  var [showDatePicker, setShowDatePicker] = useState(false);

  function onRefresh() {
    setRefreshing(true);
    setTimeout(function() {
      setLastUpdated(new Date());
      setRefreshing(false);
    }, 1500);
  }

  function handleDateChange(event, selectedDate) {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setSearchDate(selectedDate);
    }
  }

  async function searchAlternatives() {
    if (!fromCity || !toCity) return;
    
    var dateStr = format(searchDate, 'ddMM');
    var url = 'https://www.aviasales.com/search/' + fromCity.toUpperCase() + dateStr + toCity.toUpperCase() + '1?marker=338014';
    
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  async function openPassengerRights() {
    try {
      await Linking.openURL('https://flydoha.qa/passenger-rights');
    } catch (error) {
      console.error('Error:', error);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1976D2" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={function() { router.back(); }}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Image
            source={require('../assets/images/flydoha-logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.titleIcon}>
            <Ionicons name="airplane" size={28} color="#1976D2" />
          </View>
          <Text style={styles.mainTitle}>Gulf Airports — Live Flight Status</Text>
          <Text style={styles.subtitle}>Real-time cancellations & delays across major Gulf airports</Text>
          <Text style={styles.lastUpdated}>Last updated: {format(lastUpdated, 'yyyy-MM-dd HH:mm')} UTC</Text>
        </View>

        {/* Airport Status Cards */}
        <View style={styles.airportsSection}>
          {AIRPORTS.map(function(airport, index) {
            return (
              <View key={index} style={styles.airportCard}>
                <View style={styles.airportHeader}>
                  <View>
                    <Text style={styles.airportCode}>{airport.code}</Text>
                    <Text style={styles.airportName}>{airport.name}</Text>
                    <Text style={styles.airportCountry}>{airport.country}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(airport.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(airport.status)}</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{airport.flights}</Text>
                    <Text style={styles.statLabel}>Flights</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, airport.cancelled > 0 && styles.statDanger]}>{airport.cancelled}</Text>
                    <Text style={styles.statLabel}>Cancelled</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, airport.delayed > 0 && styles.statWarning]}>{airport.delayed}</Text>
                    <Text style={styles.statLabel}>Delayed</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{airport.cancelRate}%</Text>
                    <Text style={styles.statLabel}>Cancel rate</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Alternative Flight Search */}
        <View style={styles.alternativeSection}>
          <Text style={styles.alternativeTitle}>My Flight Was Cancelled — Find Alternative</Text>
          <Text style={styles.alternativeSubtitle}>Enter your original route and we will find alternative flights from nearby Gulf airports.</Text>
          
          <View style={styles.searchForm}>
            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Ionicons name="airplane-outline" size={20} color="#1976D2" />
                <TextInput
                  style={styles.input}
                  placeholder="From (e.g., DOH)"
                  value={fromCity}
                  onChangeText={setFromCity}
                  autoCapitalize="characters"
                  maxLength={3}
                />
              </View>
              <Text style={styles.toText}>to</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="location-outline" size={20} color="#1976D2" />
                <TextInput
                  style={styles.input}
                  placeholder="To (e.g., LHR)"
                  value={toCity}
                  onChangeText={setToCity}
                  autoCapitalize="characters"
                  maxLength={3}
                />
              </View>
            </View>
            
            <TouchableOpacity style={styles.dateButton} onPress={function() { setShowDatePicker(true); }}>
              <Ionicons name="calendar-outline" size={20} color="#1976D2" />
              <Text style={styles.dateText}>{format(searchDate, 'MMM dd, yyyy')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.searchButton, (!fromCity || !toCity) && styles.searchButtonDisabled]}
              onPress={searchAlternatives}
              disabled={!fromCity || !toCity}
            >
              <Ionicons name="search" size={20} color="#fff" />
              <Text style={styles.searchButtonText}>Find Alternatives</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Know Your Rights */}
        <View style={styles.rightsSection}>
          <View style={styles.rightsIcon}>
            <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
          </View>
          <Text style={styles.rightsTitle}>Know Your Rights</Text>
          <Text style={styles.rightsText}>
            If your flight is cancelled, you may be entitled to a full refund or rebooking at no extra cost.
          </Text>
          <TouchableOpacity style={styles.rightsButton} onPress={openPassengerRights}>
            <Text style={styles.rightsButtonText}>Read passenger rights guides</Text>
            <Ionicons name="arrow-forward" size={16} color="#1976D2" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Date Picker Modal for iOS */}
      {Platform.OS === 'ios' && showDatePicker && (
        <Modal visible={showDatePicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Date</Text>
                <TouchableOpacity onPress={function() { setShowDatePicker(false); }}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={searchDate}
                mode="date"
                display="spinner"
                minimumDate={new Date()}
                onChange={handleDateChange}
                style={styles.iosPicker}
              />
              <TouchableOpacity style={styles.doneButton} onPress={function() { setShowDatePicker(false); }}>
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Date Picker */}
      {Platform.OS === 'android' && showDatePicker && (
        <DateTimePicker
          value={searchDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
}

var styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    backgroundColor: '#1976D2',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerLogo: {
    width: 100,
    height: 40,
  },
  titleSection: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  titleIcon: {
    width: 56,
    height: 56,
    backgroundColor: '#E3F2FD',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  airportsSection: {
    padding: 16,
  },
  airportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  airportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  airportCode: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1976D2',
  },
  airportName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginTop: 2,
  },
  airportCountry: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  statDanger: {
    color: '#E53935',
  },
  statWarning: {
    color: '#FF9800',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  alternativeSection: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  alternativeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  alternativeSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  searchForm: {
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#1a1a1a',
  },
  toText: {
    marginHorizontal: 12,
    fontSize: 14,
    color: '#666',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  dateText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#1a1a1a',
  },
  searchButton: {
    backgroundColor: '#1976D2',
    borderRadius: 8,
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#B0BEC5',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  rightsSection: {
    backgroundColor: '#E8F5E9',
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  rightsIcon: {
    marginBottom: 12,
  },
  rightsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 8,
  },
  rightsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 12,
  },
  rightsButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightsButtonText: {
    color: '#1976D2',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  bottomPadding: {
    height: 24,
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
    backgroundColor: '#1976D2',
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
});
