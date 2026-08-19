import React, { useState, useEffect } from 'react';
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
import { getTransactionDetailApi, deleteTransactionApi } from '../api/api';

export default function TransactionDetailScreen({ route, navigation }) {
  const { transactionId } = route.params;
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await getTransactionDetailApi(transactionId);
        setTransaction(data);
      } catch (err) {
        setError(err.message || 'Không thể lấy chi tiết giao dịch');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [transactionId]);

  const handleCancelTransaction = () => {
    setMenuVisible(false);
    Alert.alert(
      'Warning',
      'Are you sure you want to cancel this transaction? This will affect the customer transaction information',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'YES',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTransactionApi(transactionId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Lỗi', err.message || 'Không thể hủy giao dịch');
            }
          }
        }
      ]
    );
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFFFFF' }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chi tiết giao dịch</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#EF5350" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !transaction) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFFFFF' }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chi tiết giao dịch</Text>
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

  // Calculate discount
  const priceBefore = transaction.priceBeforePromotion || transaction.price;
  const price = transaction.price;
  const discount = priceBefore - price;

  return (
    <Provider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="#EF5350" />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transaction detail</Text>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <TouchableOpacity style={styles.menuButton} onPress={() => setMenuVisible(true)}>
                <Ionicons name="ellipsis-vertical" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            }
          >
            <Menu.Item onPress={() => setMenuVisible(false)} title="See more details" />
            <Menu.Item onPress={handleCancelTransaction} title="Cancel transaction" titleStyle={{ color: 'red' }} />
          </Menu>
        </View>

        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
          {/* General Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>General information</Text>
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>Transaction code</Text>
                <Text style={styles.value}>{transaction.id}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Customer</Text>
                <Text style={styles.value}>{transaction.customer?.name}</Text>
              </View>
              <View style={[styles.row, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                <Text style={styles.label}>Creation time</Text>
                <Text style={styles.value}>{formatDate(transaction.createdAt)}</Text>
              </View>
            </View>
          </View>

          {/* Services list */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Services list</Text>
            {transaction.services?.map((service, index) => (
              <View key={service._id || index} style={styles.serviceItem}>
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                </View>
                <View style={styles.serviceDetails}>
                  <Text style={styles.serviceQuantity}>x{service.quantity || 1}</Text>
                  <Text style={styles.servicePrice}>{service.price} đ</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Cost */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cost</Text>
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>Amount of money</Text>
                <Text style={styles.valueBold}>{priceBefore} đ</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Discount</Text>
                <Text style={styles.valueBold}>- {discount > 0 ? discount : 0} đ</Text>
              </View>
              <View style={[styles.row, { borderBottomWidth: 0, paddingBottom: 0, marginTop: 4 }]}>
                <Text style={styles.labelTotal}>Total payment</Text>
                <Text style={styles.valueTotal}>{price} đ</Text>
              </View>
            </View>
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
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  label: {
    fontSize: 14,
    color: '#64748B',
    flex: 1,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    flex: 2,
    textAlign: 'right',
  },
  valueBold: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  labelTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  valueTotal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#EF5350',
  },
  serviceItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceHeader: {
    flex: 1,
    paddingRight: 12,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  serviceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceQuantity: {
    fontSize: 14,
    color: '#64748B',
    marginRight: 12,
  },
  servicePrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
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
