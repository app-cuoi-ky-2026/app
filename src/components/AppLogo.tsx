import React from 'react';
import { Image, StyleSheet } from 'react-native';

/** Logo ứng dụng ở góc phải tiêu đề (như mock UI) */
export function AppLogo({ size = 32 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/logo.png')}
      style={[styles.logo, { width: size, height: size, borderRadius: size / 2 }]}
    />
  );
}

const styles = StyleSheet.create({ logo: { resizeMode: 'contain' } });
