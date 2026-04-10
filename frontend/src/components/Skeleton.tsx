import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

var SCREEN_WIDTH = Dimensions.get('window').width;

function SkeletonShimmer({ style }: { style?: any }) {
  var translateX = useSharedValue(-1);

  useEffect(function () {
    translateX.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.ease }),
      -1,
      false
    );
  }, []);

  var shimmerStyle = useAnimatedStyle(function () {
    return {
      transform: [
        {
          translateX: interpolate(
            translateX.value,
            [-1, 1],
            [-SCREEN_WIDTH, SCREEN_WIDTH]
          ),
        },
      ],
    };
  });

  return (
    <View style={[styles.shimmerBase, style]}>
      <Animated.View style={[styles.shimmerWave, shimmerStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.5)', 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

export function DealCardSkeleton() {
  return (
    <View style={styles.dealCard}>
      <SkeletonShimmer style={styles.dealImage} />
      <View style={styles.dealInfo}>
        <SkeletonShimmer style={styles.textLine} />
        <SkeletonShimmer style={styles.textLineShort} />
        <SkeletonShimmer style={styles.priceLine} />
      </View>
    </View>
  );
}

export function HotelCardSkeleton() {
  return (
    <View style={styles.hotelCard}>
      <SkeletonShimmer style={styles.hotelImage} />
      <View style={styles.hotelInfo}>
        <SkeletonShimmer style={styles.textLine} />
        <SkeletonShimmer style={styles.textLineShort} />
        <View style={styles.priceRow}>
          <SkeletonShimmer style={styles.priceSmall} />
          <SkeletonShimmer style={styles.priceLine} />
        </View>
      </View>
    </View>
  );
}

export function DestinationCardSkeleton() {
  return (
    <View style={styles.destCard}>
      <SkeletonShimmer style={styles.destImage} />
      <SkeletonShimmer style={styles.destText} />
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
  shimmerBase: {
    backgroundColor: '#E8EEF4',
    borderRadius: 8,
    overflow: 'hidden',
  },
  shimmerWave: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
  },
  dealCard: {
    width: 200,
    marginRight: 12,
    borderRadius: 16,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  dealImage: {
    width: '100%',
    height: 130,
    borderRadius: 0,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  dealInfo: {
    padding: 12,
    gap: 8,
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
    borderRadius: 16,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  hotelImage: {
    width: '100%',
    height: 110,
    borderRadius: 0,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  hotelInfo: {
    padding: 12,
    gap: 8,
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
    borderRadius: 16,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  destImage: {
    width: '100%',
    height: 100,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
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
