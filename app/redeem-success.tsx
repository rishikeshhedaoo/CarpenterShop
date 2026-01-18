import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RedeemSuccess() {
  const router = useRouter();
  const { amount, message } = useLocalSearchParams();
  const scale = useRef(new Animated.Value(0.8)).current;
  const ring = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 0.98, duration: 400, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.timing(ring, { toValue: 1.06, duration: 800, useNativeDriver: true }),
      Animated.timing(ring, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();
  }, [scale, ring]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor="#E78600" barStyle="light-content" />
      <LinearGradient colors={["#edb464","#E78600"]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backWrap}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Redeem</Text>
      </LinearGradient>

      <View style={styles.content}>
        <Animated.View style={[styles.ring, { transform: [{ scale: ring }] }]}>
          <Animated.View style={[styles.checkWrap, { transform: [{ scale }] }]}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={48} color="#0AA45E" />
            </View>
            <Text style={styles.verified}>Coins Redeemed</Text>
          </Animated.View>
        </Animated.View>

        <View style={styles.coinsRow}>
          <Text style={styles.coinsEmoji}>🪙</Text>
          <Text style={styles.coinsAmount}>{amount || '100'}</Text>
        </View>
        <Text style={styles.coinsText}>
          {message
            ? String(message).replace('!', '!\n') // Add line break after exclamation
            : "You'll receive the amount within 24-72 hours."}
        </Text>

        <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={() => router.replace('/')}>
          <LinearGradient colors={["#edb464ff","#E78600"]} style={styles.ctaBg}>
            <Text style={styles.ctaText}>Back To Home</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.footerWrap}>
          <Text style={styles.footer}>Carpenter&apos;s Shop</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: {
    height: 90,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    paddingTop: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backWrap: { padding: 6, marginRight: 8 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  content: { flex: 1, alignItems: 'center', paddingTop: 40 },
  ring: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 6,
    borderColor: '#12B76A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  checkWrap: { alignItems: 'center' },
  checkCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  verified: { color: '#12B76A', marginTop: 12, fontWeight: '700' },
  coinsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  coinsEmoji: { fontSize: 28 },
  coinsAmount: { color: '#8B3F00', fontWeight: '700', marginLeft: 8 },
  coinsText: { color: '#8B3F00', marginTop: 6, fontWeight: '600', textAlign: 'center', paddingHorizontal: 36 },
  cta: { marginTop: 26, width: '70%' },
  ctaBg: { paddingVertical: 12, borderRadius: 26, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '700' },
  footerWrap: { flex: 1, justifyContent: 'flex-end', paddingBottom: 24 },
  footer: { color: '#8B3F00', fontSize: 22, fontFamily: 'KaushanScript', textAlign: 'center' },
});