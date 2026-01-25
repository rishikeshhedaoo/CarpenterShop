import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';
import { ApiError } from './api';
import { setSession, normalizeUserid } from './session';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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
      // Request login (trigger OTP). If API returns otp or requires verification,
      // navigate to OTP screen. If API returns a session/token, sign in immediately.
      const res = await api.login({ mobile: phone.trim(), otp: '' });
      console.log('login response', res);

      const resOtp = res?.otp ?? res?.data?.otp ?? res?.otp_code ?? res?.data?.otp_code ?? res?.otpCode ?? res?.data?.otpCode ?? null;
      const token = res?.token ?? res?.data?.token ?? res?.auth_token ?? res?.data?.auth_token ?? null;
      const ok = res?.status === 'success' || res?.success === true || (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (token) {
        // Logged in directly - fetch user data to get the user ID
        try {
          const userData: any = await api.fetchData(phone.trim());
          console.log('Login - User data response:', userData);
          const data = userData?.data ?? userData;
          const raw = data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? null;
          const userid = normalizeUserid(phone.trim(), raw);
          await setSession({ mobile: phone.trim(), userid, name: data?.name });
          showToast(res?.message || 'Login successful', 'success');
          router.replace('/');
        } catch (err: any) {
          console.log('Login - Failed to fetch user data:', err);
          // Fallback: use mobile as userid
          await setSession({ mobile: phone.trim(), userid: normalizeUserid(phone.trim(), null) });
          showToast(res?.message || 'Login successful', 'success');
          router.replace('/');
        }
        return;
      }

      if (resOtp || ok) {
        showToast(res?.message || 'OTP sent', 'success');
        router.push(`/otp?mobile=${encodeURIComponent(phone.trim())}`);
        return;
      }

      if (res?.status === 'error') {
        showToast(res?.message || 'Login failed', 'error');
        return;
      }

      showToast(res?.message || 'Login failed', 'error');
    } catch (err: any) {
      console.log('Login error:', err);
      if (err instanceof ApiError) {
        console.log('Login ApiError details:', {
          status: err.status,
          action: err.action,
          message: err.message,
          responseJson: err.responseJson,
          responseText: err.responseText,
        });
      }

      const msg = err?.message || 'Unknown error';
      if (msg.includes('User Not Found') || msg.includes('user not found')) {
        showToast('User not found. Please create an account.', 'error');
      } else if (msg.includes('Network')) {
        showToast('Network error. Please check your internet connection.', 'error');
      } else {
        showToast('OTP request failed: ' + msg, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container}>
        <View style={styles.headerCircleWrap}>
          <Image source={require('@/assets/images/hammer.png')} style={styles.headerImage} contentFit="cover" />
          <View style={styles.companyNameOverlay}>
            <Text style={styles.companyNameMain}>Kshitij</Text>
            <Text style={styles.companyNameSub}>Enterprises</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.hintRow}>
            <Text style={styles.coinsEmoji}>🪙</Text>
            <Text style={styles.hintText}>  Shop and earn reward</Text>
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
            <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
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
  companyNameOverlay: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  companyNameMain: {
    color: '#fff',
    fontSize: 32,
    fontFamily: 'KaushanScript',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  companyNameSub: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 2,
    marginTop: -4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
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