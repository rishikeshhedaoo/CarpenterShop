import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';
import { getSession, loadSession, setSession } from './session';

type UserData = {
  id?: string;
  name?: string;
  mobile?: string;
  email?: string;
  state?: string;
  district?: string;
  tehshil?: string;
  city?: string;
  balance?: string;
  [key: string]: any;
};

export default function ProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  const fetchUserData = useCallback(async () => {
    try {
      setLoading(true);
      await loadSession();
      const session = getSession();
      const mobile = session?.mobile;

      if (!mobile) {
        showToast('Please login first', 'error');
        router.replace('/login');
        return;
      }

      const res: any = await api.fetchData(String(mobile));

      // Handle different API response structures
      const data = res?.data ?? res;
      
      // Get UPI ID from API first (API returns UPIID), fallback to local storage
      let upiId = data?.UPIID ?? data?.upi_id ?? data?.upiId ?? data?.upi ?? '';
      if (!upiId) {
        const s = getSession();
        upiId = s?.upi_id ?? '';
      }
      if (upiId && session) {
        try {
          await setSession({ ...session, upi_id: upiId });
        } catch (_) {}
      }

      setUserData({
        id: data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? mobile,
        name: data?.name ?? data?.full_name ?? 'User',
        mobile: data?.mobile ?? mobile,
        email: data?.email ?? 'Not provided',
        state: data?.state ?? data?.state_name ?? 'Not provided',
        district: data?.district ?? data?.district_name ?? 'Not provided',
        tehshil: data?.tehshil ?? data?.tehshil_name ?? 'Not provided',
        city: data?.city ?? 'Not provided',
        balance: data?.balance ?? data?.wallet?.balance ?? data?.Points ?? '0',
        upi_id: upiId,
      });
    } catch (err: any) {
      showToast('Failed to load profile: ' + (err?.message || 'Unknown error'), 'error');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [fetchUserData])
  );

  const ProfileItem = ({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) => (
    <View style={styles.profileItem}>
      <View style={styles.profileItemIcon}>
        <Ionicons name={icon} size={22} color="#E9A13E" />
      </View>
      <View style={styles.profileItemContent}>
        <Text style={styles.profileItemLabel}>{label}</Text>
        <Text style={styles.profileItemValue}>{value}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <LinearGradient colors={["#edb464", "#E78600"]} style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#E9A13E" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {/* Profile Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={50} color="#E9A13E" />
            </View>
            <Text style={styles.userName}>{userData?.name}</Text>
            <Text style={styles.userId}>ID: {userData?.id}</Text>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceEmoji}>🪙</Text>
              <View>
                <Text style={styles.balanceLabel}>Available Balance</Text>
                <Text style={styles.balanceAmount}>{userData?.balance} points</Text>
              </View>
            </View>
          </View>

          {/* Profile Details */}
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.detailsCard}>
            <ProfileItem icon="call" label="Mobile" value={userData?.mobile || 'Not provided'} />
            <View style={styles.divider} />
            <ProfileItem icon="mail" label="Email" value={userData?.email || 'Not provided'} />
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.profileItem}
              onPress={() => router.push('/upi-management')}
            >
              <View style={styles.profileItemIcon}>
                <Ionicons name="wallet" size={22} color="#E9A13E" />
              </View>
              <View style={styles.profileItemContent}>
                <Text style={styles.profileItemLabel}>UPI ID</Text>
                <Text style={styles.profileItemValue}>
                  {userData?.upi_id || userData?.upiId || userData?.upi || 'Not set - Tap to add'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8B3F00" />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Location</Text>

          <View style={styles.detailsCard}>
            <ProfileItem icon="location" label="State" value={userData?.state || 'Not provided'} />
            <View style={styles.divider} />
            <ProfileItem icon="navigate" label="District" value={userData?.district || 'Not provided'} />
            <View style={styles.divider} />
            <ProfileItem icon="business" label="Tehshil" value={userData?.tehshil || 'Not provided'} />
            <View style={styles.divider} />
            <ProfileItem icon="home" label="City" value={userData?.city || 'Not provided'} />
          </View>

          {/* Footer */}
          <View style={styles.footerWrap}>
            <Text style={styles.footer}>Kshitij Enterprises</Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  header: {
    height: 96,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    paddingTop: 22,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  headerInner: { flexDirection: 'row', alignItems: 'center' },
  headerBack: { padding: 6, marginRight: 6 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#8B3F00', fontSize: 14 },
  container: { padding: 20, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', marginBottom: 20 },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#E9A13E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  userName: { fontSize: 24, fontWeight: '700', color: '#5B3434', marginTop: 12 },
  userId: { fontSize: 14, color: '#8B3F00', marginTop: 4 },
  balanceCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E9A13E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceRow: { flexDirection: 'row', alignItems: 'center' },
  balanceEmoji: { fontSize: 36, marginRight: 14 },
  balanceLabel: { fontSize: 14, color: '#8B3F00' },
  balanceAmount: { fontSize: 24, fontWeight: '800', color: '#5B3434' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#8B3F00', marginBottom: 12, marginTop: 8 },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 6,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#B88253',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  profileItemIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF5E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  profileItemContent: { flex: 1 },
  profileItemLabel: { fontSize: 12, color: '#8B3F00', marginBottom: 2 },
  profileItemValue: { fontSize: 16, fontWeight: '600', color: '#5B3434' },
  divider: { height: 1, backgroundColor: '#E9E9E9', marginHorizontal: 12 },
  footerWrap: { marginTop: 24, alignItems: 'center' },
  footer: { color: '#8B3F00', fontSize: 20, fontFamily: 'KaushanScript' },
});