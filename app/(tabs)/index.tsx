import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { BackHandler, ImageBackground, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { showToast } from '@/components/toast';
import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';

const headerGradientConfig = {
  colors: ['rgba(255,163,58,1)', 'rgba(97,56,56,1)'] as const,
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
};

export default function HomeScreen() {
  const router = useRouter();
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <ImageBackground
          source={require('@/assets/images/header.png')}
          style={styles.headerBackground}
          resizeMode="cover"
        />
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Carpenter&apos;s Shop</Text>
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
          <Text style={styles.welcomeTitle}>Welcome User</Text>
          <Text style={styles.welcomeSubtitle}>Have you claimed rewards?</Text>
        </View>
      </View>

      {/* Rewards Card */}
      <View style={styles.rewardsCard}>
        <Text style={styles.rewardsCardTitle}>{"Get rewarded for every\npurchase you made"}</Text>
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
          <Text style={styles.shopName}>Carpenter shop</Text>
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
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  contentContainer: { paddingBottom: Platform.OS === 'ios' ? 120 : 100 },
  headerContainer: { height: 180, position: 'relative', overflow: 'hidden' },
  headerBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: 450, height: '100%' },
  headerWelcomeOverlay: { position: 'absolute', bottom: 0, right: 20, left: 20, alignItems: 'flex-end', zIndex: 4 },
  headerContent: { position: 'absolute', top: 40, left: 20, right: 20, flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', zIndex: 2 },
  headerTitle: { fontWeight: '500', fontSize: 30, fontFamily: 'KaushanScript', color: '#8B2500' },
  headerIconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  headerIconAbsolute: { position: 'absolute', top: 50, right: 30, zIndex: 3 },
  welcomeTitle: { fontSize: 28, fontWeight: '600', color: '#5B3434', marginBottom: 4, textAlign: 'right' },
  welcomeSubtitle: { fontSize: 18, color: '#E9A13E', textAlign: 'right' },
  rewardsCard: { backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 20, padding: 24, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, marginTop: 30 },
  rewardsCardTitle: { fontSize: 18, fontWeight: '600', color: '#E9A13E', marginBottom: 20, lineHeight: 24 },
  coinsContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  coinsIcon: { width: 44, height: 44, marginRight: 8 },
  coinsAmount: { fontSize: 32, fontWeight: '700', color: '#5B3434' },
  coinsLabel: { fontSize: 14, color: '#666' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#5B3434', paddingHorizontal: 20, marginBottom: 12 },
  shopCard: { backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, borderWidth: 2, borderColor: '#E9A13E' },
  shopImage: { width: '100%', height: 160 },
  shopInfo: { padding: 16 },
  shopName: { fontSize: 20, fontWeight: '600', color: '#E9A13E', marginBottom: 8 },
  shopDetailsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 },
  shopAddress: { fontSize: 14, color: '#666' },
  shopStatus: { fontSize: 14, color: '#10B981', fontWeight: '500' },
  shopHours: { fontSize: 14, color: '#666' },
});