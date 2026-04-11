import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const TRANSACTIONS_STORAGE_KEY = 'WALLET_TRANSACTIONS';

export default function WalletScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [balance, setBalance] = useState<string>('0');
  const [transactions, setTransactions] = useState<any[]>([]);

  const orderedTransactions = useMemo(() => {
    const parseTimestamp = (tx: any): number => {
      const candidate =
        tx?.payment_date ??
        tx?.request_date ??
        tx?.date ??
        tx?.created_at ??
        tx?.createdAt ??
        null;

      if (!candidate) return 0;
      const value = String(candidate).trim();
      if (!value) return 0;

      const ms = Date.parse(value);
      return Number.isNaN(ms) ? 0 : ms;
    };

    const sorted = [...transactions].sort((a, b) => {
      const aTime = parseTimestamp(a);
      const bTime = parseTimestamp(b);

      if (aTime && bTime) return bTime - aTime;
      if (aTime && !bTime) return -1;
      if (!aTime && bTime) return 1;
      return 0;
    });

    // If no parseable dates exist, keep latest-first by reversing incoming order.
    const hasAnyTimestamp = sorted.some((tx) => parseTimestamp(tx) > 0);
    return hasAnyTimestamp ? sorted : [...transactions].reverse();
  }, [transactions]);

  useEffect(() => {
    const load = async () => {
      console.log('Wallet - Starting to load data...');
      await loadSession();
      const s = getSession();
      const mobile = s?.mobile;
      console.log('Wallet - Mobile from session:', mobile);

      try {
        const storedTx = await AsyncStorage.getItem(TRANSACTIONS_STORAGE_KEY);
        if (storedTx) {
          console.log('Wallet - Found cached transactions');
          setTransactions(JSON.parse(storedTx));
        }
      } catch (e) {
        console.log('Wallet - Error loading cached transactions:', e);
      }

      if (!mobile) {
        console.log('Wallet - No mobile number found in session');
        return;
      }

      try {
        const res: any = await api.fetchData(String(mobile));
        console.log('Wallet - Fetch data response:', res);
        const data = res?.data ?? res;
        const balanceValue = data?.Points ?? data?.balance ?? '0';
        console.log('Wallet - Extracted balance:', balanceValue);
        setBalance(String(balanceValue));

        // Fetch all transactions using the new API
        console.log('Wallet - Calling allTransactions API with mobile:', mobile);
        try {
          const txRes: any = await api.allTransactions(String(mobile));
          console.log('=== ALL TRANSACTIONS API RESPONSE START ===');
          console.log('Wallet - Response status:', txRes?.status);
          console.log('Wallet - Response success:', txRes?.success);
          console.log('Wallet - Response message:', txRes?.message);
          console.log('Wallet - Full response:', JSON.stringify(txRes, null, 2));
          console.log('=== ALL TRANSACTIONS API RESPONSE END ===');

          // Try multiple possible response structures
          let txList: any[] = [];

          // Check different possible response structures
          if (txRes?.alltransactions && Array.isArray(txRes.alltransactions)) {
            txList = txRes.alltransactions;
            console.log('Wallet - Found transactions in alltransactions');
          } else if (txRes?.data?.transactions && Array.isArray(txRes.data.transactions)) {
            txList = txRes.data.transactions;
            console.log('Wallet - Found transactions in data.transactions');
          } else if (txRes?.transactions && Array.isArray(txRes.transactions)) {
            txList = txRes.transactions;
            console.log('Wallet - Found transactions in transactions');
          } else if (txRes?.data && Array.isArray(txRes.data)) {
            txList = txRes.data;
            console.log('Wallet - Found transactions in data (array)');
          } else if (Array.isArray(txRes)) {
            txList = txRes;
            console.log('Wallet - Response itself is array');
          } else if (txRes && typeof txRes === 'object' && Object.keys(txRes).length > 0) {
            // Single transaction object returned
            console.log('Wallet - Response is a single transaction object, converting to array');
            // Check if it has transaction-like properties
            if (txRes.Points || txRes.request_date || txRes.Status || txRes.shop_name || txRes.amount) {
              txList = [txRes];
              console.log('Wallet - Wrapped single transaction in array');
            }
          }

          console.log('Wallet - Final transactions list:', JSON.stringify(txList, null, 2));
          console.log('Wallet - Transactions count:', txList.length);

          setTransactions(txList);
          if (txList.length > 0) {
            await AsyncStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(txList)).catch(() => { });
            console.log('Wallet - Saved transactions to cache');
          } else {
            console.log('Wallet - No transactions to save');
          }
        } catch (txErr: any) {
          console.log('Wallet - ERROR fetching transactions:', txErr);
          console.log('Wallet - Error message:', txErr?.message);
          console.log('Wallet - Error details:', JSON.stringify(txErr, null, 2));

          // Fallback to transactions from fetchData response
          const txList = res?.data?.transactions ?? res?.transactions ?? [];
          console.log('Wallet - Using fallback transactions from fetchData:', txList.length);
          if (Array.isArray(txList)) {
            setTransactions(txList);
            if (txList.length > 0) {
              await AsyncStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(txList)).catch(() => { });
            }
          }
        }
      } catch (err: any) {
        console.log('Wallet - ERROR in main load function:', err);
        console.log('Wallet - Error message:', err?.message);
      }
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
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: (Platform.OS === 'ios' ? 88 : 70) + insets.bottom + 20 }]}>
        <Text style={styles.sectionTitle}>Points and purchases</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>{balance}</Text>
          <View style={styles.balanceRow}>
            <View style={styles.coinsLeft}>
              <Text style={styles.coinsEmoji}>🪙</Text>
              <Text style={styles.coinsLabel}>Points Available</Text>
            </View>
            <TouchableOpacity style={styles.redeemBtn} onPress={() => router.push('/redeem')}>
              <Text style={styles.redeemText}>Redeem</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.txTitle}>Transactions</Text>
        {orderedTransactions.length > 0 ? (
          orderedTransactions.map((t, idx) => {
            // Handle different transaction types
            // Check for both uppercase and lowercase field names
            const status = t?.status ?? t?.Status;
            const upiid = t?.upiid ?? t?.UPIID;
            const requestDate = t?.request_date ?? t?.request_date;
            const paymentDate = t?.payment_date ?? t?.payment_date;
            const points = t?.points ?? t?.Points ?? t?.amount;

            const isRedemption = status || upiid || requestDate;

            // Determine status text
            let statusText = 'Pending';
            if (status === '1' || status === 1) {
              statusText = 'Completed';
            } else if (status === '0' || status === 0) {
              statusText = 'Pending';
            } else if (typeof status === 'string' && status) {
              statusText = status;
            }

            const title = isRedemption
              ? `Redemption - ${statusText}`
              : (t?.shop_name ?? 'Kshitij');

            const subtitle = isRedemption
              ? `Requested: ${requestDate ?? ''} ${paymentDate ? `• Paid: ${paymentDate}` : ''}`
              : (t?.address ?? '123 Artisan Ave, Design District');

            const amount = points ?? '0';
            const isPositive = !isRedemption; // Shop purchases are positive, redemptions are negative

            return (
              <View key={t?.id ?? idx} style={styles.txRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitleText}>{title}</Text>
                  <Text style={styles.txSubtitle}>{subtitle}</Text>
                  {upiid && <Text style={styles.txSubtitle}>UPI: {upiid}</Text>}
                </View>
                <View style={styles.amountContainer}>
                  {!isPositive && <Text style={styles.coinIcon}>🪙</Text>}
                  <Text style={[styles.txAmount, !isPositive && styles.txAmountRedemption]}>
                    {isPositive ? '+' : ''}{amount} points
                  </Text>
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyStateWrap}>
            <Text style={styles.emptyStateText}>No transactions yet</Text>
            <Text style={styles.emptyStateSubtext}>Your transaction history will appear here</Text>
          </View>
        )}
        <View style={styles.footerWrap}>
          <Text style={styles.footer}>Kshitij</Text>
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
  container: { padding: 20 },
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
  amountContainer: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  coinIcon: { fontSize: 18 },
  txAmount: { color: '#12B76A', fontWeight: '700' },
  txAmountRedemption: { color: '#E9A13E' },
  emptyStateWrap: { backgroundColor: '#fff', borderRadius: 12, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#B88253' },
  emptyStateText: { color: '#8B3F00', fontWeight: '700', fontSize: 16, marginBottom: 6 },
  emptyStateSubtext: { color: '#B88253', fontSize: 14 },
  footerWrap: { marginTop: 20, alignItems: 'center' },
  footer: { color: '#8B3F00', fontSize: 20, fontFamily: 'KaushanScript' },
});