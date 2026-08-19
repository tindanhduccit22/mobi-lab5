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
import { Dropdown } from 'react-native-element-dropdown';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import { getCustomersApi, getServicesApi, addTransactionApi } from '../api/api';

const executors = [
  { label: 'demo3', value: 'demo3' },
  { label: 'Huyền Trinh', value: 'Huyền Trinh' },
];

export default function AddTransactionScreen({ navigation }) {
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedServices, setSelectedServices] = useState({}); 

  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custData, servData] = await Promise.all([
          getCustomersApi(),
          getServicesApi()
        ]);
        
        const formattedCust = custData.map(c => ({ label: c.name, value: c._id }));
        setCustomers(formattedCust);
        setServices(servData);

        const initialSelected = {};
        servData.forEach(s => {
          initialSelected[s._id] = { selected: false, quantity: 1, userId: null };
        });
        setSelectedServices(initialSelected);

      } catch (err) {
        Alert.alert('Lỗi', 'Không thể lấy dữ liệu');
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const handleToggleService = (id, isChecked) => {
    setSelectedServices(prev => ({
      ...prev,
      [id]: { ...prev[id], selected: isChecked }
    }));
  };

  const handleUpdateQuantity = (id, delta) => {
    setSelectedServices(prev => {
      const current = prev[id].quantity;
      const next = current + delta;
      if (next < 1) return prev; 
      return { ...prev, [id]: { ...prev[id], quantity: next } };
    });
  };

  const handleUpdateExecutor = (id, executorValue) => {
    setSelectedServices(prev => ({
      ...prev,
      [id]: { ...prev[id], userId: executorValue }
    }));
  };

  const calculateTotal = () => {
    let total = 0;
    services.forEach(s => {
      const state = selectedServices[s._id];
      if (state?.selected) {
        total += s.price * state.quantity;
      }
    });
    return total;
  };

  const handleSubmit = async () => {
    if (!selectedCustomer) {
      Alert.alert('Lỗi', 'Vui lòng chọn khách hàng');
      return;
    }
    const payloadServices = [];
    services.forEach(s => {
      const state = selectedServices[s._id];
      if (state?.selected) {
        payloadServices.push({
          _id: s._id,
          quantity: state.quantity,
          userId: state.userId
        });
      }
    });

    if (payloadServices.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất 1 dịch vụ');
      return;
    }

    setSubmitting(true);
    try {
      await addTransactionApi(selectedCustomer, payloadServices);
      Alert.alert('Thành công', 'Đã thêm giao dịch mới', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('Lỗi', err.message || 'Không thể thêm giao dịch');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFFFFF' }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add transaction</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#EF5350" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#EF5350" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} disabled={submitting}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add transaction</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {/* Customer Dropdown */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Customer *</Text>
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            data={customers}
            maxHeight={300}
            labelField="label"
            valueField="value"
            placeholder="Select custommer"
            value={selectedCustomer}
            onChange={item => setSelectedCustomer(item.value)}
          />
        </View>

        {/* Services List */}
        <View style={styles.servicesSection}>
          {services.map(service => {
            const state = selectedServices[service._id];
            const isSelected = state?.selected || false;
            
            return (
              <View key={service._id} style={styles.serviceItem}>
                <View style={styles.serviceHeaderRow}>
                  <BouncyCheckbox
                    size={28}
                    fillColor="#FB923C"
                    unfillColor="#FFFFFF"
                    iconStyle={{ borderColor: '#FB923C' }}
                    innerIconStyle={{ borderWidth: 1.5 }}
                    onPress={(isChecked) => handleToggleService(service._id, isChecked)}
                  />
                  <Text style={[styles.serviceName, !isSelected && { color: '#888' }]}>{service.name}</Text>
                </View>
                
                {isSelected && (
                  <View style={styles.serviceOptionsContainer}>
                    <View style={styles.serviceOptions}>
                      {/* Quantity Control [ - | 1 | + ] */}
                      <View style={styles.quantityControl}>
                        <TouchableOpacity 
                          style={styles.qBtn} 
                          onPress={() => handleUpdateQuantity(service._id, -1)}
                        >
                          <Text style={styles.qBtnText}>-</Text>
                        </TouchableOpacity>
                        
                        <View style={styles.qTextContainer}>
                          <Text style={styles.qText}>{state.quantity}</Text>
                        </View>
                        
                        <TouchableOpacity 
                          style={styles.qBtn} 
                          onPress={() => handleUpdateQuantity(service._id, 1)}
                        >
                          <Text style={styles.qBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>

                      {/* Executor Dropdown */}
                      <Dropdown
                        style={styles.executorDropdown}
                        placeholderStyle={styles.exPlaceholder}
                        selectedTextStyle={styles.exSelected}
                        data={executors}
                        maxHeight={200}
                        labelField="label"
                        valueField="value"
                        placeholder="Executor"
                        value={state.userId}
                        onChange={item => handleUpdateExecutor(service._id, item.value)}
                      />
                    </View>

                    {/* Price */}
                    <Text style={styles.servicePriceLabel}>
                      Price: <Text style={styles.servicePriceValue}>{(service.price * state.quantity).toLocaleString('vi-VN')} đ</Text>
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Footer Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>
              See summary: ({calculateTotal().toLocaleString('vi-VN')} đ)
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EE4D60', // Adjusted to match the header color closely
  },
  header: {
    height: 54,
    backgroundColor: '#EE4D60',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40, // extra padding so list isn't blocked by button
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  dropdown: {
    height: 50,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#999',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#333',
  },
  servicesSection: {
    marginTop: 10,
  },
  serviceItem: {
    marginBottom: 24, // spacing between services
  },
  serviceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 16,
    color: '#555',
    marginLeft: 8,
  },
  serviceOptionsContainer: {
    marginLeft: 42, // indent to align with checkbox text
  },
  serviceOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
    marginRight: 16,
    backgroundColor: '#FFF',
  },
  qBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  qBtnText: {
    fontSize: 16,
    color: '#666',
  },
  qTextContainer: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  qText: {
    fontSize: 16,
    color: '#333',
  },
  executorDropdown: {
    flex: 1,
    height: 40,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
  },
  exPlaceholder: {
    fontSize: 15,
    color: '#999',
  },
  exSelected: {
    fontSize: 15,
    color: '#555',
  },
  servicePriceLabel: {
    fontSize: 15,
    color: '#333',
    fontWeight: 'bold',
  },
  servicePriceValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#EE4D60',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  submitBtn: {
    backgroundColor: '#EE4D60',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
