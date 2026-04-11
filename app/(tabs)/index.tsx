import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';
import { showToast } from '@/components/toast';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type HomeAdItem = {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  link?: string;
  points?: string;
  price?: string;
};

function normalizeAdsResponse(res: any): HomeAdItem[] {
  const source =
    (Array.isArray(res?.ads) && res.ads) ||
    (Array.isArray(res?.data?.ads) && res.data.ads) ||
    (Array.isArray(res?.data) && res.data) ||
    (Array.isArray(res?.result) && res.result) ||
    (Array.isArray(res?.banners) && res.banners) ||
    (Array.isArray(res) && res) ||
    [];

  return source
    .map((item: any, index: number) => {
      const image =
        item?.image ||
        item?.image_url ||
        item?.img ||
        item?.banner ||
        item?.photo ||
        item?.thumbnail ||
        item?.ads_image ||
        '';

      const link = item?.link || item?.url || item?.redirect_url || item?.ads_link || '';
      const title =
        item?.title ||
        item?.product_name ||
        item?.name ||
        item?.heading ||
        item?.ads_title ||
        'Special Offer';
      const pointsValue = item?.points ?? item?.carpenter_points ?? item?.carpenterPoints;
      const priceValue = item?.price ?? item?.mrp ?? item?.MRP;
      const points = pointsValue != null ? String(pointsValue) : undefined;
      const price = priceValue != null ? String(priceValue) : undefined;
      const subtitle =
        item?.subtitle ||
        item?.description ||
        item?.details ||
        item?.ads_description ||
        '';

      return {
        id: String(item?.id ?? item?.ads_id ?? index),
        title: String(title),
        subtitle: subtitle ? String(subtitle) : undefined,
        image: image ? String(image) : undefined,
        link: link ? String(link) : undefined,
        points,
        price,
      };
    })
    .filter((item: HomeAdItem) => item.title || item.image);
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [coins, setCoins] = useState<string>('0');
  const [userName, setUserName] = useState<string>('');
  const [ads, setAds] = useState<HomeAdItem[]>([]);
  const [adsMessage, setAdsMessage] = useState<string>('');

  const loadHomeData = useCallback(async () => {
    await loadSession();
    const s = getSession();
    const mobile = s?.mobile;
    if (s?.name) setUserName(s.name);
    if (!mobile) {
      setCoins('0');
      return;
    }

    try {
      const res: any = await api.fetchData(String(mobile));
      const data = res?.data ?? res;
      const value = data?.Points ?? data?.balance ?? data?.wallet?.balance ?? data?.coins ?? null;
      if (value != null) setCoins(String(value));
      if (data?.name) setUserName(data.name);
    } catch (err: any) {
      showToast('Failed to fetch data: ' + (err?.message || ''), 'error');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadHomeData();
      return undefined;
    }, [loadHomeData])
  );

  useEffect(() => {
    const loadAds = async () => {
      await loadSession();
      const s = getSession();
      const mobile = s?.mobile;
      if (!mobile) {
        setAds([]);
        setAdsMessage('No ads available');
        return;
      }

      try {
        const adRes: any = await api.getAds(String(mobile));
        const normalized = normalizeAdsResponse(adRes);

        if (String(adRes?.status || '').toLowerCase() === 'error') {
          setAds([]);
          setAdsMessage(adRes?.message || 'No ads available');
        } else if (normalized.length === 0) {
          setAds([]);
          setAdsMessage('No ads available');
        } else {
          setAds(normalized);
          setAdsMessage('');
        }
      } catch (err: any) {
        console.log('get_ads failed:', err?.message || err);
        setAds([]);
        setAdsMessage('Unable to load ads right now');
      }
    };
    void loadAds();
  }, []);

  const openAdLink = async (url?: string) => {
    if (!url) return;
    const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    try {
      const supported = await Linking.canOpenURL(normalizedUrl);
      if (!supported) {
        showToast('Cannot open ad link', 'error');
        return;
      }
      await Linking.openURL(normalizedUrl);
    } catch {
      showToast('Unable to open link', 'error');
    }
  };

  const formatMrp = (value?: string) => {
    if (!value) return '-';
    const trimmed = value.trim();
    if (!trimmed) return '-';
    return /^(₹|rs\.?)/i.test(trimmed) ? trimmed : `₹${trimmed}`;
  };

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

      {/* Points Balance Card */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceCardInner}>
          <View>
            <Text style={styles.balanceLabel}>Available Points</Text>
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

      <Text style={styles.sectionTitle}>Latest Offers</Text>
      {ads.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.adsRow}
        >
          {ads.map((ad) => (
            <TouchableOpacity
              key={ad.id}
              activeOpacity={0.88}
              style={styles.adCard}
              onPress={() => openAdLink(ad.link)}
            >
              {ad.image ? (
                <Image source={{ uri: ad.image }} style={styles.adImage} contentFit="cover" />
              ) : (
                <View style={styles.adImageFallback}>
                  <Ionicons name="megaphone-outline" size={24} color="#8B3F00" />
                </View>
              )}
              <View style={styles.adContent}>
                <Text style={styles.adTitle} numberOfLines={2}>{ad.title}</Text>
                {ad.subtitle ? (
                  <Text style={styles.adSubtitle} numberOfLines={2}>{ad.subtitle}</Text>
                ) : null}
                {ad.points || ad.price ? (
                  <View style={styles.adMetaRow}>
                    <View style={[styles.adPill, styles.adPointsPill]}>
                      <Text style={styles.adPillLabel} numberOfLines={1}>Points</Text>
                      <View style={styles.adPointsRow}>
                        <Image
                          source={require('@/assets/images/coin.png')}
                          style={styles.adPointsIcon}
                          contentFit="contain"
                        />
                        <Text style={[styles.adPillValue, styles.adPointsValue]} numberOfLines={1}>{ad.points ?? '-'}</Text>
                      </View>
                    </View>
                    <View style={styles.adPill}>
                      <Text style={styles.adPillLabel} numberOfLines={1}>MRP</Text>
                      <Text style={styles.adPillValue} numberOfLines={1}>{formatMrp(ad.price)}</Text>
                    </View>
                  </View>
                ) : null}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.adsEmptyCard}>
          <Text style={styles.adsEmptyText}>{adsMessage || 'No ads available'}</Text>
        </View>
      )}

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
            <Text style={styles.stepTitle}>Earn points</Text>
            <Text style={styles.stepDesc}>Points are credited to your wallet automatically</Text>
          </View>
        </View>
        <View style={[styles.stepRow, { marginBottom: 0 }]}>
          <LinearGradient colors={['#edb464', '#E78600']} style={styles.stepNumber}>
            <Text style={styles.stepNum}>3</Text>
          </LinearGradient>
          <View style={[styles.stepLine, { opacity: 0 }]} />
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Redeem rewards</Text>
            <Text style={styles.stepDesc}>Use your points to get cashback via UPI transfer</Text>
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

  // Ads
  adsRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  adCard: {
    width: 272,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  adImage: { width: '100%', height: 132 },
  adImageFallback: {
    width: '100%',
    height: 132,
    backgroundColor: '#FFF5E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adContent: { padding: 12 },
  adTitle: { fontSize: 15, fontWeight: '700', color: '#5B3434' },
  adSubtitle: { fontSize: 12, color: '#8B3F00', marginTop: 4, lineHeight: 17 },
  adMetaRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  adPill: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#FFF7ED',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 9,
  },
  adPointsPill: {
    backgroundColor: '#FFF2E0',
  },
  adPillLabel: { fontSize: 10, color: '#8B3F00', fontWeight: '700' },
  adPillValue: { fontSize: 12, color: '#5B3434', fontWeight: '800', marginTop: 2 },
  adPointsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  adPointsIcon: { width: 14, height: 14 },
  adPointsValue: { color: '#E78600', marginTop: 0 },
  adsEmptyCard: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  adsEmptyText: { color: '#8B3F00', fontSize: 13, textAlign: 'center' },
});
