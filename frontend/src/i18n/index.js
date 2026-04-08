import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Translation files
var en = {
  // Common
  appName: 'FlyDoha',
  tagline: 'Your Travel Companion',
  search: 'Search',
  book: 'Book',
  bookNow: 'Book Now',
  viewDeal: 'View Deal',
  seeAll: 'See All',
  from: 'from',
  to: 'to',
  price: 'Price',
  perNight: '/night',
  perPerson: '/person',
  save: 'Save',
  discount: 'Discount',
  done: 'Done',
  close: 'Close',
  
  // Language Selection
  selectLanguage: 'Select Language',
  english: 'English',
  arabic: 'العربية',
  chinese: '中文',
  
  // Home Screen
  home: 'Home',
  quickSearch: 'Quick Search',
  fromCity: 'From (e.g., DOH)',
  toCity: 'To (e.g., DXB)',
  searchFlights: 'Search Flights',
  flightDeals: 'Flight Deals',
  hotelDeals: 'Hotel Deals',
  trustedPartners: 'Trusted Partners',
  compareFlightsHotels: 'Compare flights & hotels from 800+ airlines',
  
  // Flights Screen
  flights: 'Flights',
  searchFlightsTitle: 'Search Flights',
  compare800Airlines: 'Compare 800+ airlines worldwide',
  roundTrip: 'Round Trip',
  oneWay: 'One Way',
  fromIATA: 'From (IATA)',
  toIATA: 'To (IATA)',
  depart: 'Depart',
  return: 'Return',
  passengers: 'Passengers',
  passenger: 'Passenger',
  adults: 'Adults',
  adultsAge: '12+ years',
  children: 'Children',
  childrenAge: '2-11 years',
  infants: 'Infants',
  infantsAge: 'Under 2 years',
  flightsFound: 'Flights Found',
  searching: 'Searching...',
  noFlightsFound: 'No flights found for this route',
  tryDifferentDates: 'Try different dates or destinations',
  todaysFlightDeals: "Today's Flight Deals",
  direct: 'Direct',
  stop: 'stop',
  stops: 'stops',
  selectDepartureDate: 'Select Departure Date',
  selectReturnDate: 'Select Return Date',
  
  // Hotels Screen
  hotels: 'Hotels',
  findHotels: 'Find Hotels',
  bestRatesAgoda: 'Best rates from Agoda & more',
  bestHotelRates: 'Best hotel rates from Agoda & more',
  whereGoing: 'Where are you going?',
  checkIn: 'Check-in',
  checkOut: 'Check-out',
  guests: 'Guests',
  guest: 'Guest',
  rooms: 'Rooms',
  room: 'Room',
  guestsRooms: 'Guests & Rooms',
  totalTravelers: 'Total travelers',
  numberOfRooms: 'Number of rooms',
  searchHotels: 'Search Hotels',
  whereGoing: 'Where are you going?',
  checkIn: 'Check-in',
  checkOut: 'Check-out',
  guest: 'Guest',
  guests: 'Guests',
  room: 'Room',
  rooms: 'Rooms',
  roundTrip: 'Round Trip',
  oneWay: 'One Way',
  fromIATA: 'From (IATA)',
  toIATA: 'To (IATA)',
  depart: 'Depart',
  return: 'Return',
  passenger: 'Passenger',
  passengers: 'Passengers',
  compare800Airlines: 'Compare 800+ airlines worldwide',
  exclusiveOffers: 'Exclusive offers from trusted partners',
  flightsHotelsWorldwide: 'Flights & Hotels Worldwide',
  compareFlightsHotels: 'Save with top booking platforms',
  hotelDealsOfDay: 'Hotel Deals of the Day',
  handpickedStays: 'Handpicked luxury stays at unbeatable prices',
  popularDestinations: 'Popular Destinations',
  
  // Deals Screen
  deals: 'Deals',
  todaysTopDeals: "Today's Top Deals",
  exclusiveOffers: 'Exclusive offers from trusted partners',
  packages: 'Packages',
  flightDealsOfDay: 'Flight Deals of the Day',
  bestPricesWorldwide: 'Best prices worldwide — updated every 6 hours',
  hotelDealsOfDayTitle: 'Hotel Deals of the Day',
  flightHotelPackages: 'Flight + Hotel Packages',
  allInOneBundles: 'All-in-one travel bundles at the best value',
  pricesFromPartners: 'Prices from trusted partners',
  
  // More Screen
  more: 'More',
  popularFlightsDoha: 'Popular Flights from Doha',
  mostSearched: 'Most searched destinations',
  travelServices: 'Travel Services',
  essentialTools: 'Essential tools for a worry-free trip',
  travelInsurance: 'Travel Insurance',
  travelInsuranceDesc: 'Comprehensive travel protection worldwide',
  flightCompensation: 'Flight Compensation',
  flightCompensationDesc: 'Get up to €600 for delayed/cancelled flights',
  airportTransfers: 'Airport Transfers',
  airportTransfersDesc: 'Book reliable rides in 150+ countries',
  esimDataPlans: 'eSIM Data Plans',
  esimDataPlansDesc: 'Stay connected in 200+ countries',
  flightStatus: 'Flight Status',
  flightStatusDesc: 'Live cancellations & delays at Gulf airports',
  bookWithPartners: 'Book with Partners',
  aboutFlyDoha: 'FlyDoha is a global flight and hotel comparison platform headquartered in Doha, Qatar. With deep expertise in the Gulf region and connections to over 800 airlines worldwide, we help travelers everywhere find the best airfares and hotel rates.',
  airlines: 'Airlines',
  bookingSites: 'Booking Sites',
  languages: 'Languages',
  flightsHotelsWorldwide: 'Flights & Hotels Worldwide',
  language: 'Language',
  settings: 'Settings',
};

var ar = {
  // Common
  appName: 'فلاي دوحة',
  tagline: 'رفيقك في السفر',
  search: 'بحث',
  book: 'حجز',
  bookNow: 'احجز الآن',
  viewDeal: 'عرض العرض',
  seeAll: 'عرض الكل',
  from: 'من',
  to: 'إلى',
  price: 'السعر',
  perNight: '/ليلة',
  perPerson: '/شخص',
  save: 'وفر',
  discount: 'خصم',
  done: 'تم',
  close: 'إغلاق',
  
  // Language Selection
  selectLanguage: 'اختر اللغة',
  english: 'English',
  arabic: 'العربية',
  chinese: '中文',
  
  // Home Screen
  home: 'الرئيسية',
  quickSearch: 'بحث سريع',
  fromCity: 'من (مثال: DOH)',
  toCity: 'إلى (مثال: DXB)',
  searchFlights: 'بحث عن رحلات',
  flightDeals: 'عروض الطيران',
  hotelDeals: 'عروض الفنادق',
  trustedPartners: 'شركاؤنا الموثوقون',
  compareFlightsHotels: 'قارن الرحلات والفنادق من أكثر من 800 شركة طيران',
  
  // Flights Screen
  flights: 'الرحلات',
  searchFlightsTitle: 'بحث عن رحلات',
  compare800Airlines: 'قارن أكثر من 800 شركة طيران حول العالم',
  roundTrip: 'ذهاب وعودة',
  oneWay: 'ذهاب فقط',
  fromIATA: 'من (IATA)',
  toIATA: 'إلى (IATA)',
  depart: 'المغادرة',
  return: 'العودة',
  passengers: 'المسافرون',
  passenger: 'مسافر',
  adults: 'البالغون',
  adultsAge: '+12 سنة',
  children: 'الأطفال',
  childrenAge: '2-11 سنة',
  infants: 'الرضع',
  infantsAge: 'أقل من سنتين',
  flightsFound: 'رحلات متاحة',
  searching: 'جاري البحث...',
  noFlightsFound: 'لم يتم العثور على رحلات لهذا المسار',
  tryDifferentDates: 'جرب تواريخ أو وجهات مختلفة',
  todaysFlightDeals: 'عروض الطيران اليوم',
  direct: 'مباشر',
  stop: 'توقف',
  stops: 'توقفات',
  selectDepartureDate: 'اختر تاريخ المغادرة',
  selectReturnDate: 'اختر تاريخ العودة',
  
  // Hotels Screen
  hotels: 'الفنادق',
  findHotels: 'ابحث عن فنادق',
  bestRatesAgoda: 'أفضل الأسعار من أجودا وغيرها',
  bestHotelRates: 'أفضل أسعار الفنادق من أجودا وغيرها',
  whereGoing: 'إلى أين تريد الذهاب؟',
  checkIn: 'تسجيل الدخول',
  checkOut: 'تسجيل الخروج',
  guests: 'الضيوف',
  guest: 'ضيف',
  rooms: 'الغرف',
  room: 'غرفة',
  guestsRooms: 'الضيوف والغرف',
  totalTravelers: 'إجمالي المسافرين',
  numberOfRooms: 'عدد الغرف',
  searchHotels: 'بحث عن فنادق',
  whereGoing: 'إلى أين أنت ذاهب؟',
  checkIn: 'تسجيل الوصول',
  checkOut: 'تسجيل المغادرة',
  guest: 'ضيف',
  guests: 'ضيوف',
  room: 'غرفة',
  rooms: 'غرف',
  roundTrip: 'ذهاب وعودة',
  oneWay: 'ذهاب فقط',
  fromIATA: 'من (IATA)',
  toIATA: 'إلى (IATA)',
  depart: 'المغادرة',
  return: 'العودة',
  passenger: 'مسافر',
  passengers: 'مسافرين',
  compare800Airlines: 'قارن بين أكثر من 800 شركة طيران',
  exclusiveOffers: 'عروض حصرية من شركاء موثوقين',
  flightsHotelsWorldwide: 'رحلات وفنادق حول العالم',
  compareFlightsHotels: 'وفّر مع أفضل منصات الحجز',
  hotelDealsOfDay: 'عروض الفنادق اليوم',
  handpickedStays: 'إقامات فاخرة مختارة بأسعار لا تُقاوم',
  popularDestinations: 'الوجهات الشائعة',
  
  // Deals Screen
  deals: 'العروض',
  todaysTopDeals: 'أفضل عروض اليوم',
  exclusiveOffers: 'عروض حصرية من شركاء موثوقين',
  packages: 'الباقات',
  flightDealsOfDay: 'عروض الطيران اليوم',
  bestPricesWorldwide: 'أفضل الأسعار عالمياً — يتم التحديث كل 6 ساعات',
  hotelDealsOfDayTitle: 'عروض الفنادق اليوم',
  flightHotelPackages: 'باقات طيران + فندق',
  allInOneBundles: 'باقات سفر متكاملة بأفضل قيمة',
  pricesFromPartners: 'أسعار من شركاء موثوقين',
  
  // More Screen
  more: 'المزيد',
  popularFlightsDoha: 'رحلات شائعة من الدوحة',
  mostSearched: 'الوجهات الأكثر بحثاً',
  travelServices: 'خدمات السفر',
  essentialTools: 'أدوات أساسية لرحلة خالية من القلق',
  travelInsurance: 'تأمين السفر',
  travelInsuranceDesc: 'حماية سفر شاملة حول العالم',
  flightCompensation: 'تعويض الرحلات',
  flightCompensationDesc: 'احصل على حتى 600€ للرحلات المتأخرة/الملغاة',
  airportTransfers: 'التوصيل من المطار',
  airportTransfersDesc: 'احجز رحلات موثوقة في أكثر من 150 دولة',
  esimDataPlans: 'باقات eSIM',
  esimDataPlansDesc: 'ابق متصلاً في أكثر من 200 دولة',
  flightStatus: 'حالة الرحلة',
  flightStatusDesc: 'إلغاءات وتأخيرات مباشرة في مطارات الخليج',
  bookWithPartners: 'احجز مع شركائنا',
  aboutFlyDoha: 'فلاي دوحة هي منصة عالمية لمقارنة الرحلات والفنادق مقرها في الدوحة، قطر. بخبرة عميقة في منطقة الخليج واتصالات مع أكثر من 800 شركة طيران حول العالم، نساعد المسافرين في كل مكان للعثور على أفضل أسعار الطيران والفنادق.',
  airlines: 'شركة طيران',
  bookingSites: 'موقع حجز',
  languages: 'اللغات',
  flightsHotelsWorldwide: 'رحلات وفنادق حول العالم',
  language: 'اللغة',
  settings: 'الإعدادات',
};

var zh = {
  // Common
  appName: 'FlyDoha',
  tagline: '您的旅行伙伴',
  search: '搜索',
  book: '预订',
  bookNow: '立即预订',
  viewDeal: '查看优惠',
  seeAll: '查看全部',
  from: '从',
  to: '到',
  price: '价格',
  perNight: '/晚',
  perPerson: '/人',
  save: '节省',
  discount: '折扣',
  done: '完成',
  close: '关闭',
  
  // Language Selection
  selectLanguage: '选择语言',
  english: 'English',
  arabic: 'العربية',
  chinese: '中文',
  
  // Home Screen
  home: '首页',
  quickSearch: '快速搜索',
  fromCity: '出发地 (如: DOH)',
  toCity: '目的地 (如: DXB)',
  searchFlights: '搜索航班',
  flightDeals: '机票优惠',
  hotelDeals: '酒店优惠',
  trustedPartners: '可信赖的合作伙伴',
  compareFlightsHotels: '比较800+航空公司的航班和酒店',
  
  // Flights Screen
  flights: '航班',
  searchFlightsTitle: '搜索航班',
  compare800Airlines: '比较全球800+航空公司',
  roundTrip: '往返',
  oneWay: '单程',
  fromIATA: '出发地 (IATA)',
  toIATA: '目的地 (IATA)',
  depart: '出发',
  return: '返回',
  passengers: '乘客',
  passenger: '乘客',
  adults: '成人',
  adultsAge: '12岁以上',
  children: '儿童',
  childrenAge: '2-11岁',
  infants: '婴儿',
  infantsAge: '2岁以下',
  flightsFound: '个航班',
  searching: '搜索中...',
  noFlightsFound: '未找到该航线的航班',
  tryDifferentDates: '请尝试其他日期或目的地',
  todaysFlightDeals: '今日机票优惠',
  direct: '直飞',
  stop: '经停',
  stops: '经停',
  selectDepartureDate: '选择出发日期',
  selectReturnDate: '选择返回日期',
  
  // Hotels Screen
  hotels: '酒店',
  findHotels: '查找酒店',
  bestRatesAgoda: '来自Agoda等平台的最优价格',
  bestHotelRates: '来自Agoda等平台的最优酒店价格',
  whereGoing: '您要去哪里？',
  checkIn: '入住',
  checkOut: '退房',
  guests: '客人',
  guest: '客人',
  rooms: '房间',
  room: '房间',
  guestsRooms: '客人和房间',
  totalTravelers: '总旅客数',
  numberOfRooms: '房间数量',
  searchHotels: '搜索酒店',
  whereGoing: '你要去哪里？',
  checkIn: '入住',
  checkOut: '退房',
  guest: '客人',
  guests: '客人',
  room: '房间',
  rooms: '房间',
  roundTrip: '往返',
  oneWay: '单程',
  fromIATA: '出发 (IATA)',
  toIATA: '到达 (IATA)',
  depart: '出发',
  return: '返回',
  passenger: '乘客',
  passengers: '乘客',
  compare800Airlines: '比较800+家航空公司',
  exclusiveOffers: '来自可信合作伙伴的独家优惠',
  flightsHotelsWorldwide: '全球航班与酒店',
  compareFlightsHotels: '在顶级预订平台上节省开支',
  hotelDealsOfDay: '今日酒店优惠',
  handpickedStays: '精选豪华住宿，价格无与伦比',
  popularDestinations: '热门目的地',
  
  // Deals Screen
  deals: '优惠',
  todaysTopDeals: '今日最佳优惠',
  exclusiveOffers: '来自可信赖合作伙伴的独家优惠',
  packages: '套餐',
  flightDealsOfDay: '今日机票优惠',
  bestPricesWorldwide: '全球最优价格 — 每6小时更新',
  hotelDealsOfDayTitle: '今日酒店优惠',
  flightHotelPackages: '机票+酒店套餐',
  allInOneBundles: '一站式旅行套餐，超值之选',
  pricesFromPartners: '来自可信赖合作伙伴的价格',
  
  // More Screen
  more: '更多',
  popularFlightsDoha: '多哈热门航班',
  mostSearched: '最受欢迎的目的地',
  travelServices: '旅行服务',
  essentialTools: '无忧旅行的必备工具',
  travelInsurance: '旅行保险',
  travelInsuranceDesc: '全球综合旅行保障',
  flightCompensation: '航班赔偿',
  flightCompensationDesc: '延误/取消航班最高可获€600赔偿',
  airportTransfers: '机场接送',
  airportTransfersDesc: '在150+国家预订可靠接送服务',
  esimDataPlans: 'eSIM流量套餐',
  esimDataPlansDesc: '在200+国家保持连接',
  flightStatus: '航班状态',
  flightStatusDesc: '海湾机场实时取消和延误信息',
  bookWithPartners: '合作伙伴预订',
  aboutFlyDoha: 'FlyDoha是一个全球航班和酒店比价平台，总部位于卡塔尔多哈。凭借在海湾地区的深厚专业知识以及与全球800多家航空公司的合作，我们帮助世界各地的旅客找到最优惠的机票和酒店价格。',
  airlines: '航空公司',
  bookingSites: '预订网站',
  languages: '语言',
  flightsHotelsWorldwide: '全球航班和酒店',
  language: '语言',
  settings: '设置',
};

// Create i18n instance
var i18n = new I18n({
  en: en,
  ar: ar,
  zh: zh,
});

// Set default locale
i18n.defaultLocale = 'en';
i18n.enableFallback = true;

// Language store
export var useLanguageStore = create(function(set, get) {
  return {
    locale: 'en',
    isRTL: false,
    
    setLocale: async function(locale) {
      i18n.locale = locale;
      var isRTL = locale === 'ar';
      set({ locale: locale, isRTL: isRTL });
      try {
        await AsyncStorage.setItem('app_locale', locale);
      } catch (e) {
        console.error('Error saving locale:', e);
      }
    },
    
    loadSavedLocale: async function() {
      try {
        var savedLocale = await AsyncStorage.getItem('app_locale');
        if (savedLocale && (savedLocale === 'en' || savedLocale === 'ar' || savedLocale === 'zh')) {
          i18n.locale = savedLocale;
          var isRTL = savedLocale === 'ar';
          set({ locale: savedLocale, isRTL: isRTL });
        } else {
          // Try to detect device locale
          var deviceLocale = Localization.locale.split('-')[0];
          if (deviceLocale === 'ar' || deviceLocale === 'zh') {
            i18n.locale = deviceLocale;
            set({ locale: deviceLocale, isRTL: deviceLocale === 'ar' });
          }
        }
      } catch (e) {
        console.error('Error loading locale:', e);
      }
    },
  };
});

export function t(key) {
  return i18n.t(key);
}

export default i18n;
