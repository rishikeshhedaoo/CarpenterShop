import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';
import { showToast } from '@/components/toast';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ImageBackground, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const headerGradientConfig = {
  colors: ['rgba(255,163,58,1)', 'rgba(97,56,56,1)'] as const,
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [coins, setCoins] = useState<string>('0');

  useEffect(() => {
    const load = async () => {
      await loadSession();
      const s = getSession();
      const mobile = s?.mobile;
      if (!mobile) return;
      try {
        const res: any = await api.fetchData(String(mobile));
        console.log('Fetch data response:', res);
        const data = res?.data ?? res;
        const value = data?.Points ?? data?.balance ?? data?.wallet?.balance ?? data?.coins ?? null;
        console.log('Extracted coins/points:', value);
        if (value != null) setCoins(String(value));
      } catch (err: any) {
        showToast('Failed to fetch coins: ' + (err?.message || ''), 'error');
      }
    };
    load();
  }, []);

  const tabBarHeight = Platform.OS === 'ios' ? 88 : 70;
  const bottomPadding = tabBarHeight + insets.bottom + 20;

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.contentContainer, { paddingBottom: bottomPadding }]}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <ImageBackground
          source={require('@/assets/images/header.png')}
          style={styles.headerBackground}
          resizeMode="cover"
        />
        <View style={styles.headerContent}>
          <View style={styles.brandWrap}>
            <View style={styles.brandTextWrap}>
              <Text style={styles.headerTitleMain}>Kshitij</Text>
              <View style={styles.brandUnderline} />
            </View>
          </View>
        </View>
        <View style={styles.headerIconAbsolute} pointerEvents="box-none">
          <Pressable onPress={() => router.push('/options')} hitSlop={8}>
            <LinearGradient {...headerGradientConfig} style={styles.headerIconContainer}>
              <Image source={require('@/assets/images/smile.png')} style={{ width: 24, height: 24 }} />
            </LinearGradient>
          </Pressable>
        </View>

        {/* Welcome Section overlayed on header */}
        <View style={styles.headerWelcomeOverlay} pointerEvents="box-none">
          <Text style={styles.welcomeTitle}>Welcome</Text>
          <Text style={styles.welcomeSubtitle}>Claim your rewards today!</Text>
        </View>
      </View>

      {/* Rewards Card */}
      <View style={styles.rewardsCard}>
        <Text style={styles.rewardsCardTitle}>Earn rewards on every purchase</Text>
        <View style={styles.coinsContainer}>
          <Image source={require('@/assets/images/coin.png')} style={styles.coinsIcon} contentFit="contain" />
          <View>
            <Text style={styles.coinsAmount}>{coins}</Text>
            <Text style={styles.coinsLabel}>Available coins</Text>
          </View>
        </View>
      </View>

      {/* Shop Details Section */}
      <Text style={styles.sectionTitle}>Shop Details</Text>

      {/* Shop Card */}
      <View style={styles.shopCard}>
        <Image source={{ uri: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&q=80' }} style={styles.shopImage} contentFit="cover" />
        <View style={styles.shopInfo}>
          <View style={styles.shopNameContainer}>
            <Text style={styles.shopName}>Kshitij</Text>
            <Text style={styles.shopNameSubtitle}>Enterprises</Text>
          </View>
          <View style={styles.shopDetailsRow}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.shopAddress}>123 Artisan Ave, Design District</Text>
          </View>
          <View style={styles.shopDetailsRow}>
            <Ionicons name="time-outline" size={16} color="#10B981" />
            <Text style={styles.shopStatus}>Open now</Text>
            <Text style={styles.shopHours}> | Closes 8 PM</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6F4' },
  contentContainer: { },
  headerContainer: { height: 200, position: 'relative', overflow: 'hidden' },
  headerBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: 450, height: '100%' },
  headerWelcomeOverlay: { position: 'absolute', bottom: 16, right: 20, left: 20, alignItems: 'flex-end', zIndex: 4 },
  headerContent: { position: 'absolute', top: 50, left: 20, right: 20, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', zIndex: 2 },
  brandWrap: { flexDirection: 'row', alignItems: 'center' },
  brandTextWrap: { alignItems: 'flex-start' },
  headerTitleMain: {
    fontWeight: '700',
    fontSize: 36,
    fontFamily: Platform.select({ 
      ios: 'SF Pro Display', 
      android: 'Roboto', 
      default: 'System' 
    }),
    color: '#8B2500',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  brandUnderline: {
    width: 50,
    height: 3,
    backgroundColor: '#E9A13E',
    marginTop: 6,
    borderRadius: 2,
  },
  headerIconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  headerIconAbsolute: { position: 'absolute', top: 55, right: 20, zIndex: 3 },
  welcomeTitle: { fontSize: 22, fontWeight: '700', color: '#5B3434', marginBottom: 2, textAlign: 'right' },
  welcomeSubtitle: { fontSize: 14, color: '#E9A13E', textAlign: 'right', fontWeight: '500' },
  rewardsCard: { backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, marginTop: 24 },
  rewardsCardTitle: { fontSize: 16, fontWeight: '600', color: '#E9A13E', marginBottom: 16, lineHeight: 22 },
  coinsContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  coinsIcon: { width: 40, height: 40, marginRight: 8 },
  coinsAmount: { fontSize: 28, fontWeight: '700', color: '#5B3434' },
  coinsLabel: { fontSize: 13, color: '#666' },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#5B3434', paddingHorizontal: 20, marginBottom: 12, marginTop: 4 },
  shopCard: { backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, borderWidth: 1.5, borderColor: '#E9A13E' },
  shopImage: { width: '100%', height: 140 },
  shopInfo: { padding: 16 },
  shopNameContainer: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 10, gap: 4 },
  shopName: { fontSize: 18, fontWeight: '600', color: '#E9A13E' },
  shopNameSubtitle: { fontSize: 13, fontWeight: '500', color: '#E9A13E', marginLeft: 2 },
  shopDetailsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 },
  shopAddress: { fontSize: 14, color: '#666' },
  shopStatus: { fontSize: 14, color: '#10B981', fontWeight: '500' },
  shopHours: { fontSize: 14, color: '#666' },
});