import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';

export default function SignupScreen() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [tehshil, setTehshil] = useState('');
  const [city, setCity] = useState('');
  
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Modal-related state and handlers (added to fix undefined identifiers)
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalItems, setModalItems] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingTehshil, setLoadingTehshil] = useState(false);

  const selectState = (s: any) => {
    setStateVal(s?.name ?? String(s));
    setModalVisible(false);
  };
  const selectDistrict = (d: any) => {
    setDistrict(d?.name ?? String(d));
    setModalVisible(false);
  };
  const selectTehshil = (t: any) => {
    setTehshil(t?.name ?? String(t));
    setModalVisible(false);
  };

  

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container} keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
        <ScrollView style={styles.scroll} contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }} keyboardShouldPersistTaps="handled" nestedScrollEnabled={true} showsVerticalScrollIndicator={true}>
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
            <View style={styles.inputIcon}><Ionicons name="person" size={20} color="#A46A2C" /></View>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              placeholderTextColor="#AFAFAF"
              style={styles.input}
            />
          </View>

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

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="location" size={20} color="#A46A2C" /></View>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TextInput
                value={stateVal}
                onChangeText={setStateVal}
                placeholder="State"
                placeholderTextColor="#AFAFAF"
                style={[styles.input, { paddingLeft: 0 }]}
              />
              <Text style={styles.arrow}>▼</Text>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="location-outline" size={20} color="#A46A2C" /></View>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TextInput
                value={district}
                onChangeText={setDistrict}
                placeholder="District"
                placeholderTextColor="#AFAFAF"
                style={[styles.input, { paddingLeft: 0 }]}
              />
              <Text style={styles.arrow}>▼</Text>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="business" size={20} color="#A46A2C" /></View>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TextInput
                value={tehshil}
                onChangeText={setTehshil}
                placeholder="Tehshil"
                placeholderTextColor="#AFAFAF"
                style={[styles.input, { paddingLeft: 0 }]}
              />
              <Text style={styles.arrow}>▼</Text>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="home" size={20} color="#A46A2C" /></View>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City / Town"
              placeholderTextColor="#AFAFAF"
              style={styles.input}
            />
          </View>

          <TouchableOpacity
            style={styles.cta}
            activeOpacity={0.85}
            onPress={async () => {
              if (loading) return;
              if (!phone) return showToast('Enter mobile number', 'info');
              if (!name) return showToast('Enter your full name', 'info');
              setLoading(true);
              try {
                const res = await api.register({
                  name,
                  mobile: String(phone),
                  state: stateVal,
                  district,
                  tehshil,
                  city,
                  otp: '',
                });

                console.log('register response', res);

                // Try to extract OTP from common response shapes
                const resOtp = res?.otp ?? res?.data?.otp ?? res?.otp_code ?? res?.data?.otp_code ?? res?.otpCode ?? res?.data?.otpCode ?? null;

                const ok = res?.status === 'success' || res?.success === true || (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

                if (ok) {
                  showToast(res?.message || 'Registration successful — OTP sent', 'success');
                  // If API returned OTP, include it so OTP screen can autofill
                  if (resOtp) {
                    router.push(`/otp?mobile=${encodeURIComponent(phone)}&otp=${encodeURIComponent(String(resOtp))}`);
                  } else {
                    router.push(`/otp?mobile=${encodeURIComponent(phone)}`);
                  }
                } else {
                  showToast(res?.message || 'Registration failed', 'error');
                }
              } catch (err: any) {
                showToast('Registration failed: ' + (err?.message || 'Unable to register'), 'error');
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            <LinearGradient colors={["#edb464ff","#E78600"]} style={styles.ctaBg}>
              <Text style={styles.ctaText}>{loading ? 'Registering...' : 'Register'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Modal visible={modalVisible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>{modalTitle}</Text>
                {(modalTitle.includes('State') && loadingStates) || (modalTitle.includes('District') && loadingDistricts) || (modalTitle.includes('Tehshil') && loadingTehshil) ? (
                  <ActivityIndicator size="large" color="#E78600" style={{ marginVertical: 16 }} />
                ) : (
                  <FlatList
                    data={modalItems}
                    keyExtractor={(it) => String(it?.id ?? it?.name ?? it)}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.modalItem}
                        onPress={() => {
                          if (modalTitle.includes('State')) selectState(item);
                          else if (modalTitle.includes('District')) selectDistrict(item);
                          else if (modalTitle.includes('Tehshil')) selectTehshil(item);
                        }}
                      >
                        <Text style={styles.modalItemText}>{item?.name ?? String(item)}</Text>
                      </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#eee' }} />}
                  />
                )}
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalClose}>
                  <Text style={{ color: '#8B3F00', fontWeight: '700' }}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <View style={styles.rowSmall}>
            <Text style={styles.small}>Already have account? </Text>
            <TouchableOpacity onPress={() => router.replace('/login')}>
              <Text style={styles.link}>Login</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>By continue you agree to our
            <Text style={styles.link}> Terms </Text>& <Text style={styles.link}> Privacy Policy</Text>
          </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  container: { flex: 1 },
  scroll: { flex: 1 },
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
  footer: { textAlign: 'center', marginTop: 26, color: '#888' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { maxHeight: '60%', backgroundColor: '#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: 12 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#8B3F00', marginBottom: 8 },
  modalItem: { paddingVertical: 12, paddingHorizontal: 8 },
  modalItemText: { fontSize: 16, color: '#333' },
  modalClose: { padding: 12, alignItems: 'center' },
  arrow: { fontSize: 20, color: '#8B3F00', fontWeight: '700', marginLeft: 8 },
});
