import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';
import { ApiError } from './api';
import { setSession, normalizeUserid } from './session';

export default function OtpScreen() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const router = useRouter();
  const { mobile, isSignup, name, state, district, tehshil, city } = useLocalSearchParams();
  const inputs = useRef<TextInput[]>([]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      showToast('Please enter the 6-digit OTP sent to your phone', 'error');
      return;
    }
    const mob = String(mobile || '');
    setVerifying(true);
    try {
      if (isSignup === 'true') {
        // 1. Verify OTP only – reject random OTP. User already created by register(otp:'') on signup.
        const verifyRes = await api.verifyOtp({ mobile: mob, otp: otpCode });
        const verifyOk = verifyRes?.status === 'success' || verifyRes?.success === true ||
          (typeof verifyRes?.status === 'string' && verifyRes.status.toLowerCase() === 'ok');
        if (!verifyOk && !verifyRes?.token) {
          showToast(verifyRes?.message || 'Invalid OTP. Please enter the code sent to your phone.', 'error');
          return;
        }
        // 2. Do NOT call register again – it would hit API twice and cause "Duplicate entry" (user created on first register).
        // 3. Fetch user, set session, redirect
        try {
          const userData: any = await api.fetchData(mob);
          const data = userData?.data ?? userData;
          const raw = data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? null;
          const userid = normalizeUserid(mob, raw);
          await setSession({ mobile: mob, userid, name: data?.name });
          showToast(verifyRes?.message || 'Registration successful', 'success');
          router.replace('/');
        } catch (e) {
          await setSession({ mobile: mob, userid: normalizeUserid(mob, null) });
          showToast(verifyRes?.message || 'Registration successful', 'success');
          router.replace('/');
        }
        return;
      }

      // Login: verify_otp only
      const res = await api.verifyOtp({ mobile: mob, otp: otpCode });
      const ok = res?.status === 'success' || res?.success === true ||
        (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok || res?.token) {
        try {
          const userData: any = await api.fetchData(mob);
          const data = userData?.data ?? userData;
          const raw = data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? null;
          const userid = normalizeUserid(mob, raw);
          await setSession({ mobile: mob, userid, name: data?.name });
          showToast(res?.message || 'Login successful', 'success');
          router.replace('/');
        } catch (err: any) {
          await setSession({ mobile: mob, userid: normalizeUserid(mob, null) });
          showToast(res?.message || 'Login successful', 'success');
          router.replace('/');
        }
      } else {
        showToast(res?.message || 'OTP verification failed', 'error');
      }
    } catch (err: any) {
      if (err instanceof ApiError) {
        console.log('OTP ApiError:', err.action, err.message, err.responseJson);
      }
      showToast('Verification failed: ' + (err?.message || 'Invalid OTP'), 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resending || verifying) return;
    const mob = String(mobile || '');
    if (!mob) return;
    setResending(true);
    try {
      if (isSignup === 'true') {
        const res = await api.register({
          name: String(name || ''),
          mobile: mob,
          state: String(state || ''),
          district: String(district || ''),
          tehshil: String(tehshil || ''),
          city: String(city || ''),
          otp: '',
        });
        const ok = res?.status === 'success' || res?.success === true ||
          (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');
        if (ok) showToast(res?.message || 'OTP sent again', 'success');
        else showToast(res?.message || 'Failed to resend OTP', 'error');
      } else {
        const res = await api.login({ mobile: mob, otp: '' });
        const ok = res?.status === 'success' || res?.success === true ||
          (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');
        if (ok) showToast(res?.message || 'OTP sent again', 'success');
        else showToast(res?.message || 'Failed to resend OTP', 'error');
      }
    } catch (err: any) {
      showToast('Failed to resend OTP: ' + (err?.message || 'Unknown error'), 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#8B3F00" />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Verify OTP</Text>
          <Text style={styles.subtitle}>Enter the 6-digit code sent to your phone</Text>
        </View>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputs.current[index] = ref!;
              }}
              style={styles.otpInput}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="numeric"
              maxLength={1}
              autoFocus={index === 0}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={handleVerify} disabled={verifying}>
          <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
            <Text style={styles.ctaText}>{verifying ? 'Verifying…' : 'Verify'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resend} onPress={handleResend} disabled={resending}>
          <Text style={styles.resendText}>
            Didn&apos;t receive code? <Text style={styles.resendLink}>{resending ? 'Sending…' : 'Resend'}</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  container: { flex: 1, padding: 24 },
  backButton: { marginTop: 10, marginBottom: 20 },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { 
    fontSize: 32, 
    fontWeight: '700', 
    color: '#8B3F00', 
    marginBottom: 10,
    fontFamily: Platform.select({ ios: 'SF Pro Display', android: 'Roboto', default: 'System' }),
    letterSpacing: 1,
  },
  subtitle: { 
    color: '#A46A2C', 
    textAlign: 'center',
    fontSize: 15,
    fontFamily: Platform.select({ ios: 'SF Pro Text', android: 'Roboto', default: 'System' }),
    letterSpacing: 0.3,
  },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 40 },
  otpInput: {
    width: 48,
    height: 58,
    borderWidth: 1.5,
    borderColor: '#D4B896',
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '600',
    color: '#333',
    backgroundColor: '#fff',
    fontFamily: Platform.select({ ios: 'SF Pro Display', android: 'Roboto', default: 'System' }),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cta: { marginBottom: 20 },
  ctaBg: {
    borderRadius: 28,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 17,
    fontFamily: Platform.select({ ios: 'SF Pro Display', android: 'Roboto', default: 'System' }),
    letterSpacing: 0.5,
  },
  resend: { alignItems: 'center' },
  resendText: { 
    color: '#666',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'SF Pro Text', android: 'Roboto', default: 'System' }),
  },
  resendLink: { color: '#E78600', fontWeight: '600' },
});