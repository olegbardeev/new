import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { travelpayoutsApi, AFFILIATE_CONFIG } from '../../src/api/travelpayouts';

var screenWidth = Dimensions.get('window').width;
var DEST_CARD_WIDTH = (screenWidth - 48) / 2;

var TRAVEL_SERVICES = [
  {
    name: 'Travel Insurance',
    description: 'Comprehensive travel protection worldwide',
    icon: 'shield-checkmark',
    link: 'https://ektatraveling.tpm.li/alkJi45j',
    color: '#4CAF50',
  },
  {
    name: 'Flight Compensation',
    description: 'Get up to €600 for delayed/cancelled flights',
    icon: 'cash',
    link: 'https://compensair.tpm.li/Hx20awEK',
    color: '#FF9800',
  },
  {
    name: 'Airport Transfers',
    description: 'Book reliable rides in 150+ countries',
    icon: 'car',
    link: 'https://gettransfer.tpm.li/Eq9HCEon',
    color: '#2196F3',
  },
  {
    name: 'eSIM Data Plans',
    description: 'Stay connected in 200+ countries',
    icon: 'wifi',
    link: 'https://airalo.tpm.li/6atKhlXF',
    color: '#9C27B0',
  },
];

var PARTNERS = [
  { name: 'Aviasales', desc: 'Compare 800+ airlines', icon: 'airplane', link: 'https://aviasales.tpm.li/xnd9Kxd1' },
  { name: 'Trip.com', desc: 'Hotels & packages', icon: 'globe', link: 'https://trip.tpm.li/Rj1jLSiq' },
  { name: 'Booking.com', desc: 'Best price guarantee', icon: 'bed', link: 'https://booking.tpm.li/Kl4rYjWG' },
  { name: 'Klook', desc: 'Tours & experiences', icon: 'ticket', link: 'https://klook.tpm.li/LRNDhOO1' },
  { name: 'GetYourGuide', desc: 'Activities worldwide', icon: 'compass', link: 'https://getyourguide.tpm.li/dsBioUW6' },
  { name: 'Discover Cars', desc: 'Car rentals', icon: 'car-sport', link: 'https://discovercars.tpm.li/abc123' },
];

export default function MoreScreen() {
  var [destinations, setDestinations] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function loadDataEffect() {
    loadDestinations();
  }, []);

  async function loadDestinations() {
    try {
      setLoading(true);
      var data = await travelpayoutsApi.getPopularDestinations();
      setDestinations(data);
    } catch (error) {
      console.error('Error loading destinations:', error);
    } finally {
      setLoading(false);
    }
  }

  async function openLink(url) {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>More</Text>
        </View>

        {/* Popular Destinations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Flights from Doha</Text>
          <Text style={styles.sectionSubtitle}>Most searched destinations</Text>
          
          {loading ? (
            <ActivityIndicator size="large" color="#1976D2" style={styles.loader} />
          ) : (
            <View style={styles.destinationsGrid}>
              {destinations.map(function(dest, index) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.destCard}
                    onPress={function() { openLink(dest.link); }}
                  >
                    <Image source={{ uri: dest.image }} style={styles.destImage} />
                    <View style={styles.destOverlay}>
                      <Text style={styles.destCity}>{dest.city}</Text>
                      <Text style={styles.destCountry}>{dest.country}</Text>
                      {dest.price && (
                        <View style={styles.destPriceTag}>
                          <Text style={styles.destPrice}>from ${dest.price}</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Travel Services */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travel Services</Text>
          <Text style={styles.sectionSubtitle}>Essential tools for a worry-free trip</Text>
          
          {TRAVEL_SERVICES.map(function(service, index) {
            return (
              <TouchableOpacity
                key={index}
                style={styles.serviceCard}
                onPress={function() { openLink(service.link); }}
              >
                <View style={[styles.serviceIcon, { backgroundColor: service.color + '20' }]}>
                  <Ionicons name={service.icon} size={24} color={service.color} />
                </View>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDesc}>{service.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Partner Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Book with Partners</Text>
          <View style={styles.partnersGrid}>
            {PARTNERS.map(function(partner, index) {
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.partnerCard}
                  onPress={function() { openLink(partner.link); }}
                >
                  <View style={styles.partnerIconContainer}>
                    <Ionicons name={partner.icon} size={24} color="#1976D2" />
                  </View>
                  <Text style={styles.partnerName}>{partner.name}</Text>
                  <Text style={styles.partnerDesc}>{partner.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* About Section */}
        <View style={styles.aboutSection}>
          <View style={styles.aboutHeader}>
            <Ionicons name="airplane" size={32} color="#1976D2" />
            <Text style={styles.aboutTitle}>FlyDoha</Text>
          </View>
          <Text style={styles.aboutText}>
            FlyDoha is a global flight and hotel comparison platform headquartered in Doha, Qatar. 
            With deep expertise in the Gulf region and connections to over 800 airlines worldwide, 
            we help travelers everywhere find the best airfares and hotel rates.
          </Text>
          <View style={styles.aboutStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>800+</Text>
              <Text style={styles.statLabel}>Airlines</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>1000+</Text>
              <Text style={styles.statLabel}>Booking Sites</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>3</Text>
              <Text style={styles.statLabel}>Languages</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 FlyDoha</Text>
          <Text style={styles.footerSubtext}>Flights & Hotels Worldwide</Text>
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
  header: {
    backgroundColor: '#1976D2',
    padding: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    marginBottom: 16,
  },
  loader: {
    height: 200,
  },
  destinationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  destCard: {
    width: DEST_CARD_WIDTH,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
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
    backgroundColor: 'rgba(0,0,0,0.35)',
    padding: 12,
    justifyContent: 'flex-end',
  },
  destCity: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  destCountry: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  destPriceTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#1976D2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  destPrice: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  serviceDesc: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  partnersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  partnerCard: {
    width: (screenWidth - 48) / 3,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  partnerIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#E3F2FD',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  partnerName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  partnerDesc: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 2,
  },
  aboutSection: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  aboutTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1976D2',
    marginLeft: 10,
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    marginBottom: 16,
  },
  aboutStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1976D2',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    padding: 24,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  bottomPadding: {
    height: 24,
  },
});
