import api from '@/app/api';
import { getSession, loadSession } from '@/app/session';
import { showToast } from '@/components/toast';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [processingData, setProcessingData] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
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

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    setProcessingData(data);
    setProcessing(true);

    console.log('QR Scanned data:', data);

    // Extract code from URL if it's a URL, otherwise use the raw data
    let code = data;

    // Handle URLs like: https://grippo.org.in/?#=MTAxNjY
    if (data.includes('?#=')) {
      code = data.split('?#=')[1] || data;
    }
    // Handle URLs like: https://grippo.org.in/?code=MTAxNjY
    else if (data.includes('?code=')) {
      code = data.split('?code=')[1]?.split('&')[0] || data;
    }
    // Handle URLs like: https://grippo.org.in/MTAxNjY
    else if (data.includes('grippo.org.in/')) {
      const parts = data.split('grippo.org.in/');
      if (parts[1]) {
        code = parts[1].replace(/^\//, '').split('?')[0] || data;
      }
    }

    console.log('Extracted code:', code);

    try {
      await loadSession();
      const s = getSession();
      const userid = s?.mobile ?? '';

      console.log('Sending to API:', { userid, code });

      const res = await api.qrScan({ userid: String(userid), code });

      console.log('QR Scan API response:', res);

      const ok = res?.status === 'success' || res?.success === true ||
        (typeof res?.status === 'string' && res.status.toLowerCase() === 'ok');

      if (ok) {
        showToast(res?.message || 'Scan successful', 'success');
        router.replace('/payment-success');
      } else {
        showToast(res?.message || 'Scan failed', 'error');
        setScanned(false);
        setProcessing(false);
        setProcessingData(null);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.log('QR Scan error:', message);
      showToast('Scan failed: ' + message, 'error');
      setScanned(false);
      setProcessing(false);
      setProcessingData(null);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={30} color="white" />
          </TouchableOpacity>
          <View style={styles.scanFrame}>
            <Ionicons name="qr-code-outline" size={200} color="rgba(255,255,255,0.5)" />
          </View>
          {processing && (
            <View style={styles.processingOverlay} pointerEvents="none">
              <View style={styles.processingBox}>
                <Text style={styles.processingTitle}>Processing scan...</Text>
                <Text style={styles.processingData}>{processingData}</Text>
                <ActivityIndicator size="large" color="#fff" style={{ marginTop: 12 }} />
              </View>
            </View>
          )}
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  text: { color: '#fff', fontSize: 16, marginBottom: 16 },
  permissionBtn: { backgroundColor: '#fff2b3', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  permissionBtnText: { color: '#8B3F00', fontWeight: '700' },
  camera: { flex: 1, width: '100%' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  closeButton: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 25, padding: 10 },
  scanFrame: { width: 250, height: 250, borderWidth: 2, borderColor: '#fff', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  processingOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  processingBox: { backgroundColor: 'rgba(0,0,0,0.7)', padding: 16, borderRadius: 12, alignItems: 'center', maxWidth: '85%' },
  processingTitle: { color: '#fff', fontWeight: '700', marginBottom: 6 },
  processingData: { color: '#ccc', fontSize: 12 },
});