import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function ServiceCard({ service, onPress }) {
  const formatPrice = (price) => {
    if (price === undefined || price === null) return '0 ₫';
    return Number(price).toLocaleString('vi-VN') + ' ₫';
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.name} numberOfLines={1} ellipsisMode="tail">
        {service.name}
      </Text>
      <Text style={styles.price}>{formatPrice(service.price)}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginRight: 12,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
});
