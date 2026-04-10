import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  Dimensions,
  ActivityIndicator,
  Modal,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { travelpayoutsApi, AFFILIATE_CONFIG } from '../../src/api/travelpayouts';
import { t, useLanguageStore } from '../../src/i18n';

var screenWidth = Dimensions.get('window').width;
var DEST_CARD_WIDTH = (screenWidth - 48) / 2;

var TRAVEL_SERVICES = [
  {
    nameKey: 'travelInsurance',
    descKey: 'travelInsuranceDesc',
    icon: 'shield-checkmark',
    link: 'https://ektatraveling.tpm.li/alkJi45j',
    color: '#4CAF50',
  },
  {
    nameKey: 'flightCompensation',
    descKey: 'flightCompensationDesc',
    icon: 'cash',
    link: 'https://compensair.tpm.li/Hx20awEK',
    color: '#FF9800',
  },
  {
    nameKey: 'airportTransfers',
    descKey: 'airportTransfersDesc',
    icon: 'car',
    link: 'https://gettransfer.tpm.li/Eq9HCEon',
    color: '#2196F3',
  },
  {
    nameKey: 'esimDataPlans',
    descKey: 'esimDataPlansDesc',
    icon: 'wifi',
    link: 'https://airalo.tpm.li/6atKhlXF',
    color: '#9C27B0',
  },
  {
    nameKey: 'flightStatus',
    descKey: 'flightStatusDesc',
    icon: 'time',
    link: 'internal:flight-status',
    color: '#E53935',
  },
];

var PARTNERS = [
  { name: 'Aviasales', desc: 'Compare 800+ airlines', icon: 'airplane', link: 'https://aviasales.tpm.li/xnd9Kxd1' },
  { name: 'Trip.com', desc: 'Hotels & packages', icon: 'globe', link: 'https://trip.tpm.li/Rj1jLSiq' },
  { name: 'Booking.com', desc: 'Best price guarantee', icon: 'bed', link: 'https://booking.tpm.li/Kl4rYjWG' },
  { name: 'Klook', desc: 'Tours & experiences', icon: 'ticket', link: 'https://klook.tpm.li/LRNDhOO1' },
  { name: 'GetYourGuide', desc: 'Activities worldwide', icon: 'compass', link: 'https://getyourguide.tpm.li/dsBioUW6' },
  { name: 'Discover Cars', desc: 'Car rentals', icon: 'car-sport', link: 'https://discovercars.tpm.li/KVaViQVC' },
];

var LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'ar', name: 'العربية', nativeName: 'عربي', flag: '🇶🇦' },
  { code: 'zh', name: '中文', nativeName: '中国人', flag: '🇨🇳' },
];

var SOCIAL_LINKS = [
  { name: 'Instagram', icon: 'logo-instagram', url: 'https://www.instagram.com/FlyDoha_Global' },
  { name: 'Facebook', icon: 'logo-facebook', url: 'https://www.facebook.com/FlyDoha/' },
  { name: 'X', icon: 'x-logo', url: 'https://x.com/FlydohaQA' },
  { name: 'Telegram', icon: 'paper-plane', url: 'https://t.me/flydoha_travel' },
];

export default function MoreScreen() {
  var { locale, isRTL, setLocale } = useLanguageStore();
  var isZH = locale === 'zh';
  var zhSpacing = isZH ? { letterSpacing: 2 } : null;
  var scrollY = useRef(new Animated.Value(0)).current;
  var AnimatedImageBg = Animated.createAnimatedComponent(ImageBackground);
  var parallaxTranslate = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [0, -80],
    extrapolate: 'clamp',
  });
  var [destinations, setDestinations] = useState([]);
  var [loading, setLoading] = useState(true);
  var [showLanguageModal, setShowLanguageModal] = useState(false);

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
      // Handle internal navigation links
      if (url.startsWith('internal:')) {
        var route = url.replace('internal:', '/');
        router.push(route);
        return;
      }
      // Open external links in in-app browser
      router.push('/browser?url=' + encodeURIComponent(url));
    } catch (error) {
      console.error('Error opening link:', error);
    }
  }

  function handleLanguageChange(langCode) {
    setLocale(langCode);
    setShowLanguageModal(false);
  }

  var flexDirection = isRTL ? 'row-reverse' : 'row';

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

            {/* Language Selection - on the sand */}
            <View style={styles.langArea}>
              <View style={styles.langTitleRow}>
                <View style={styles.langTitleLine} />
                <Text style={styles.langTitleText}>
                  {locale === 'ar' ? 'اللغة' : locale === 'zh' ? '语言' : 'LANGUAGE'}
                </Text>
                <View style={styles.langTitleLine} />
              </View>
              <View style={styles.languageRow}>
                {LANGUAGES.map(function(lang) {
                  var isSelected = locale === lang.code;
                  return (
                    <TouchableOpacity
                      key={lang.code}
                      style={[styles.langChip, isSelected && styles.langChipSelected]}
                      onPress={function() { handleLanguageChange(lang.code); }}
                    >
                      <Text style={styles.langFlag}>{lang.flag}</Text>
                      <Text style={[styles.langChipText, isSelected && styles.langChipTextSelected]}>
                        {lang.nativeName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
          <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.7)', '#fff']}
            style={styles.heroFade}
          />
        </View>

        {/* Social Media Links - in white zone */}
        <View style={styles.socialSection}>
          <Text style={styles.socialTitle}>{locale === 'ar' ? 'تابعونا' : locale === 'zh' ? '关注我们' : 'Follow Us'}</Text>
          <View style={styles.socialRow}>
          {SOCIAL_LINKS.map(function(social, index) {
            var socialColors = ['#E1306C', '#1877F2', '#000', '#0088cc'];
            var bgColors = ['#FDE8EF', '#E7F0FD', '#F0F0F0', '#E5F4FB'];
            return (
              <TouchableOpacity
                key={index}
                style={[styles.socialButton, { backgroundColor: bgColors[index] }]}
                onPress={function() { openLink(social.url); }}
              >
                {social.icon === 'x-logo' ? (
                  <Text style={[styles.xIcon, { color: socialColors[index] }]}>X</Text>
                ) : (
                  <Ionicons name={social.icon} size={24} color={socialColors[index]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        </View>

        {/* Popular Destinations */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.textRight]}>{t('popularFlightsDoha')}</Text>
          <View style={[styles.sectionAccent, isRTL && { alignSelf: 'flex-end' }]} />
          <Text style={[styles.sectionSubtitle, isRTL && styles.textRight]}>{t('mostSearched')}</Text>
          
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
                          <Text style={styles.destPrice}>{t('from')} ${dest.price}</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
              {destinations.length % 2 !== 0 && (
                <TouchableOpacity
                  style={styles.destCard}
                  onPress={function() { openLink('https://aviasales.tpm.li/xnd9Kxd1'); }}
                >
                  <View style={styles.exploreCard}>
                    <Ionicons name="globe-outline" size={32} color="#1976D2" />
                    <Text style={styles.exploreText}>{t('seeAll')}</Text>
                    <Ionicons name="arrow-forward" size={18} color="#1976D2" />
                  </View>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Travel Services */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.textRight]}>{t('travelServices')}</Text>
          <View style={[styles.sectionAccent, isRTL && { alignSelf: 'flex-end' }]} />
          <Text style={[styles.sectionSubtitle, isRTL && styles.textRight]}>{t('essentialTools')}</Text>
          
          {TRAVEL_SERVICES.map(function(service, index) {
            return (
              <TouchableOpacity
                key={index}
                style={[styles.serviceCard, { flexDirection: flexDirection }]}
                onPress={function() { openLink(service.link); }}
              >
                <View style={[styles.serviceIcon, { backgroundColor: service.color + '20' }]}>
                  <Ionicons name={service.icon} size={24} color={service.color} />
                </View>
                <View style={styles.serviceInfo}>
                  <Text style={[styles.serviceName, isRTL && styles.textRight]}>{t(service.nameKey)}</Text>
                  <Text style={[styles.serviceDesc, isRTL && styles.textRight]}>{t(service.descKey)}</Text>
                </View>
                <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#999" />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Partner Links */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.textRight]}>{t('bookWithPartners')}</Text>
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
          <View style={styles.aboutLogoContainer}>
            <Image
              source={require('../../assets/images/flydoha-logo-white.png')}
              style={styles.aboutLogo}
              resizeMode="contain"
              tintColor="#1976D2"
            />
          </View>
          <Text style={[styles.aboutText, isRTL && styles.textRight]}>
            {t('aboutFlyDoha')}
          </Text>
          <View style={[styles.aboutStats, { flexDirection: flexDirection }]}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>800+</Text>
              <Text style={styles.statLabel}>{t('airlines')}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>1000+</Text>
              <Text style={styles.statLabel}>{t('bookingSites')}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>3</Text>
              <Text style={styles.statLabel}>{t('languages')}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2020 FlyDoha</Text>
          <Text style={styles.footerSubtext}>{t('flightsHotelsWorldwide')}</Text>
        </View>

        <View style={styles.bottomPadding} />
      </Animated.ScrollView>

      {/* Language Selection Modal */}
      <Modal visible={showLanguageModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.languageModal}>
            <View style={[styles.modalHeader, { flexDirection: flexDirection }]}>
              <Text style={styles.modalTitle}>{t('selectLanguage')}</Text>
              <TouchableOpacity onPress={function() { setShowLanguageModal(false); }}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            {LANGUAGES.map(function(lang) {
              var isSelected = locale === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[styles.languageOption, isSelected && styles.languageOptionSelected]}
                  onPress={function() { handleLanguageChange(lang.code); }}
                >
                  <Text style={styles.languageFlag}>{lang.flag}</Text>
                  <Text style={[styles.languageOptionText, isSelected && styles.languageOptionTextSelected]}>
                    {lang.name}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={24} color="#1976D2" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

var styles = StyleSheet.create({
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
  textRight: {
    textAlign: 'right',
  },
  section: {
    padding: 16,
    paddingTop: 0,
    marginTop: -12,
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
  languageButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  languageLeft: {
    alignItems: 'center',
  },
  languageText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: 12,
  },
  chooseText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  langArea: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 40,
  },
  langTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  langTitleLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  langTitleText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 3,
    marginHorizontal: 12,
  },
  langFlag: {
    fontSize: 20,
    marginRight: 8,
  },
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  langChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  langChipSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderColor: '#1976D2',
  },
  langChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },
  langChipTextSelected: {
    color: '#1976D2',
  },
  heroFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
  },
  socialSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    alignItems: 'center',
  },
  socialTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  socialButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(227, 242, 253, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(187, 222, 251, 0.5)',
  },
  xIcon: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1976D2',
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
  exploreCard: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    height: '100%',
  },
  exploreText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1976D2',
    marginVertical: 6,
  },
  destPriceTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#42A5F5',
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
    marginTop: 12,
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
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  aboutLogoContainer: {
    backgroundColor: 'transparent',
    marginBottom: 12,
  },
  aboutLogo: {
    width: 160,
    height: 68,
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    marginBottom: 16,
    textAlign: 'center',
  },
  aboutStats: {
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
    width: '100%',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  languageModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(245, 247, 250, 0.65)',
  },
  languageOptionSelected: {
    backgroundColor: 'rgba(227, 242, 253, 0.65)',
  },
  languageFlag: {
    fontSize: 28,
    marginRight: 16,
  },
  languageOptionText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  languageOptionTextSelected: {
    color: '#1976D2',
  },
});
