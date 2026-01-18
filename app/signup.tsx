import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showToast } from '../components/toast';
import api from './api';

type LocationItem = { id: string; name: string };

export default function SignupScreen() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');

  // Store both ID and name for state/district/tehsil
  const [selectedState, setSelectedState] = useState<LocationItem | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<LocationItem | null>(null);
  const [selectedTehsil, setSelectedTehsil] = useState<LocationItem | null>(null);

  // Data lists
  const [states, setStates] = useState<LocationItem[]>([]);
  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [tehsils, setTehsils] = useState<LocationItem[]>([]);

  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Modal-related state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalItems, setModalItems] = useState<LocationItem[]>([]);
  const [loadingModal, setLoadingModal] = useState(false);

  // Fetch states on mount
  useEffect(() => {
    fetchStates();
  }, []);

  const fetchStates = async () => {
    try {
      const res = await api.getStates();
      if (res?.status === 'success' && res?.states) {
        setStates(res.states.map((s: any) => ({ id: s.id, name: s.name })));
      }
    } catch (err) {
      console.log('Failed to fetch states:', err);
    }
  };

  const fetchDistricts = async (stateId: string) => {
    setLoadingModal(true);
    try {
      const res = await api.getDistricts(stateId);
      if (res?.status === 'success' && res?.states) {
        setDistricts(res.states.map((d: any) => ({ id: d.id, name: d.name })));
        setModalItems(res.states.map((d: any) => ({ id: d.id, name: d.name })));
      }
    } catch (err) {
      console.log('Failed to fetch districts:', err);
    } finally {
      setLoadingModal(false);
    }
  };

  const fetchTehsils = async (districtId: string) => {
    setLoadingModal(true);
    try {
      const res = await api.getTehsils(districtId);
      if (res?.status === 'success' && res?.states) {
        setTehsils(res.states.map((t: any) => ({ id: t.id, name: t.name })));
        setModalItems(res.states.map((t: any) => ({ id: t.id, name: t.name })));
      }
    } catch (err) {
      console.log('Failed to fetch tehsils:', err);
    } finally {
      setLoadingModal(false);
    }
  };

  const openStateModal = () => {
    setModalTitle('Select State');
    setModalItems(states);
    setLoadingModal(false);
    setModalVisible(true);
  };

  const openDistrictModal = () => {
    if (!selectedState) {
      showToast('Please select a state first', 'info');
      return;
    }
    setModalTitle('Select District');
    setModalItems(districts);
    if (districts.length === 0) {
      fetchDistricts(selectedState.id);
    }
    setModalVisible(true);
  };

  const openTehsilModal = () => {
    if (!selectedDistrict) {
      showToast('Please select a district first', 'info');
      return;
    }
    setModalTitle('Select Tehsil');
    setModalItems(tehsils);
    if (tehsils.length === 0) {
      fetchTehsils(selectedDistrict.id);
    }
    setModalVisible(true);
  };

  const selectItem = (item: LocationItem) => {
    if (modalTitle.includes('State')) {
      setSelectedState(item);
      // Reset dependent fields
      setSelectedDistrict(null);
      setSelectedTehsil(null);
      setDistricts([]);
      setTehsils([]);
      // Fetch districts for this state
      fetchDistricts(item.id);
    } else if (modalTitle.includes('District')) {
      setSelectedDistrict(item);
      // Reset tehsil
      setSelectedTehsil(null);
      setTehsils([]);
      // Fetch tehsils for this district
      fetchTehsils(item.id);
    } else if (modalTitle.includes('Tehsil')) {
      setSelectedTehsil(item);
    }
    setModalVisible(false);
  };

  const handleRegister = async () => {
    if (loading) return;
    if (!phone) return showToast('Enter mobile number', 'info');
    if (!name) return showToast('Enter your full name', 'info');
    if (!selectedState) return showToast('Please select a state', 'info');
    if (!selectedDistrict) return showToast('Please select a district', 'info');
    if (!selectedTehsil) return showToast('Please select a tehsil', 'info');
    if (!city.trim()) return showToast('Enter your city/town', 'info');

    setLoading(true);
    try {
      const res = await api.register({
        name,
        mobile: String(phone),
        state: selectedState.id,
        district: selectedDistrict.id,
        tehshil: selectedTehsil.id,
        city,
        otp: '',
      });

      console.log('register response', res);

      const resOtp = res?.otp ?? res?.data?.otp ?? res?.otp_code ?? res?.data?.otp_code ?? res?.otpCode ?? res?.data?.otpCode ?? null;
      const ok = res?.status === 'success' || res?.success === true || (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        showToast(res?.message || 'Registration successful — OTP sent', 'success');
        // Pass registration data to OTP screen
        const params = new URLSearchParams({
          mobile: phone,
          isSignup: 'true',
          name: name,
          state: selectedState.id,
          district: selectedDistrict.id,
          tehshil: selectedTehsil.id,
          city: city,
        });
        if (resOtp) {
          params.append('otp', String(resOtp));
        }
        router.push(`/otp?${params.toString()}`);
      } else {
        const errorMsg = res?.message || 'Registration failed';
        console.log('Registration failed:', errorMsg);
        showToast(errorMsg, 'error');
      }
    } catch (err: any) {
      console.log('Registration error:', err);
      const errorMsg = err?.message || 'Unable to register';
      showToast('Registration failed: ' + errorMsg, 'error');
    } finally {
      setLoading(false);
    }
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

            {/* State Dropdown */}
            <TouchableOpacity style={styles.inputRow} onPress={openStateModal}>
              <View style={styles.inputIcon}><Ionicons name="location" size={20} color="#A46A2C" /></View>
              <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.input, { color: selectedState ? '#333' : '#AFAFAF' }]}>
                  {selectedState?.name || 'Select State'}
                </Text>
                <Text style={styles.arrow}>▼</Text>
              </View>
            </TouchableOpacity>

            {/* District Dropdown */}
            <TouchableOpacity style={styles.inputRow} onPress={openDistrictModal}>
              <View style={styles.inputIcon}><Ionicons name="location-outline" size={20} color="#A46A2C" /></View>
              <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.input, { color: selectedDistrict ? '#333' : '#AFAFAF' }]}>
                  {selectedDistrict?.name || 'Select District'}
                </Text>
                <Text style={styles.arrow}>▼</Text>
              </View>
            </TouchableOpacity>

            {/* Tehsil Dropdown */}
            <TouchableOpacity style={styles.inputRow} onPress={openTehsilModal}>
              <View style={styles.inputIcon}><Ionicons name="business" size={20} color="#A46A2C" /></View>
              <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.input, { color: selectedTehsil ? '#333' : '#AFAFAF' }]}>
                  {selectedTehsil?.name || 'Select Tehsil'}
                </Text>
                <Text style={styles.arrow}>▼</Text>
              </View>
            </TouchableOpacity>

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
              onPress={handleRegister}
              disabled={loading}
            >
              <LinearGradient colors={["#edb464ff", "#E78600"]} style={styles.ctaBg}>
                <Text style={styles.ctaText}>{loading ? 'Registering...' : 'Register'}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Modal visible={modalVisible} transparent animationType="slide">
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>{modalTitle}</Text>
                  {loadingModal ? (
                    <ActivityIndicator size="large" color="#E78600" style={{ marginVertical: 16 }} />
                  ) : (
                    <FlatList
                      data={modalItems}
                      keyExtractor={(it) => String(it.id)}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.modalItem}
                          onPress={() => selectItem(item)}
                        >
                          <Text style={styles.modalItemText}>{item.name}</Text>
                        </TouchableOpacity>
                      )}
                      ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#eee' }} />}
                      ListEmptyComponent={<Text style={{ textAlign: 'center', padding: 16, color: '#666' }}>No items available</Text>}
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
              <Text style={styles.link}> Terms </Text>& <Text style={styles.link}>Privacy Policy</Text>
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
