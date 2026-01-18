import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';
import { setSession } from './session';

export default function OtpScreen() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const router = useRouter();
  const { mobile, otp: otpParam, isSignup, name, state, district, tehshil, city } = useLocalSearchParams();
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
    if (otpCode.length === 6) {
      try {
        // If coming from signup, call register API with OTP, otherwise call login
        const res = isSignup === 'true'
          ? await api.register({
              name: String(name || ''),
              mobile: String(mobile || ''),
              state: String(state || ''),
              district: String(district || ''),
              tehshil: String(tehshil || ''),
              city: String(city || ''),
              otp: otpCode,
            })
          : await api.login({ mobile: String(mobile || ''), otp: otpCode });
        console.log('OTP verify response:', res);

        const ok = res?.status === 'success' || res?.success === true ||
          (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

        if (ok || res?.token) {
          // Fetch user data to get the user ID
          try {
            const userData: any = await api.fetchData(String(mobile || ''));
            console.log('User data response:', userData);
            const data = userData?.data ?? userData;
            const userid = data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? String(mobile || '');
            console.log('Extracted userid from fetchData:', userid);
            await setSession({ mobile: String(mobile || ''), userid: String(userid), name: data?.name });
            showToast(res?.message || 'Login successful', 'success');
            router.replace('/');
          } catch (err: any) {
            console.log('Failed to fetch user data:', err);
            // Fallback: use mobile as userid
            await setSession({ mobile: String(mobile || ''), userid: String(mobile || '') });
            showToast(res?.message || 'Login successful', 'success');
            router.replace('/');
          }
        } else {
          showToast(res?.message || 'OTP verification failed', 'error');
        }
      } catch (err: any) {
        showToast('Verification failed: ' + (err?.message || 'Invalid OTP'), 'error');
      }
    }
  };

  // If OTP was passed via URL (from registration response), autofill and verify
  useEffect(() => {
    if (!otpParam) return;
    const code = String(otpParam).slice(0, 6);
    if (!code) return;
    const arr = code.split('');
    while (arr.length < 6) arr.push('');
    setOtp(arr);

    if (code.length === 6) {
      // small delay to let inputs render
      const t = setTimeout(() => {
        (async () => {
          try {
            // If coming from signup, call register API with OTP, otherwise call login
            const res = isSignup === 'true'
              ? await api.register({
                  name: String(name || ''),
                  mobile: String(mobile || ''),
                  state: String(state || ''),
                  district: String(district || ''),
                  tehshil: String(tehshil || ''),
                  city: String(city || ''),
                  otp: code,
                })
              : await api.login({ mobile: String(mobile || ''), otp: code });
            console.log('Auto OTP verify response:', res);

            const ok = res?.status === 'success' || res?.success === true ||
              (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

            if (ok || res?.token) {
              // Fetch user data to get the user ID
              try {
                const userData: any = await api.fetchData(String(mobile || ''));
                console.log('Auto verify - User data response:', userData);
                const data = userData?.data ?? userData;
                const userid = data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? String(mobile || '');
                console.log('Auto verify - Extracted userid from fetchData:', userid);
                await setSession({ mobile: String(mobile || ''), userid: String(userid), name: data?.name });
                showToast(res?.message || 'Login successful', 'success');
                router.replace('/');
              } catch (err: any) {
                console.log('Auto verify - Failed to fetch user data:', err);
                // Fallback: use mobile as userid
                await setSession({ mobile: String(mobile || ''), userid: String(mobile || '') });
                showToast(res?.message || 'Login successful', 'success');
                router.replace('/');
              }
            } else {
              showToast(res?.message || 'Auto verification failed', 'error');
            }
          } catch (err: any) {
            showToast('Auto verification failed: ' + (err?.message || 'Invalid OTP'), 'error');
          }
        })();
      }, 350);
      return () => clearTimeout(t);
    }
  }, [otpParam, mobile, router]);

  const handleResend = () => {
    // Resend OTP logic
    console.log('Resend OTP');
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

        <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={handleVerify}>
          <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
            <Text style={styles.ctaText}>Verify</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.resend} onPress={handleResend}>
          <Text style={styles.resendText}>Didn&apos;t receive code? <Text style={styles.resendLink}>Resend</Text></Text>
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
  title: { fontSize: 28, fontWeight: '700', color: '#8B3F00', marginBottom: 8 },
  subtitle: { color: '#A46A2C', textAlign: 'center' },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 40 },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 2,
    borderColor: '#B88253',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    backgroundColor: '#fff',
  },
  cta: { marginBottom: 20 },
  ctaBg: {
    borderRadius: 26,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  resend: { alignItems: 'center' },
  resendText: { color: '#666' },
  resendLink: { color: '#8B3F00', fontWeight: '600' },
});