import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TermsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar backgroundColor="#E78600" barStyle="light-content" />
      <LinearGradient colors={["#edb464", "#E78600"]} style={styles.pageHeader}>
        <View style={styles.headerInner}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.pageHeaderTitle}>Terms of Service</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.lastUpdated}>Last updated: January 2026</Text>

        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.paragraph}>
          By accessing or using the Kshitij Enterprises application, you agree to be bound by these
          Terms of Service. If you do not agree to these terms, please do not use our services.
        </Text>

        <Text style={styles.sectionTitle}>2. Use of Services</Text>
        <Text style={styles.paragraph}>
          You agree to use our services only for lawful purposes and in accordance with these
          Terms. You are responsible for maintaining the confidentiality of your account
          credentials and for all activities that occur under your account.
        </Text>

        <Text style={styles.sectionTitle}>3. Purchases and Payments</Text>
        <Text style={styles.paragraph}>
          All purchases made through the app are subject to our payment terms. Prices are
          subject to change without notice. We reserve the right to refuse or cancel orders
          at our discretion.
        </Text>

        <Text style={styles.sectionTitle}>4. Loyalty Points and Rewards</Text>
        <Text style={styles.paragraph}>
          Points earned through our loyalty program have no cash value and cannot be transferred.
          We reserve the right to modify or terminate the rewards program at any time. Points
          may expire if your account is inactive for an extended period.
        </Text>

        <Text style={styles.sectionTitle}>5. Limitation of Liability</Text>
        <Text style={styles.paragraph}>
          To the fullest extent permitted by law, Kshitij Enterprises shall not be liable for any
          indirect, incidental, special, consequential, or punitive damages arising out of
          your use of the services.
        </Text>

        <Text style={styles.sectionTitle}>6. Changes to Terms</Text>
        <Text style={styles.paragraph}>
          We may update these Terms from time to time. We will notify you of any changes by
          posting the new Terms on this page and updating the "Last updated" date.
        </Text>

        <Text style={styles.sectionTitle}>7. Contact Us</Text>
        <Text style={styles.paragraph}>
          If you have any questions about these Terms, please contact us at
          support@kshitijenterprises.com.
        </Text>
      </ScrollView>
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
  container: { flex: 1 },
  contentContainer: { padding: 24, paddingTop: 28 },
  lastUpdated: { color: '#666', fontSize: 14, marginBottom: 20, fontStyle: 'italic' },
  sectionTitle: { color: '#8B3F00', fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  paragraph: { color: '#333', fontSize: 15, lineHeight: 22, marginBottom: 12 },
});
