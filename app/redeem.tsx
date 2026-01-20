import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';

export default function RedeemScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [upi, setUpi] = useState('');
  const [coinsToRedeem, setCoinsToRedeem] = useState('500');
  const [loading, setLoading] = useState(false);

  const handleRedeem = async () => {
    if (loading) return;

    console.log('Redeem - Starting redeem process');
    console.log('Redeem - Form data:', { name, mobile, upi, coinsToRedeem });

    // Validation
    if (!name || !mobile || !upi) {
      console.log('Redeem - Validation failed: missing fields');
      return showToast('Please fill all fields', 'info');
    }

    const coins = parseInt(coinsToRedeem);
    if (isNaN(coins) || coins < 500) {
      console.log('Redeem - Validation failed: insufficient coins');
      return showToast('Minimum 500 coins required to redeem', 'error');
    }

    setLoading(true);
    try {
      console.log('Redeem - Calling API with:', { name, mobile, upiid: upi, points: String(coins) });
      const res = await api.redeemRequest({ name, mobile, upiid: upi, points: String(coins) });
      console.log('Redeem - API response:', res);

      // Check if the response indicates success
      const ok = res?.status === 'success' || res?.success === true ||
                 (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        console.log('Redeem - Success! Navigating to success page');
        const message = res?.message || 'Redeem request submitted successfully';
        console.log('Redeem - Success message:', message);
        showToast('Request submitted successfully!', 'success');

        // Navigate to success page with message and amount
        setTimeout(() => {
          router.replace(`/redeem-success?amount=${coins}&message=${encodeURIComponent(message)}`);
        }, 1500); // Give time for toast to be read
      } else {
        console.log('Redeem - Failed:', res?.message || 'Unknown error');
        showToast(res?.message || 'Redeem failed. Please try again.', 'error');
      }
    } catch (err: any) {
      console.log('Redeem - Error occurred:', err);
      console.log('Redeem - Error message:', err?.message);
      showToast('Redeem failed: ' + (err?.message || 'Try again'), 'error');
    } finally {
      setLoading(false);
      console.log('Redeem - Process completed');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={["#edb464ff","#E78600"]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backWrap}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Redeem</Text>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.intro}>Fill form to get rewards</Text>

          <View style={styles.coinsCard}>
            <View style={styles.coinsLeft}>
              <Text style={styles.coinsEmoji}>🪙</Text>
              <Text style={styles.coinsLabel}>Coins to redeem</Text>
            </View>
            <TextInput
              style={styles.coinsInput}
              value={coinsToRedeem}
              onChangeText={setCoinsToRedeem}
              keyboardType="numeric"
              placeholder="500"
              placeholderTextColor="#999"
            />
          </View>
          <Text style={styles.minCoinsHint}>Minimum 500 coins required</Text>

          <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} placeholderTextColor="#999" />
          <TextInput style={styles.input} placeholder="Mobile Number" value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholderTextColor="#999" />
          <TextInput style={styles.input} placeholder="UPI ID" value={upi} onChangeText={setUpi} placeholderTextColor="#999" />

          <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={handleRedeem}>
            <LinearGradient colors={["#edb464ff","#E78600"]} style={styles.ctaBg}>
              <Text style={styles.ctaText}>Redeem Coin</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footerWrap}>
            <Text style={styles.footer}>Carpenter&apos;s Shop</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  header: { height: 90, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, paddingTop: 18, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  backWrap: { padding: 6, marginRight: 8 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  container: { padding: 20, paddingBottom: 40 },
  intro: { color: '#8B3F00', fontWeight: '700', marginBottom: 12, fontSize:20 },
  coinsCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#B88253', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  coinsLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  coinsEmoji: { fontSize: 20, marginRight: 8 },
  coinsLabel: { color: '#8B3F00', fontWeight: '600' },
  coinsInput: {
    color: '#8B3F00',
    fontWeight: '700',
    fontSize: 18,
    minWidth: 80,
    textAlign: 'right',
    borderBottomWidth: 1,
    borderBottomColor: '#B88253',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  minCoinsHint: {
    color: '#666',
    fontSize: 12,
    marginBottom: 18,
    marginLeft: 4,
  },
  input: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 14, borderWidth: 1, borderColor: '#E6E2DF' },
  cta: { marginTop: 8 },
  ctaBg: { borderRadius: 26, paddingVertical: 14, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '700' },
  footerWrap: { marginTop: 20, alignItems: 'center' },
  footer: { color: '#8B3F00', fontSize: 20, fontFamily: 'KaushanScript' },
});
