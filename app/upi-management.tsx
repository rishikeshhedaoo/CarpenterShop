import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';
import { ApiError } from './api';
import { getSession, loadSession, setSession } from './session';

export default function UpiManagementScreen() {
  const router = useRouter();
  const [currentUpi, setCurrentUpi] = useState<string>('');
  const [newUpi, setNewUpi] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'otp_request' | 'otp_verify' | 'upi_input' | 'success'>('otp_request');
  const [loading, setLoading] = useState(false);
  const [mobile, setMobile] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const inputs = useRef<TextInput[]>([]);
  const requestOtpCalled = useRef(false);
  const verifyOtpCalled = useRef(false);

  useEffect(() => {
    const loadData = async () => {
      await loadSession();
      const session = getSession();
      const userMobile = session?.mobile;
      if (!userMobile) {
        showToast('Please login first', 'error');
        router.replace('/login');
        return;
      }
      setMobile(userMobile);

      // Fetch current UPI ID - API returns UPIID; fallback to local storage
      try {
        const res: any = await api.fetchData(userMobile);
        const data = res?.data ?? res;
        const upiId = data?.UPIID ?? data?.upi_id ?? data?.upiId ?? data?.upi ?? '';
        if (upiId) {
          setCurrentUpi(upiId);
        } else {
          const s = getSession();
          const localUpi = s?.upi_id ?? '';
          if (localUpi) setCurrentUpi(localUpi);
        }
      } catch (err) {
        console.log('Failed to fetch UPI from API, trying local storage:', err);
        const s = getSession();
        const localUpi = s?.upi_id ?? '';
        if (localUpi) setCurrentUpi(localUpi);
      }
    };
    loadData();
  }, [router]);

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

  const validateUpi = (upi: string): boolean => {
    // Basic UPI validation: should contain @
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    return upiRegex.test(upi.trim());
  };

  const handleRequestOtp = async () => {
    if (loading || requestOtpCalled.current) {
      return; // Prevent duplicate calls
    }

    if (!mobile) {
      showToast('Mobile number not found', 'error');
      return;
    }

    requestOtpCalled.current = true;
    setLoading(true);
    try {
      // First: Call 'update_profile' with empty OTP - this sends OTP
      const res = await api.updateProfile({ mobile, otp: '' });
      console.log('Request OTP (update_profile) response:', res);

      const ok = res?.status === 'success' || res?.success === true ||
        (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        showToast(res?.message || 'OTP sent to your mobile', 'success');
        setStep('otp_verify');
        verifyOtpCalled.current = false; // Reset for next step
      } else {
        showToast(res?.message || 'Failed to send OTP', 'error');
        requestOtpCalled.current = false; // Reset on error
      }
    } catch (err: any) {
      console.log('Request OTP error:', err);
      if (err instanceof ApiError) {
        console.log('Request OTP ApiError details:', {
          status: err.status,
          action: err.action,
          message: err.message,
          responseJson: err.responseJson,
          responseText: err.responseText,
        });
      }
      showToast('Failed to send OTP: ' + (err?.message || 'Unknown error'), 'error');
      requestOtpCalled.current = false; // Reset on error
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (loading || verifyOtpCalled.current) {
      return; // Prevent duplicate calls
    }

    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      showToast('Please enter 6-digit OTP', 'error');
      return;
    }

    if (!mobile) {
      showToast('Mobile number not found', 'error');
      return;
    }

    verifyOtpCalled.current = true;
    setLoading(true);
    try {
      // Second: Call 'verify_otp' API to verify OTP (not update_profile)
      const res = await api.verifyOtp({ mobile, otp: otpCode });
      console.log('Verify OTP (verify_otp) response:', res);

      const ok = res?.status === 'success' || res?.success === true ||
        (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        setOtpVerified(true);
        showToast(res?.message || 'OTP verified successfully', 'success');
        setStep('upi_input');
        setOtp(['', '', '', '', '', '']); // Clear OTP fields
      } else {
        showToast(res?.message || 'Invalid OTP', 'error');
        verifyOtpCalled.current = false; // Reset on error
      }
    } catch (err: any) {
      console.log('Verify OTP error:', err);
      if (err instanceof ApiError) {
        console.log('Verify OTP ApiError details:', {
          status: err.status,
          action: err.action,
          message: err.message,
          responseJson: err.responseJson,
          responseText: err.responseText,
        });
      }
      showToast('Invalid OTP: ' + (err?.message || 'Please try again'), 'error');
      verifyOtpCalled.current = false; // Reset on error
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUpi = async () => {
    if (!newUpi.trim()) {
      showToast('Please enter UPI ID', 'error');
      return;
    }

    if (!validateUpi(newUpi.trim())) {
      showToast('Please enter a valid UPI ID (e.g., name@paytm)', 'error');
      return;
    }

    if (!mobile) {
      showToast('Mobile number not found', 'error');
      return;
    }

    if (!otpVerified) {
      showToast('Please verify OTP first', 'error');
      return;
    }

    setLoading(true);
    try {
      // Third: Call 'updated' action with UPI ID - this updates UPI
      const res = await api.updateUpiId({ mobile, otp: '', upi_id: newUpi.trim() });
      console.log('Update UPI (updated) response:', res);

      const ok = res?.status === 'success' || res?.success === true ||
        (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        const updatedUpi = newUpi.trim();
        setCurrentUpi(updatedUpi);
        
        // Save UPI ID to local storage after successful update
        try {
          await loadSession();
          const session = getSession();
          if (session) {
            await setSession({ ...session, upi_id: updatedUpi });
            console.log('UPI ID saved to local storage:', updatedUpi);
          }
        } catch (err) {
          console.log('Failed to save UPI to local storage:', err);
        }
        
        setStep('success');
        showToast(res?.message || 'UPI ID updated successfully', 'success');
        // Reset after 2 seconds and navigate back
        setTimeout(() => {
          router.back();
        }, 2000);
      } else {
        showToast(res?.message || 'Failed to update UPI ID', 'error');
      }
    } catch (err: any) {
      console.log('Update UPI error:', err);
      if (err instanceof ApiError) {
        console.log('Update UPI ApiError details:', {
          status: err.status,
          action: err.action,
          message: err.message,
          responseJson: err.responseJson,
          responseText: err.responseText,
        });
      }
      showToast('Failed to update UPI ID: ' + (err?.message || 'Unknown error'), 'error');
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={["#edb464", "#E78600"]} style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage UPI ID</Text>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.container}
      >
        {step === 'otp_request' && (
          <View style={styles.content}>
            <View style={styles.currentUpiCard}>
              <Text style={styles.currentUpiLabel}>Current UPI ID</Text>
              <Text style={styles.currentUpiValue}>
                {currentUpi || 'Not set'}
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Verify Your Identity</Text>
              <Text style={styles.infoText}>
                To update your UPI ID, we need to verify your identity first. 
                An OTP will be sent to {mobile}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.cta}
              activeOpacity={0.85}
              onPress={handleRequestOtp}
              disabled={loading}
            >
              <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
                <Text style={styles.ctaText}>
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {step === 'otp_verify' && (
          <View style={styles.content}>
            <Text style={styles.otpTitle}>Verify OTP</Text>
            <Text style={styles.otpSubtitle}>
              Enter the 6-digit code sent to {mobile}
            </Text>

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

            <TouchableOpacity
              style={styles.cta}
              activeOpacity={0.85}
              onPress={handleVerifyOtp}
              disabled={loading}
            >
              <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
                <Text style={styles.ctaText}>
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setStep('otp_request');
                setOtp(['', '', '', '', '', '']);
                requestOtpCalled.current = false; // Reset when going back
                verifyOtpCalled.current = false;
              }}
            >
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'upi_input' && (
          <View style={styles.content}>
            <View style={styles.currentUpiCard}>
              <Text style={styles.currentUpiLabel}>Current UPI ID</Text>
              <Text style={styles.currentUpiValue}>
                {currentUpi || 'Not set'}
              </Text>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.sectionTitle}>Enter New UPI ID</Text>
              <View style={styles.inputRow}>
                <View style={styles.inputIcon}>
                  <Ionicons name="wallet" size={20} color="#A46A2C" />
                </View>
                <TextInput
                  value={newUpi}
                  onChangeText={setNewUpi}
                  placeholder="e.g., yourname@paytm"
                  placeholderTextColor="#AFAFAF"
                  style={styles.input}
                  autoCapitalize="none"
                  keyboardType="default"
                />
              </View>
              <Text style={styles.hintText}>
                Enter your UPI ID (e.g., name@paytm, name@ybl, name@upi)
              </Text>
            </View>

            <TouchableOpacity
              style={styles.cta}
              activeOpacity={0.85}
              onPress={handleUpdateUpi}
              disabled={loading}
            >
              <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
                <Text style={styles.ctaText}>
                  {loading ? 'Updating...' : 'Update UPI ID'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setStep('otp_verify');
                setNewUpi('');
                verifyOtpCalled.current = false; // Reset when going back
              }}
            >
              <Text style={styles.backButtonText}>Back to OTP</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'success' && (
          <View style={styles.content}>
            <View style={styles.successContainer}>
              <Ionicons name="checkmark-circle" size={80} color="#10B981" />
              <Text style={styles.successTitle}>UPI ID Updated!</Text>
              <Text style={styles.successSubtitle}>
                Your UPI ID has been successfully updated
              </Text>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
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
  container: { flex: 1, padding: 24 },
  content: { flex: 1 },
  currentUpiCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E9A13E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  currentUpiLabel: { fontSize: 14, color: '#8B3F00', marginBottom: 8 },
  currentUpiValue: { fontSize: 18, fontWeight: '600', color: '#5B3434' },
  inputSection: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#8B3F00', marginBottom: 16 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#B88253',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  inputIcon: { width: 28, alignItems: 'center' },
  input: { flex: 1, paddingLeft: 12, color: '#333', fontSize: 16 },
  hintText: { fontSize: 12, color: '#666', paddingHorizontal: 4 },
  cta: { marginTop: 20 },
  ctaBg: {
    borderRadius: 26,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  otpTitle: { fontSize: 24, fontWeight: '700', color: '#8B3F00', textAlign: 'center', marginBottom: 8 },
  otpSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 32 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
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
  backButton: { marginTop: 16, alignItems: 'center' },
  backButtonText: { color: '#8B3F00', fontWeight: '600', fontSize: 14 },
  infoSection: { marginBottom: 24, padding: 20, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#B88253' },
  infoTitle: { fontSize: 18, fontWeight: '700', color: '#8B3F00', marginBottom: 12 },
  infoText: { fontSize: 14, color: '#666', lineHeight: 20 },
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  successTitle: { fontSize: 24, fontWeight: '700', color: '#5B3434', marginTop: 16, marginBottom: 8 },
  successSubtitle: { fontSize: 16, color: '#666', textAlign: 'center' },
});
