import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Easing,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PaymentSuccess() {
  const router = useRouter();
  const params = useLocalSearchParams<{ points?: string | string[] }>();
  const { width: winWidth, height: winHeight } = useWindowDimensions();

  const pointsParam =
    typeof params.points === 'string'
      ? params.points.trim()
      : Array.isArray(params.points)
        ? String(params.points[0] ?? '').trim()
        : '';
  const awardedPoints = /^\d+$/.test(pointsParam) ? pointsParam : null;

  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  const pad = Math.max(20, Math.min(28, winWidth * 0.065));
  const maxW = Math.min(380, winWidth - pad * 2);
  const isSmall = winHeight < 620 || winWidth < 360;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.4)),
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(120),
      Animated.timing(cardSlide, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.delay(80),
      Animated.timing(ctaOpacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace('/')}
          style={styles.backBtn}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Success</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: pad,
            paddingTop: isSmall ? 28 : 40,
            paddingBottom: 32,
            minHeight: winHeight - 56,
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={[
            styles.card,
            {
              maxWidth: maxW,
              opacity,
              transform: [
                { translateY: cardSlide },
              ],
            },
          ]}
        >
          <Animated.View style={[styles.iconWrap, { transform: [{ scale }] }]}>
            <View style={styles.iconCircle}>
              <Ionicons name="checkmark" size={36} color="#E9A13E" />
            </View>
          </Animated.View>
          <Text style={[styles.title, isSmall && styles.titleSmall]}>Payment verified</Text>
          <Text style={[styles.subtitle, isSmall && styles.subtitleSmall]}>
            Your scan was successful
          </Text>
          {awardedPoints ? (
            <View style={styles.coinsRow}>
              <Text style={styles.coinEmoji}>🪙</Text>
              <Text style={[styles.coinsVal, isSmall && styles.coinsValSmall]}>+{awardedPoints}</Text>
              <Text style={[styles.coinsLabel, isSmall && styles.coinsLabelSmall]}> points added</Text>
            </View>
          ) : (
            <Text style={[styles.walletUpdatedText, isSmall && styles.walletUpdatedTextSmall]}>
              Wallet balance refreshed from server
            </Text>
          )}
        </Animated.View>

        <Animated.View
          style={[
            styles.ctaWrap,
            {
              maxWidth: maxW,
              marginTop: isSmall ? 28 : 36,
              opacity: ctaOpacity,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.cta}
            activeOpacity={0.88}
            onPress={() => router.replace('/')}
          >
            <View style={styles.ctaGradient}>
              <Text style={[styles.ctaText, isSmall && styles.ctaTextSmall]}>Back to home</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
            </View>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.spacer} />
        <View style={styles.footer}>
          <Text style={[styles.footerText, isSmall && styles.footerTextSmall]}>
            Kshitij Enterprises
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    height: 64,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  headerSpacer: { width: 40 },
  scroll: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  iconWrap: {
    marginBottom: 20,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.2,
    marginBottom: 6,
  },
  titleSmall: { fontSize: 20 },
  subtitle: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
    marginBottom: 24,
  },
  subtitleSmall: { fontSize: 14, marginBottom: 20 },
  coinsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  coinEmoji: { fontSize: 24, marginRight: 6 },
  coinsVal: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.5,
  },
  coinsValSmall: { fontSize: 24 },
  coinsLabel: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
  },
  coinsLabelSmall: { fontSize: 14 },
  walletUpdatedText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'center',
  },
  walletUpdatedTextSmall: { fontSize: 14 },
  ctaWrap: {
    width: '100%',
    alignSelf: 'center',
  },
  cta: { width: '100%' },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 10,
    backgroundColor: '#111827',
  },
  ctaText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  ctaTextSmall: { fontSize: 16 },
  spacer: { flex: 1, minHeight: 24 },
  footer: {
    paddingTop: 20,
    paddingBottom: 8,
    alignItems: 'center',
  },
  footerText: {
    color: '#6B7280',
    fontSize: 14,
  },
  footerTextSmall: { fontSize: 17 },
});
