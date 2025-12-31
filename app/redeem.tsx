import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { showToast } from '../components/toast';
import api from './api';

export default function RedeemScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);
  const [name, setName] = React.useState('');
  const [mobile, setMobile] = React.useState('');
  const [upi, setUpi] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const coinsToRedeem = 100;

  const handleRedeem = async () => {
    if (loading) return;
    if (!name || !mobile || !upi) return showToast('Please fill all fields', 'info');
    setLoading(true);
    try {
      await api.redeemRequest({ name, mobile, upiid: upi, points: String(coinsToRedeem) });
      router.replace('/redeem-success');
    } catch (err: any) {
      showToast('Redeem failed: ' + (err?.message || 'Try again'), 'error');
    } finally {
      setLoading(false);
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
              <Text style={styles.coinsLabel}>Coins to be redeem</Text>
            </View>
            <Text style={styles.coinsNumber}>{coinsToRedeem}</Text>
          </View>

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
  coinsCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 18, borderWidth: 1, borderColor: '#B88253', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  coinsLeft: { flexDirection: 'row', alignItems: 'center' },
  coinsEmoji: { fontSize: 20, marginRight: 8 },
  coinsLabel: { color: '#8B3F00', fontWeight: '600' },
  coinsNumber: { color: '#8B3F00', fontWeight: '700' },
  input: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 14, borderWidth: 1, borderColor: '#E6E2DF' },
  cta: { marginTop: 8 },
  ctaBg: { borderRadius: 26, paddingVertical: 14, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '700' },
  footerWrap: { marginTop: 20, alignItems: 'center' },
  footer: { color: '#8B3F00', fontSize: 20, fontFamily: 'KaushanScript' },
});
