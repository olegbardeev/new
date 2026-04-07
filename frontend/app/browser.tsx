import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  SafeAreaView,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function BrowserScreen() {
  var router = useRouter();
  var params = useLocalSearchParams();
  var url = (params.url || 'https://aviasales.com') as string;
  var [canGoBack, setCanGoBack] = useState(false);
  var [currentUrl, setCurrentUrl] = useState(url);

  function handleClose() {
    router.back();
  }

  function getDomain(rawUrl: string) {
    try {
      var u = new URL(rawUrl);
      return u.hostname.replace('www.', '');
    } catch (e) {
      return 'partner site';
    }
  }

  function getPartnerName(rawUrl: string) {
    var domain = getDomain(rawUrl);
    if (domain.includes('aviasales')) return 'Aviasales';
    if (domain.includes('agoda')) return 'Agoda';
    if (domain.includes('trip.')) return 'Trip.com';
    if (domain.includes('booking')) return 'Booking.com';
    return domain;
  }

  function openPartnerSite() {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank');
    } else {
      Linking.openURL(url);
    }
  }

  var partnerName = getPartnerName(url);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top navigation bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleClose} style={styles.topBtn}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.urlBox}>
          <Ionicons name="lock-closed" size={12} color="#4CAF50" />
          <Text style={styles.urlText} numberOfLines={1}>{getDomain(url)}</Text>
        </View>
        <TouchableOpacity onPress={openPartnerSite} style={styles.topBtn}>
          <Ionicons name="open-outline" size={22} color="#1976D2" />
        </TouchableOpacity>
      </View>

      {/* Main redirect content */}
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="globe-outline" size={52} color="#1976D2" />
        </View>

        <Text style={styles.partnerName}>{partnerName}</Text>

        <Text style={styles.infoText}>
          Compare prices and complete your booking on our partner site.
        </Text>

        <TouchableOpacity style={styles.openBtn} onPress={openPartnerSite}>
          <Ionicons name="open-outline" size={20} color="#fff" />
          <Text style={styles.openBtnText}>Open {partnerName}</Text>
        </TouchableOpacity>

        <Text style={styles.noteText}>
          Return here anytime using the footer below.
        </Text>

        {/* Trusted Partners Badge */}
        <View style={styles.trustBadge}>
          <Ionicons name="shield-checkmark" size={16} color="#4CAF50" />
          <Text style={styles.trustText}>Verified FlyDoha Partner</Text>
        </View>
      </View>

      {/* FlyDoha Footer */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={handleClose} style={styles.footerBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
          <Text style={styles.footerBtnLabel}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleClose} style={styles.footerCenter}>
          <Image
            source={require('../assets/images/flydoha-logo-clean.png')}
            style={styles.footerLogo}
            resizeMode="contain"
          />
          <Text style={styles.footerBrand}>FlyDoha</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleClose} style={styles.footerBtn}>
          <Ionicons name="home" size={22} color="#fff" />
          <Text style={styles.footerBtnLabel}>Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

var styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#999',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  topBtn: {
    padding: 8,
    borderRadius: 8,
  },
  urlBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eee',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginHorizontal: 8,
  },
  urlText: {
    fontSize: 13,
    color: '#555',
    marginLeft: 6,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  partnerName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1976D2',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  openBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 10,
  },
  noteText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9f0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  trustText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1976D2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  footerBtn: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    minWidth: 60,
  },
  footerBtnLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
  footerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerLogo: {
    width: 36,
    height: 36,
  },
  footerBrand: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
});
