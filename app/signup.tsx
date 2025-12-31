import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { showToast } from '../components/toast';
import api from './api';
// ...existing code...

export default function SignupScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [tehshil, setTehshil] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const router = useRouter();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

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
            <View style={styles.inputIcon}><Ionicons name="key" size={20} color="#A46A2C" /></View>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#AFAFAF"
              secureTextEntry
              style={styles.input}
            />
          </View>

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
            <View style={styles.inputIcon}><Ionicons name="location" size={20} color="#A46A2C" /></View>
            <TextInput
              value={stateVal}
              onChangeText={setStateVal}
              placeholder="State"
              placeholderTextColor="#AFAFAF"
              style={styles.input}
            />
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="location-outline" size={20} color="#A46A2C" /></View>
            <TextInput
              value={district}
              onChangeText={setDistrict}
              placeholder="District"
              placeholderTextColor="#AFAFAF"
              style={styles.input}
            />
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputIcon}><Ionicons name="business" size={20} color="#A46A2C" /></View>
            <TextInput
              value={tehshil}
              onChangeText={setTehshil}
              placeholder="Tehshil"
              placeholderTextColor="#AFAFAF"
              style={styles.input}
            />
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
                await api.register({
                  name,
                  mobile: String(phone),
                  state: stateVal,
                  district,
                  tehshil,
                  city,
                  otp: '',
                });
                router.push(`/otp?mobile=${encodeURIComponent(phone)}`);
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
});
