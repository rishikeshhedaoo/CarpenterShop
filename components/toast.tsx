import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';

type ToastType = 'success' | 'error' | 'info';

let setToastInternal: ((t: { message: string; type?: ToastType } | null) => void) | null = null;

export function showToast(message: string, type: ToastType = 'info') {
  setToastInternal?.({ message, type });
}

export function ToastContainer() {
  const [toast, setToast] = useState<{ message: string; type?: ToastType } | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setToastInternal = setToast;
    return () => {
      setToastInternal = null;
    };
  }, []);

  useEffect(() => {
    if (toast) {
      Animated.spring(anim, { toValue: 1, useNativeDriver: true }).start();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      // auto hide
      timeoutRef.current = setTimeout(() => setToast(null), 3000) as unknown as number;
    } else {
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [toast, anim]);

  if (!toast) return null;

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });
  const backgroundColor = toast.type === 'error' ? '#D9534F' : toast.type === 'success' ? '#5CB85C' : '#333';

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ translateY }], opacity: anim }]}> 
      <TouchableWithoutFeedback onPress={() => setToast(null)}>
        <View style={[styles.toast, { backgroundColor }]}> 
          <Text style={styles.text}>{toast.message}</Text>
        </View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 40,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    maxWidth: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  text: { color: '#fff', fontWeight: '600' },
});

export default { showToast, ToastContainer };
