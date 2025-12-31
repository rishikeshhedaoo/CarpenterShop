import { Ionicons } from '@expo/vector-icons';
import { CommonActions, useNavigation as useNav, useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { showToast } from '../components/toast';
import api from './api';
// Minimal in-file session helper to avoid missing module; replace with a proper persistent store if needed
type Session = { mobile: string };
const _sessionStore: { current?: Session } = {};
const setSession = (session: Session) => {
  _sessionStore.current = session;
};
// ...existing code...

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const navigation = useNavigation();
  const router = useRouter();

  const nav = useNav();

  useEffect(() => {
    const parent = nav.getParent?.();
    if (!parent) return;
    try {
      const state = parent.getState?.();
      const routes = state?.routes ?? [];
      if ((routes?.length ?? 0) <= 1) return; // already root-only
      parent.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: 'login' }] }) as any
      );
    } catch (e) {
      // ignore
    }
  }, [nav]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;
    
    // Validate mobile number is not empty
    if (!phone.trim()) {
      showToast('Please enter a mobile number', 'error');
      return;
    }

    // Validate mobile number format (10-15 digits)
    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(phone.trim())) {
      showToast('Please enter a valid mobile number', 'error');
      return;
    }

    setLoading(true);
    try {
      // Check mobile number from API
      const res = await api.fetchData(phone.trim());
      if (!res || (res.error && res.error !== 'ok')) {
        showToast('Mobile number not found', 'error');
        return;
      }
      
      // If valid, save session and navigate to index
      setSession({ mobile: phone });
      showToast('Login successful', 'success');
      router.replace('/');
    } catch (err: any) {
      showToast('Failed to validate mobile: ' + (err?.message || 'Unknown error'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container}>
        <View style={styles.headerCircleWrap}>
          <Image source={require('@/assets/images/hammer.png')} style={styles.headerImage} contentFit="cover" />
          <View style={styles.logoOverlay}>
            <Text style={styles.logoText}>Carpenter&apos;s Shop</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.hintRow}> 
            <Text style={styles.coinsEmoji}>🪙</Text>
            <Text style={styles.hintText}>  Shop and earn rewards!</Text>
          </Text>

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="call" size={20} color="#A46A2C" /></View>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Mobile Number"
              placeholderTextColor="#AFAFAF"
              style={styles.input}
              keyboardType="phone-pad"
            />
          </View>



          <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={handleLogin} disabled={loading}>
            <LinearGradient colors={["#edb464ff","#E78600"]} style={styles.ctaBg}>
              <Text style={styles.ctaText}>{loading ? 'Getting OTP...' : 'Get OTP'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.rowSmall}>
            <Text style={styles.small}>Don&apos;t have account? </Text>
            <TouchableOpacity onPress={() => router.push('/signup')}>
              <Text style={styles.link}>Create account</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.smallLink}>
            <Text style={styles.link}>Forgot password? Click here!</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>By continue you agree to our
            <Text style={styles.link}> Terms </Text>& <Text style={styles.link}> Privacy Policy</Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  container: { flex: 1 },
  headerCircleWrap: {
    alignItems: 'center',
    marginTop: 0,
    paddingBottom: 10,
  },
  headerImage: {
    width: '100%',
    height: 280,
    borderBottomLeftRadius: 220,
    borderBottomRightRadius: 220,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
  },
  logoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 80,
  },
  logoText: {
    color: '#fff',
    fontSize: 34,
    fontFamily: 'KaushanScript',
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 8,
  },
  coinsEmoji: { fontSize: 22, color: '#E9A13E' },
  hintRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  hintText: { fontSize: 20, fontWeight: '700', color: '#8B3F00' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#B88253',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  inputIcon: { width: 28, alignItems: 'center' },
  input: { flex: 1, paddingLeft: 12, color: '#333', fontSize: 16 },
  cta: { marginTop: 18 },
  ctaBg: {
    borderRadius: 26,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  rowSmall: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  small: { color: '#666' },
  link: { color: '#8B3F00', fontWeight: '600' },
  smallLink: { alignItems: 'center', marginTop: 10 },
  footer: { textAlign: 'center', marginTop: 26, color: '#888' },
  minorCta: { marginTop: 12, alignItems: 'center' },
  minorCtaText: { color: '#8B3F00', fontWeight: '700' },
});