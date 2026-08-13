import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getUser, removeAuthData } from '../storage/authStorage';
import { getServicesApi, deleteServiceApi } from '../api/api';

export default function SettingScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    getUser().then(setUser);
  }, []);

  const handleClearAllServices = () => {
    Alert.alert(
      'Xóa tất cả dịch vụ',
      'Bạn có chắc chắn muốn xóa TOÀN BỘ các dịch vụ hiện có trên máy chủ không?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa tất cả',
          style: 'destructive',
          onPress: async () => {
            setClearing(true);
            try {
              const services = await getServicesApi();
              if (Array.isArray(services) && services.length > 0) {
                for (const item of services) {
                  try {
                    await deleteServiceApi(item._id);
                  } catch (e) {
                    console.error('Lỗi khi xóa dịch vụ', item._id, e);
                  }
                }
              }
              setClearing(false);
              Alert.alert('Thành công', 'Đã xóa sạch tất cả dịch vụ! Bây giờ bạn có thể thêm dịch vụ mới.', [
                {
                  text: 'OK',
                  onPress: () => {
                    navigation.navigate('HomeTab');
                  },
                },
              ]);
            } catch (err) {
              setClearing(false);
              Alert.alert('Lỗi', err.message || 'Không thể xóa tất cả dịch vụ');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất tài khoản?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            await removeAuthData();
            navigation.getParent()?.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeAreaContainer} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#EF5350" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cài đặt</Text>
      </View>

      <View style={styles.bodyContainer}>
        <View style={styles.content}>
          <View style={styles.profileCard}>
            <Ionicons name="person-circle" size={64} color="#EF5350" />
            <Text style={styles.userName}>{user?.name || 'Huyền Trinh'}</Text>
            <Text style={styles.userPhone}>{user?.phone || '0373007856'}</Text>
          </View>

          {/* Button Clear All Services */}
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={handleClearAllServices}
            disabled={clearing}
            activeOpacity={0.8}
          >
            {clearing ? (
              <ActivityIndicator color="#EF5350" />
            ) : (
              <>
                <Ionicons name="trash-bin-outline" size={20} color="#EF5350" style={styles.btnIcon} />
                <Text style={styles.clearText}>Xóa tất cả dịch vụ hiện có</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Button Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" style={styles.btnIcon} />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeAreaContainer: {
    flex: 1,
    backgroundColor: '#EF5350',
  },
  header: {
    height: 54,
    backgroundColor: '#EF5350',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bodyContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 10,
  },
  userPhone: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  clearBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  clearText: {
    color: '#EF5350',
    fontSize: 15,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    height: 48,
    backgroundColor: '#EF5350',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnIcon: {
    marginRight: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
