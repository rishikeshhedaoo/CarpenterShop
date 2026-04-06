import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';
import { showToast } from '@/components/toast';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [coins, setCoins] = useState<string>('0');
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    const load = async () => {
      await loadSession();
      const s = getSession();
      const mobile = s?.mobile;
      if (s?.name) setUserName(s.name);
      if (!mobile) return;
      try {
        const res: any = await api.fetchData(String(mobile));
        const data = res?.data ?? res;
        const value = data?.Points ?? data?.balance ?? data?.wallet?.balance ?? data?.coins ?? null;
        if (value != null) setCoins(String(value));
        if (data?.name) setUserName(data.name);
      } catch (err: any) {
        showToast('Failed to fetch data: ' + (err?.message || ''), 'error');
      }
    };
    load();
  }, []);

  const tabBarHeight = Platform.OS === 'ios' ? 88 : 70;
  const bottomPadding = tabBarHeight + insets.bottom + 20;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: bottomPadding }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header with gradient */}
      <LinearGradient
        colors={['#edb464', '#E78600']}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        <View style={styles.headerLeft}>
          <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" />
          <Text style={styles.headerTitle}>Kshitij Enterprises</Text>
        </View>
        <Pressable onPress={() => router.push('/options')} hitSlop={10}>
          <View style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={20} color="#fff" />
          </View>
        </Pressable>
      </LinearGradient>

      {/* Greeting */}
      {userName ? (
        <View style={styles.greetingWrap}>
          <Text style={styles.greetingText}>Hello, {userName.split(' ')[0]} 👋</Text>
          <Text style={styles.greetingSubtext}>Here's your rewards summary</Text>
        </View>
      ) : null}

      {/* Coins Balance Card */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceCardInner}>
          <View>
            <Text style={styles.balanceLabel}>Available Coins</Text>
            <View style={styles.balanceRow}>
              <Image source={require('@/assets/images/coin.png')} style={styles.coinIcon} contentFit="contain" />
              <Text style={styles.balanceAmount}>{coins}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.redeemBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/redeem' as any)}
          >
            <LinearGradient colors={['#edb464', '#E78600']} style={styles.redeemBtnGrad}>
              <Text style={styles.redeemBtnText}>Redeem</Text>
              <Ionicons name="arrow-forward" size={14} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionCard} activeOpacity={0.8} onPress={() => router.push('/(tabs)/scan' as any)}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.actionIcon}>
            <Ionicons name="qr-code-outline" size={22} color="#fff" />
          </LinearGradient>
          <Text style={styles.actionLabel}>Scan QR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} activeOpacity={0.8} onPress={() => router.push('/(tabs)/wallet' as any)}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.actionIcon}>
            <Ionicons name="wallet-outline" size={22} color="#fff" />
          </LinearGradient>
          <Text style={styles.actionLabel}>Wallet</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} activeOpacity={0.8} onPress={() => router.push('/redeem' as any)}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.actionIcon}>
            <Ionicons name="gift-outline" size={22} color="#fff" />
          </LinearGradient>
          <Text style={styles.actionLabel}>Redeem</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} activeOpacity={0.8} onPress={() => router.push('/profile' as any)}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.actionIcon}>
            <Ionicons name="person-outline" size={22} color="#fff" />
          </LinearGradient>
          <Text style={styles.actionLabel}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* How it works */}
      <Text style={styles.sectionTitle}>How it works</Text>
      <View style={styles.stepsCard}>
        <View style={styles.stepRow}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.stepNumber}>
            <Text style={styles.stepNum}>1</Text>
          </LinearGradient>
          <View style={styles.stepLine} />
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Scan at checkout</Text>
            <Text style={styles.stepDesc}>Scan the shop QR code when you make a purchase</Text>
          </View>
        </View>
        <View style={styles.stepRow}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.stepNumber}>
            <Text style={styles.stepNum}>2</Text>
          </LinearGradient>
          <View style={styles.stepLine} />
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Earn coins</Text>
            <Text style={styles.stepDesc}>Coins are credited to your wallet automatically</Text>
          </View>
        </View>
        <View style={[styles.stepRow, { marginBottom: 0 }]}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.stepNumber}>
            <Text style={styles.stepNum}>3</Text>
          </LinearGradient>
          <View style={[styles.stepLine, { opacity: 0 }]} />
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Redeem rewards</Text>
            <Text style={styles.stepDesc}>Use your coins to get cashback via UPI transfer</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6F4' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  logo: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#fff' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  greetingWrap: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 4 },
  greetingText: { fontSize: 20, fontWeight: '700', color: '#5B3434' },
  greetingSubtext: { fontSize: 13, color: '#8B3F00', marginTop: 2 },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Balance Card
  balanceCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#B88253',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceCardInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  balanceLabel: { fontSize: 13, color: '#8B3F00', fontWeight: '600', marginBottom: 6 },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  coinIcon: { width: 32, height: 32 },
  balanceAmount: { fontSize: 40, fontWeight: '800', color: '#5B3434' },
  redeemBtn: { borderRadius: 20 },
  redeemBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  redeemBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  // Section title
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#8B3F00', marginHorizontal: 16, marginTop: 24, marginBottom: 12 },

  // Quick Actions
  actionsRow: { flexDirection: 'row', marginHorizontal: 16, gap: 10 },
  actionCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#B88253',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#8B3F00' },

  // Steps
  stepsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#B88253',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    flexShrink: 0,
  },
  stepNum: { color: '#fff', fontWeight: '700', fontSize: 14 },
  stepLine: { position: 'absolute', left: 15, top: 32, width: 2, height: 22, backgroundColor: '#E9A13E', opacity: 0.4 },
  stepContent: { flex: 1, paddingTop: 4 },
  stepTitle: { fontSize: 15, fontWeight: '600', color: '#5B3434', marginBottom: 3 },
  stepDesc: { fontSize: 13, color: '#8B3F00', lineHeight: 18, opacity: 0.8 },
});
