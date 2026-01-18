import api from '@/app/api';
import { getSession, loadSession, setSession } from '@/app/session';
import { showToast } from '@/components/toast';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processingData, setProcessingData] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastScanRef = useRef<string | null>(null);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  if (!permission) {
    return <View style={styles.container}><Text style={styles.text}>Requesting camera permission...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No access to camera</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleRetry = () => {
    setError(null);
    setScanned(false);
    setProcessing(false);
    setProcessingData(null);
    lastScanRef.current = null;
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    // Prevent duplicate scans of the same QR code within 3 seconds
    if (scanned || processing) return;
    if (lastScanRef.current === data) return;

    // Clear any existing timeout
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
    }

    setScanned(true);
    setProcessingData(data);
    setProcessing(true);
    setError(null);
    lastScanRef.current = data;

    console.log('QR Scanned data:', data);

    // Send the FULL scanned link to the API (not just extracted code)
    const code = data;

    console.log('Sending full link to API:', code);

    try {
      await loadSession();
      const s = getSession();
      console.log('Current session:', s);

      // Use userid if available, otherwise fall back to mobile
      let userid = s?.userid ?? '';
      const mobile = s?.mobile ?? '';

      console.log('User ID from session:', userid);
      console.log('Mobile from session:', mobile);

      // If userid is empty, try to fetch it now
      if (!userid && mobile) {
        console.log('User ID is empty, fetching user data...');
        try {
          const userData: any = await api.fetchData(mobile);
          console.log('Fetched user data:', userData);
          const data = userData?.data ?? userData;
          userid = data?.UID ?? data?.uid ?? data?.id ?? data?.user_id ?? mobile;
          console.log('Extracted userid:', userid);
          // Update session with the userid
          await setSession({ ...s, userid: String(userid) });
        } catch (err: any) {
          console.log('Failed to fetch user data:', err);
          userid = mobile; // Fallback to mobile
        }
      }

      if (!userid) {
        setProcessing(false);
        setError('User not logged in. Please login to scan QR codes.');
        return;
      }

      console.log('Sending to API:', { userid, code });

      const res = await api.qrScan({ userid: String(userid), code });

      console.log('QR Scan API response:', res);

      const ok = res?.status === 'success' || res?.success === true ||
        (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        showToast(res?.message || 'Scan successful!', 'success');
        router.replace('/payment-success');
      } else {
        // Show proper error message from API
        const errorMessage = res?.message || res?.error || 'QR code validation failed. Please try a different code.';
        setProcessing(false);
        setError(errorMessage);
      }
    } catch (err: unknown) {
      console.log('QR Scan error:', err);
      let errorMessage = 'An unexpected error occurred.';

      if (err instanceof Error) {
        // Parse common error types
        if (err.message.includes('Network request failed') || err.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (err.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else {
          errorMessage = err.message;
        }
      }

      setProcessing(false);
      setError(errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      {/* Camera without children - overlay is positioned absolutely on top */}
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      {/* Overlay positioned absolutely on top of camera */}
      <View style={styles.overlay} pointerEvents="box-none">
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Ionicons name="close" size={30} color="white" />
        </TouchableOpacity>

        {!error && !processing && (
          <View style={styles.scanFrame} pointerEvents="none">
            <Ionicons name="qr-code-outline" size={200} color="rgba(255,255,255,0.5)" />
          </View>
        )}

        {processing && !error && (
          <View style={styles.processingOverlay} pointerEvents="none">
            <View style={styles.processingBox}>
              <ActivityIndicator size="large" color="#fff" style={{ marginBottom: 12 }} />
              <Text style={styles.processingTitle}>Processing scan...</Text>
              <Text style={styles.processingData} numberOfLines={2}>{processingData}</Text>
            </View>
          </View>
        )}

        {error && (
          <View style={styles.errorOverlay}>
            <View style={styles.errorBox}>
              <View style={styles.errorIconContainer}>
                <Ionicons name="alert-circle" size={48} color="#D9534F" />
              </View>
              <Text style={styles.errorTitle}>Scan Failed</Text>
              <Text style={styles.errorMessage}>{error}</Text>
              {processingData && (
                <Text style={styles.errorCode}>Scanned: {processingData.slice(0, 50)}{processingData.length > 50 ? '...' : ''}</Text>
              )}
              <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                <Ionicons name="refresh" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.retryButtonText}>Scan Again</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
                <Text style={styles.cancelButtonText}>Go Back</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  text: { color: '#fff', fontSize: 16, marginBottom: 16 },
  permissionBtn: { backgroundColor: '#fff2b3', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  permissionBtnText: { color: '#8B3F00', fontWeight: '700' },
  camera: { flex: 1, width: '100%' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  closeButton: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 25, padding: 10 },
  scanFrame: { width: 250, height: 250, borderWidth: 2, borderColor: '#fff', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  processingOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
  processingBox: { backgroundColor: 'rgba(0,0,0,0.85)', padding: 24, borderRadius: 16, alignItems: 'center', maxWidth: '85%' },
  processingTitle: { color: '#fff', fontWeight: '700', fontSize: 16, marginBottom: 6 },
  processingData: { color: '#aaa', fontSize: 12, textAlign: 'center' },
  errorOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.85)' },
  errorBox: { backgroundColor: '#1a1a1a', padding: 24, borderRadius: 20, alignItems: 'center', maxWidth: '85%', minWidth: 280, borderWidth: 1, borderColor: '#333' },
  errorIconContainer: { marginBottom: 16, backgroundColor: 'rgba(217, 83, 79, 0.15)', padding: 16, borderRadius: 50 },
  errorTitle: { color: '#fff', fontWeight: '700', fontSize: 20, marginBottom: 12 },
  errorMessage: { color: '#ccc', fontSize: 14, textAlign: 'center', marginBottom: 12, lineHeight: 20 },
  errorCode: { color: '#888', fontSize: 11, textAlign: 'center', marginBottom: 20, fontFamily: 'monospace' },
  retryButton: { backgroundColor: '#D97C20', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 12, width: '100%', justifyContent: 'center' },
  retryButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  cancelButton: { paddingVertical: 10, paddingHorizontal: 20 },
  cancelButtonText: { color: '#888', fontSize: 14 },
});