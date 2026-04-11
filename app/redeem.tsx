import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';
import { ApiError } from './api';
import { getSession, loadSession, setSession } from './session';

export default function RedeemScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [upi, setUpi] = useState('');
  const [coinsToRedeem, setCoinsToRedeem] = useState('500');
  const [loading, setLoading] = useState(false);
  const [showUpiInput, setShowUpiInput] = useState(false);
  const [tempUpi, setTempUpi] = useState('');
  const [upiStep, setUpiStep] = useState<'input' | 'otp'>('input');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const otpInputs = useRef<TextInput[]>([]);
  const requestOtpCalled = useRef(false);
  const verifyOtpCalled = useRef(false);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        await loadSession();
        const session = getSession();
        const userMobile = session?.mobile;
        
        if (!userMobile) {
          showToast('Please login first', 'error');
          router.replace('/login');
          return;
        }

        // Prefill from session
        setName(session?.name || '');
        setMobile(userMobile);

        // Try to get UPI from API first (API returns UPIID), then session
        try {
          const res: any = await api.fetchData(userMobile);
          const data = res?.data ?? res;
          const upiId = data?.UPIID ?? data?.upi_id ?? data?.upiId ?? data?.upi ?? '';
          if (upiId) {
            setUpi(upiId);
          } else {
            const sessionUpi = session?.upi_id ?? '';
            if (sessionUpi) setUpi(sessionUpi);
            else setShowUpiInput(true);
          }
        } catch (err) {
          const sessionUpi = session?.upi_id ?? '';
          if (sessionUpi) setUpi(sessionUpi);
          else setShowUpiInput(true);
        }
      } catch (err) {
        console.log('Failed to load user data:', err);
      }
    };

    loadUserData();
  }, [router]);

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
      console.log('Redeem - Validation failed: insufficient points');
      return showToast('Minimum 500 points required to redeem', 'error');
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
      <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backWrap}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Redeem</Text>
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.intro}>Redeem your points</Text>

          <View style={styles.coinsCard}>
            <View style={styles.coinsLeft}>
              <Text style={styles.coinsEmoji}>🪙</Text>
              <Text style={styles.coinsLabel}>Points to redeem</Text>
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
          <Text style={styles.minCoinsHint}>Minimum 500 points required</Text>

          {/* Prefilled Name */}
          <View style={styles.prefilledCard}>
            <Ionicons name="person" size={18} color="#8B3F00" style={styles.prefilledIcon} />
            <View style={styles.prefilledContent}>
              <Text style={styles.prefilledLabel}>Full Name</Text>
              <Text style={styles.prefilledValue}>{name || 'Not available'}</Text>
            </View>
          </View>

          {/* Prefilled Mobile */}
          <View style={styles.prefilledCard}>
            <Ionicons name="call" size={18} color="#8B3F00" style={styles.prefilledIcon} />
            <View style={styles.prefilledContent}>
              <Text style={styles.prefilledLabel}>Mobile Number</Text>
              <Text style={styles.prefilledValue}>{mobile || 'Not available'}</Text>
            </View>
          </View>

          {/* UPI ID Section */}
          {upi && !showUpiInput ? (
            <View style={styles.prefilledCard}>
              <Ionicons name="wallet" size={18} color="#8B3F00" style={styles.prefilledIcon} />
              <View style={styles.prefilledContent}>
                <Text style={styles.prefilledLabel}>UPI ID</Text>
                <Text style={styles.prefilledValue}>{upi}</Text>
              </View>
              <TouchableOpacity onPress={() => {
                setShowUpiInput(true);
                setTempUpi(upi);
                setUpiStep('input');
              }} style={styles.editButton}>
                <Text style={styles.editButtonText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.upiInputCard}>
              <View style={styles.upiRow}>
                <Ionicons name="wallet" size={18} color="#8B3F00" style={styles.prefilledIcon} />
                <View style={styles.prefilledContent}>
                  <Text style={styles.prefilledLabel}>UPI ID</Text>
                  {upiStep === 'input' ? (
                    <TextInput
                      style={styles.upiInput}
                      placeholder="Enter UPI ID (e.g., name@paytm)"
                      value={tempUpi}
                      onChangeText={setTempUpi}
                      placeholderTextColor="#999"
                      autoCapitalize="none"
                      editable={!otpLoading}
                    />
                  ) : (
                    <View style={styles.otpContainer}>
                      {otp.map((digit, index) => (
                        <TextInput
                          key={index}
                          ref={(ref) => {
                            otpInputs.current[index] = ref!;
                          }}
                          style={styles.otpInput}
                          value={digit}
                          onChangeText={(value) => {
                            if (value.length > 1) return;
                            const newOtp = [...otp];
                            newOtp[index] = value;
                            setOtp(newOtp);
                            if (value && index < 5) {
                              otpInputs.current[index + 1]?.focus();
                            }
                          }}
                          onKeyPress={(e) => {
                            if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
                              otpInputs.current[index - 1]?.focus();
                            }
                          }}
                          keyboardType="numeric"
                          maxLength={1}
                          autoFocus={index === 0}
                        />
                      ))}
                    </View>
                  )}
                </View>
              </View>

              {upiStep === 'input' ? (
                <View style={styles.upiActions}>
                  {upi && (
                    <TouchableOpacity
                      onPress={() => {
                        setShowUpiInput(false);
                        setTempUpi('');
                        setUpiStep('input');
                        requestOtpCalled.current = false;
                        verifyOtpCalled.current = false;
                        setOtpVerified(false);
                      }}
                      style={styles.cancelButton}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={async () => {
                      if (otpLoading || requestOtpCalled.current) {
                        return; // Prevent duplicate calls
                      }

                      if (!tempUpi.trim()) {
                        showToast('Please enter UPI ID', 'error');
                        return;
                      }
                      // Validate UPI format
                      const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
                      if (!upiRegex.test(tempUpi.trim())) {
                        showToast('Please enter a valid UPI ID', 'error');
                        return;
                      }
                      // Request OTP - First: Call 'update_profile' with empty OTP
                      requestOtpCalled.current = true;
                      setOtpLoading(true);
                      try {
                        const res = await api.updateProfile({ mobile, otp: '' });
                        const ok = res?.status === 'success' || res?.success === true;
                        if (ok) {
                          showToast(res?.message || 'OTP sent', 'success');
                          setUpiStep('otp');
                          verifyOtpCalled.current = false; // Reset for next step
                        } else {
                          showToast(res?.message || 'Failed to send OTP', 'error');
                          requestOtpCalled.current = false; // Reset on error
                        }
                      } catch (err: any) {
                        showToast('Failed to send OTP: ' + (err?.message || 'Unknown error'), 'error');
                        requestOtpCalled.current = false; // Reset on error
                      } finally {
                        setOtpLoading(false);
                      }
                    }}
                    style={styles.addButton}
                    disabled={otpLoading}
                  >
                    <Text style={styles.addButtonText}>
                      {otpLoading ? 'Sending...' : upi ? 'Verify' : 'Add'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.upiActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setUpiStep('input');
                      setOtp(['', '', '', '', '', '']);
                      requestOtpCalled.current = false; // Reset when going back
                      verifyOtpCalled.current = false;
                      setOtpVerified(false);
                    }}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelButtonText}>Back</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      if (otpLoading || verifyOtpCalled.current) {
                        return; // Prevent duplicate calls
                      }

                      const otpCode = otp.join('');
                      if (otpCode.length !== 6) {
                        showToast('Please enter 6-digit OTP', 'error');
                        return;
                      }

                      if (!tempUpi.trim()) {
                        showToast('UPI ID not found', 'error');
                        return;
                      }

                      verifyOtpCalled.current = true;
                      setOtpLoading(true);
                      try {
                        // Second: Call 'verify_otp' API to verify OTP (not updateUpiId)
                        const verifyRes = await api.verifyOtp({ mobile, otp: otpCode });
                        console.log('Verify OTP (verify_otp) response:', verifyRes);
                        
                        const verifyOk = verifyRes?.status === 'success' || verifyRes?.success === true ||
                          (typeof verifyRes?.status === 'string' && verifyRes.status.toLowerCase() === 'ok') ||
                          verifyRes?.token;

                        if (!verifyOk) {
                          showToast(verifyRes?.message || 'Invalid OTP', 'error');
                          verifyOtpCalled.current = false; // Reset on error
                          setOtpLoading(false);
                          return;
                        }

                        // OTP verified successfully, now update UPI
                        setOtpVerified(true);
                        showToast(verifyRes?.message || 'OTP verified successfully', 'success');

                        // Third: Call 'updated' action with UPI ID (no OTP needed)
                        const res = await api.updateUpiId({ mobile, otp: '', upi_id: tempUpi.trim() });
                        console.log('Update UPI (updated) response:', res);
                        
                        const ok = res?.status === 'success' || res?.success === true;
                        if (ok) {
                          const updatedUpi = tempUpi.trim();
                          setUpi(updatedUpi);
                          // Save to local storage
                          await loadSession();
                          const session = getSession();
                          if (session) {
                            await setSession({ ...session, upi_id: updatedUpi });
                          }
                          setTempUpi('');
                          setOtp(['', '', '', '', '', '']);
                          setUpiStep('input');
                          setShowUpiInput(false);
                          setOtpVerified(false);
                          requestOtpCalled.current = false;
                          verifyOtpCalled.current = false;
                          showToast(res?.message || 'UPI ID updated successfully', 'success');
                        } else {
                          showToast(res?.message || 'Failed to update UPI ID', 'error');
                          verifyOtpCalled.current = false; // Reset on error
                        }
                      } catch (err: any) {
                        console.log('Verify/Update UPI error:', err);
                        if (err instanceof ApiError) {
                          console.log('ApiError details:', {
                            status: err.status,
                            action: err.action,
                            message: err.message,
                          });
                        }
                        showToast('Failed: ' + (err?.message || 'Invalid OTP or update failed'), 'error');
                        verifyOtpCalled.current = false; // Reset on error
                      } finally {
                        setOtpLoading(false);
                      }
                    }}
                    style={styles.addButton}
                    disabled={otpLoading}
                  >
                    <Text style={styles.addButtonText}>
                      {otpLoading ? 'Verifying...' : 'Verify & Update'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.cta} activeOpacity={0.85} onPress={handleRedeem}>
            <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
              <Text style={styles.ctaText}>Redeem Points</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.footerWrap}>
            <Text style={styles.footer}>Kshitij</Text>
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
  intro: { color: '#8B3F00', fontWeight: '700', marginBottom: 12, fontSize: 20 },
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
  prefilledCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9A13E',
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefilledIcon: { marginRight: 12 },
  prefilledContent: { flex: 1 },
  prefilledLabel: { fontSize: 12, color: '#8B3F00', marginBottom: 4, fontWeight: '600' },
  prefilledValue: { fontSize: 16, color: '#5B3434', fontWeight: '500' },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FFF5E6',
  },
  editButtonText: { color: '#8B3F00', fontSize: 12, fontWeight: '600' },
  upiInputCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#E9A13E',
    borderStyle: 'dashed',
    flexDirection: 'column',
  },
  upiRow: { flexDirection: 'row', alignItems: 'center' },
  upiInput: {
    flex: 1,
    fontSize: 16,
    color: '#5B3434',
    paddingVertical: 4,
  },
  upiActions: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'flex-end', marginTop: 12 },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#E9A13E',
  },
  addButtonText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFF5E6',
  },
  cancelButtonText: { color: '#8B3F00', fontSize: 13, fontWeight: '600' },
  otpContainer: { flexDirection: 'row', gap: 6, marginTop: 4 },
  otpInput: {
    width: 35,
    height: 44,
    borderWidth: 1.5,
    borderColor: '#E9A13E',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: '#5B3434',
    backgroundColor: '#fff',
    paddingVertical: 0,
    lineHeight: 22,
    textAlignVertical: 'center',
  },
  cta: { marginTop: 8 },
  ctaBg: { borderRadius: 26, paddingVertical: 14, alignItems: 'center' },
  ctaText: { color: '#fff', fontWeight: '700' },
  footerWrap: { marginTop: 20, alignItems: 'center' },
  footer: { color: '#8B3F00', fontSize: 20, fontFamily: 'KaushanScript' },
});
