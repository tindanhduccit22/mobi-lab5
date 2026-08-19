import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Menu, Provider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { getCustomerDetailApi, deleteCustomerApi } from '../api/api';

export default function CustomerDetailScreen({ route, navigation }) {
  const { customerId } = route.params;
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const data = await getCustomerDetailApi(customerId);
      setCustomer(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Không thể lấy thông tin khách hàng');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDetail();
    }, [customerId])
  );

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const handleEdit = () => {
    setMenuVisible(false);
    navigation.navigate('EditCustomer', { customer });
  };

  const handleDelete = () => {
    setMenuVisible(false);
    Alert.alert(
      'Alert',
      'Are you sure you want to remove this client? This will not be possible to return',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'DELETE',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomerApi(customerId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Lỗi', err.message || 'Không thể xóa khách hàng');
            }
          },
        },
      ]
    );
  };

  if (loading && !customer) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFFFFF' }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Customer detail</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#EF5350" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !customer) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFFFFF' }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Customer detail</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error || 'Không tìm thấy dữ liệu'}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.retryText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <Provider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="#EF5350" />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Customer detail</Text>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <TouchableOpacity style={styles.menuButton} onPress={() => setMenuVisible(true)}>
                <Ionicons name="ellipsis-vertical" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            }
          >
            <Menu.Item onPress={handleEdit} title="Edit" />
            <Menu.Item onPress={handleDelete} title="Delete" titleStyle={{ color: 'red' }} />
          </Menu>
        </View>

        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
          {/* General Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>General information</Text>
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.labelBold}>Name: </Text>
                <Text style={styles.value}>{customer.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.labelBold}>Phone: </Text>
                <Text style={styles.value}>{customer.phone}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.labelBold}>Total spent: </Text>
                <Text style={styles.valueTotal}>{customer.totalSpent} đ</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.labelBold}>Time: </Text>
                <Text style={styles.value}>{formatDate(customer.createdAt)}</Text>
              </View>
              <View style={[styles.row, { marginBottom: 0 }]}>
                <Text style={styles.labelBold}>Last update: </Text>
                <Text style={styles.value}>{formatDate(customer.updatedAt)}</Text>
              </View>
            </View>
          </View>

          {/* Transaction history */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Transaction history</Text>
            {customer.transactions && customer.transactions.length > 0 ? (
              customer.transactions.map((tx, index) => (
                <View key={tx._id || index} style={styles.card}>
                  <Text style={styles.txId}>{tx.id} - {formatDate(tx.createdAt)}</Text>
                  {tx.services?.map((service, sIdx) => (
                    <Text key={sIdx} style={styles.txService}>- {service.name}</Text>
                  ))}
                  <Text style={styles.txTotal}>{tx.price} đ</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Chưa có giao dịch nào.</Text>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Provider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EF5350',
  },
  header: {
    height: 54,
    backgroundColor: '#EF5350',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  menuButton: {
    padding: 4,
  },
  placeholder: {
    width: 32,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF5350',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  labelBold: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  value: {
    fontSize: 14,
    color: '#1E293B',
  },
  valueTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EF5350',
  },
  txId: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  txService: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 2,
  },
  txTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EF5350',
    marginTop: 6,
    textAlign: 'right',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    fontStyle: 'italic',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#EF5350',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
