import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import KamiLogo from '../components/KamiLogo';
import ServiceCard from '../components/ServiceCard';
import { getServicesApi } from '../api/api';
import { getUser } from '../storage/authStorage';

export default function HomeScreen({ navigation }) {
  const [userName, setUserName] = useState('HUYỀN TRINH');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadUserData = async () => {
    const user = await getUser();
    if (user && user.name) {
      setUserName(user.name.toUpperCase());
    }
  };

  const fetchServices = async () => {
    try {
      setError(null);
      const data = await getServicesApi();
      if (Array.isArray(data)) {
        setServices(data);
      }
    } catch (err) {
      console.error('Fetch services error:', err);
      setError(err.message || 'Không thể lấy dữ liệu dịch vụ');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUserData();
      fetchServices();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchServices();
  };

  const handleAddService = () => {
    navigation.navigate('AddService');
  };

  const handleSelectService = (service) => {
    navigation.navigate('ServiceDetail', { serviceId: service._id, service });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#EF5350" />

      {/* Top Header Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{userName}</Text>
        <TouchableOpacity style={styles.userIconBtn} activeOpacity={0.7}>
          <Ionicons name="person-circle-outline" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        {/* Kami Spa Logo */}
        <KamiLogo />

        {/* Section Title Row */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Danh sách dịch vụ</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddService}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Content Body */}
        {loading && !refreshing ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#EF5350" />
            <Text style={styles.loadingText}>Đang tải danh sách dịch vụ...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchServices}>
              <Text style={styles.retryText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={services}
            keyExtractor={(item) => item._id || String(Math.random())}
            renderItem={({ item }) => (
              <ServiceCard
                service={item}
                onPress={() => handleSelectService(item)}
              />
            )}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#EF5350']}
                tintColor="#EF5350"
              />
            }
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Ionicons name="sparkles-outline" size={48} color="#CBD5E1" style={{ marginBottom: 10 }} />
                <Text style={styles.emptyText}>Chưa có dịch vụ nào</Text>
                <Text style={styles.emptySubText}>Bấm nút (+) ở trên để bắt đầu thêm dịch vụ mới</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  userIconBtn: {
    padding: 4,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EF5350',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#64748B',
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#EF5350',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
  },
  emptySubText: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 4,
  },
});
