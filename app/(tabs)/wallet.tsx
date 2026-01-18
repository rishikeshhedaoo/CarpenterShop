import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TRANSACTIONS_STORAGE_KEY = 'WALLET_TRANSACTIONS';

export default function WalletScreen() {
  const router = useRouter();
  const [balance, setBalance] = useState<string>('0');
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      await loadSession();
      const s = getSession();
      const mobile = s?.mobile;
      try {
        const storedTx = await AsyncStorage.getItem(TRANSACTIONS_STORAGE_KEY);
        if (storedTx) setTransactions(JSON.parse(storedTx));
      } catch { }
      if (!mobile) return;
      try {
        const res: any = await api.fetchData(String(mobile));
        console.log('Wallet - Fetch data response:', res);
        const data = res?.data ?? res;
        const balanceValue = data?.Points ?? data?.balance ?? '0';
        console.log('Wallet - Extracted balance:', balanceValue);
        setBalance(String(balanceValue));

        if (res?.transactions || res?.data?.transactions) {
          const txList = res.transactions ?? res.data?.transactions ?? [];
          if (txList.length > 0) {
            setTransactions(txList);
            await AsyncStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(txList)).catch(() => { });
          }
        }
      } catch { }
    };
    load();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backWrap}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wallet</Text>
      </LinearGradient>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.sectionTitle}>Coins and purchase</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>{balance}</Text>
          <View style={styles.balanceRow}>
            <View style={styles.coinsLeft}>
              <Text style={styles.coinsEmoji}>🪙</Text>
              <Text style={styles.coinsLabel}>Coins Available</Text>
            </View>
            <TouchableOpacity style={styles.redeemBtn} onPress={() => router.push('/redeem')}>
              <Text style={styles.redeemText}>Redeem</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.txTitle}>Transactions</Text>
        {transactions.length > 0 ? (
          transactions.map((t, idx) => (
            <View key={idx} style={styles.txRow}>
              <View>
                <Text style={styles.txTitleText}>{t?.shop_name ?? 'Carpenter shop'}</Text>
                <Text style={styles.txSubtitle}>{t?.address ?? '123 Artisan Ave, Design District'}</Text>
              </View>
              <Text style={styles.txAmount}>{t?.amount ? `+${t.amount} coins` : '+0 coins'}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyStateWrap}>
            <Text style={styles.emptyStateText}>No transactions yet</Text>
            <Text style={styles.emptyStateSubtext}>Your transaction history will appear here</Text>
          </View>
        )}
        <View style={styles.footerWrap}>
          <Text style={styles.footer}>Carpenter&apos;s Shop</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  header: { height: 90, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, paddingTop: 18, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  backWrap: { padding: 6, marginRight: 8 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  container: { padding: 20, paddingBottom: 40 },
  sectionTitle: { color: '#8B3F00', fontWeight: '700', marginBottom: 12, fontSize: 20 },
  balanceCard: { backgroundColor: '#fff', borderRadius: 18, padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.16, shadowRadius: 12, elevation: 8, marginBottom: 18, borderWidth: 1, borderColor: '#B88253' },
  balanceLabel: { color: '#8B3F00', position: 'absolute', top: 12, left: 16, fontSize: 16, fontWeight: '600' },
  balanceAmount: { color: '#8B3F00', fontSize: 36, fontWeight: '800', marginTop: 6 },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  coinsLeft: { flexDirection: 'row', alignItems: 'center' },
  coinsEmoji: { fontSize: 20, marginRight: 8 },
  coinsLabel: { color: '#8B3F00', fontWeight: '600' },
  redeemBtn: { backgroundColor: '#fff2b3ff', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18 },
  redeemText: { color: '#8B3F00', fontWeight: '700' },
  txTitle: { marginTop: 6, marginBottom: 12, color: '#8B3F00', fontWeight: '700', fontSize: 20 },
  txRow: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#B88253', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txTitleText: { color: '#8B3F00', fontWeight: '700' },
  txSubtitle: { color: '#B88253', fontSize: 12 },
  txAmount: { color: '#12B76A', fontWeight: '700' },
  emptyStateWrap: { backgroundColor: '#fff', borderRadius: 12, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#B88253' },
  emptyStateText: { color: '#8B3F00', fontWeight: '700', fontSize: 16, marginBottom: 6 },
  emptyStateSubtext: { color: '#B88253', fontSize: 14 },
  footerWrap: { marginTop: 20, alignItems: 'center' },
  footer: { color: '#8B3F00', fontSize: 20, fontFamily: 'KaushanScript' },
});