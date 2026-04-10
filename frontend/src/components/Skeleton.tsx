import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

function SkeletonPulse({ style }: { style?: any }) {
  var opacity = useSharedValue(0.3);

  useEffect(function () {
    opacity.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true);
  }, []);

  var animStyle = useAnimatedStyle(function () {
    return { opacity: opacity.value };
  });

  return <Animated.View style={[styles.pulse, style, animStyle]} />;
}

export function DealCardSkeleton() {
  return (
    <View style={styles.dealCard}>
      <SkeletonPulse style={styles.dealImage} />
      <View style={styles.dealInfo}>
        <SkeletonPulse style={styles.textLine} />
        <SkeletonPulse style={styles.textLineShort} />
        <SkeletonPulse style={styles.priceLine} />
      </View>
    </View>
  );
}

export function HotelCardSkeleton() {
  return (
    <View style={styles.hotelCard}>
      <SkeletonPulse style={styles.hotelImage} />
      <View style={styles.hotelInfo}>
        <SkeletonPulse style={styles.textLine} />
        <SkeletonPulse style={styles.textLineShort} />
        <View style={styles.priceRow}>
          <SkeletonPulse style={styles.priceSmall} />
          <SkeletonPulse style={styles.priceLine} />
        </View>
      </View>
    </View>
  );
}

export function DestinationCardSkeleton() {
  return (
    <View style={styles.destCard}>
      <SkeletonPulse style={styles.destImage} />
      <SkeletonPulse style={styles.destText} />
    </View>
  );
}

export function DealsRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }).map(function (_, i) {
        return <DealCardSkeleton key={i} />;
      })}
    </View>
  );
}

export function HotelsRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }).map(function (_, i) {
        return <HotelCardSkeleton key={i} />;
      })}
    </View>
  );
}

var styles = StyleSheet.create({
  pulse: {
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
  },
  dealCard: {
    width: 200,
    marginRight: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  dealImage: {
    width: '100%',
    height: 120,
    borderRadius: 0,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  dealInfo: {
    padding: 10,
    gap: 6,
  },
  textLine: {
    height: 14,
    width: '80%',
    borderRadius: 6,
  },
  textLineShort: {
    height: 12,
    width: '50%',
    borderRadius: 6,
  },
  priceLine: {
    height: 18,
    width: '40%',
    borderRadius: 6,
  },
  hotelCard: {
    width: 200,
    marginRight: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  hotelImage: {
    width: '100%',
    height: 110,
    borderRadius: 0,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  hotelInfo: {
    padding: 10,
    gap: 6,
  },
  priceRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  priceSmall: {
    height: 12,
    width: 40,
    borderRadius: 6,
  },
  destCard: {
    width: 140,
    marginRight: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  destImage: {
    width: '100%',
    height: 100,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  destText: {
    height: 14,
    width: '60%',
    marginVertical: 8,
    marginLeft: 10,
    borderRadius: 6,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
});
