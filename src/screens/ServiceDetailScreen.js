import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getServiceDetailApi, deleteServiceApi } from '../api/api';

export default function ServiceDetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { serviceId, service: initialService } = route.params || {};
  const [service, setService] = useState(initialService || null);
  const [loading, setLoading] = useState(!initialService);
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (serviceId) {
      getServiceDetailApi(serviceId)
        .then((data) => setService(data))
        .catch((err) => console.error('Error fetching detail:', err))
        .finally(() => setLoading(false));
    }
  }, [serviceId]);

  const formatPrice = (p) => (p !== undefined && p !== null ? Number(p).toLocaleString('vi-VN') + ' ₫' : '0 ₫');

  const formatDate = (dateStr) => {
    if (!dateStr) return '12/03/2023 22:56:59';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN');
    } catch {
      return dateStr;
    }
  };

  const handleEdit = () => {
    setMenuVisible(false);
    navigation.navigate('EditService', { service });
  };

  const handleDeletePrompt = () => {
    setMenuVisible(false);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteServiceApi(service._id);
      setDeleting(false);
      setDeleteModalVisible(false);
      Alert.alert('Thành công', 'Đã xóa dịch vụ thành công!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('MainApp', { screen: 'HomeTab' });
          },
        },
      ]);
    } catch (err) {
      setDeleting(false);
      setDeleteModalVisible(false);
      Alert.alert('Lỗi', err.message || 'Không thể xóa dịch vụ này');
    }
  };

  return (
    <SafeAreaView style={styles.safeAreaContainer} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#EF5350" />

      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Service detail</Text>
        <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuBtn}>
          <Ionicons name="ellipsis-vertical" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Main Body */}
      <View style={styles.bodyContainer}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#EF5350" />
          </View>
        ) : service ? (
          <View style={styles.content}>
            <Text style={styles.itemText}>
              <Text style={styles.bold}>Service name: </Text>
              {service.name}
            </Text>
            <Text style={styles.itemText}>
              <Text style={styles.bold}>Price: </Text>
              {formatPrice(service.price)}
            </Text>
            <Text style={styles.itemText}>
              <Text style={styles.bold}>Creator: </Text>
              {service.createdBy || 'Hùng'}
            </Text>
            <Text style={styles.itemText}>
              <Text style={styles.bold}>Time: </Text>
              {formatDate(service.createdAt)}
            </Text>
            <Text style={styles.itemText}>
              <Text style={styles.bold}>Final update: </Text>
              {formatDate(service.updatedAt)}
            </Text>
          </View>
        ) : (
          <View style={styles.center}>
            <Text style={styles.emptyText}>Không tìm thấy thông tin dịch vụ</Text>
          </View>
        )}
      </View>

      {/* Options Menu Dropdown Modal */}
      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={[styles.menuDropdown, { top: insets.top + 48 }]}>
            <TouchableOpacity style={styles.menuItem} onPress={handleEdit}>
              <Ionicons name="create-outline" size={18} color="#333" style={styles.menuIcon} />
              <Text style={styles.menuText}>Sửa dịch vụ</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.menuItem} onPress={handleDeletePrompt}>
              <Ionicons name="trash-outline" size={18} color="#EF5350" style={styles.menuIcon} />
              <Text style={[styles.menuText, { color: '#EF5350' }]}>Xóa dịch vụ</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Delete Warning Confirmation Modal (Screen 6) */}
      <Modal
        visible={deleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.dialogContainer}>
            <Text style={styles.dialogTitle}>Warning</Text>
            <Text style={styles.dialogMessage}>
              Are you sure you want to remove this service? This operation cannot be returned
            </Text>
            <View style={styles.dialogActions}>
              <TouchableOpacity
                onPress={confirmDelete}
                disabled={deleting}
                style={styles.dialogBtn}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#00796B" />
                ) : (
                  <Text style={[styles.dialogBtnText, { color: '#00796B' }]}>DELETE</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDeleteModalVisible(false)}
                style={styles.dialogBtn}
              >
                <Text style={[styles.dialogBtnText, { color: '#00796B' }]}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    marginLeft: 12,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  menuBtn: {
    padding: 4,
  },
  bodyContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#64748B',
  },
  content: {
    padding: 20,
  },
  itemText: {
    fontSize: 15,
    color: '#334155',
    marginBottom: 14,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '700',
    color: '#0F172A',
  },

  /* Dropdown Menu Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  menuDropdown: {
    position: 'absolute',
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    width: 160,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuIcon: {
    marginRight: 10,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },

  /* Delete Confirmation Dialog Styles (Screen 6) */
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  dialogContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    padding: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  dialogMessage: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 24,
  },
  dialogActions: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  dialogBtn: {
    marginLeft: 20,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  dialogBtnText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
