import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function KamiLogo() {
  return (
    <View style={styles.container}>
      <View style={styles.logoRow}>
        <MaterialCommunityIcons name="flower-tulip-outline" size={42} color="#EF5350" style={styles.icon} />
        <Text style={styles.logoText}>KAMI SPA</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 6,
  },
  logoText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#EF5350',
    letterSpacing: 2,
  },
});
