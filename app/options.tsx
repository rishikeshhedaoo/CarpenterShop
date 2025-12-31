import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { showToast } from '../components/toast';
import { clearSession } from './session';

export default function OptionsScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor="#E78600" barStyle="light-content" />
      <LinearGradient colors={["#edb464ff","#E78600"]} style={styles.pageHeader}>
        <View style={styles.headerInner}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.pageHeaderTitle}>Options</Text>
        </View>
      </LinearGradient>

      <View style={styles.container}>

        <TouchableOpacity style={styles.optionRow} onPress={() => router.push('/profile' as any)} activeOpacity={0.85}>
          <Text style={styles.optionText}>Profile</Text>
          <Text style={styles.chev}>{'>'}</Text>
        </TouchableOpacity>

        {/* Sign In removed - app uses session-based auth and explicit Log Out/Sign Up flows */}

        <TouchableOpacity style={styles.optionRow} onPress={() => router.push('/terms' as any)} activeOpacity={0.85}>
          <Text style={styles.optionText}>Terms</Text>
          <Text style={styles.chev}>{'>'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionRow} onPress={() => router.push('/privacy' as any)} activeOpacity={0.85}>
          <Text style={styles.optionText}>Privacy Policy</Text>
          <Text style={styles.chev}>{'>'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => {
            clearSession();
            showToast('Signed out', 'success');
            router.replace('/login');
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.optionText}>Log Out</Text>
          <Text style={styles.chev}>{'>'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F6F4' },
  pageHeader: {
    height: 96,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    paddingTop: 22,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  pageHeaderTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerInner: { flexDirection: 'row', alignItems: 'center' },
  headerBack: { padding: 6, marginRight: 6 },
  container: { flex: 1, padding: 24, paddingTop: 28 },
  optionRow: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#B88253',
  },
  optionText: { color: '#8B3F00', fontSize: 16, fontWeight: '700' },
  chev: { color: '#8B3F00', fontSize: 18 },
});
