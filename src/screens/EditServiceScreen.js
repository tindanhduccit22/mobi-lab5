import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { updateServiceApi } from '../api/api';

export default function EditServiceScreen({ route, navigation }) {
  const { service } = route.params || {};
  const [name, setName] = useState(service?.name || '');
  const [price, setPrice] = useState(service?.price !== undefined ? String(service.price) : '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên dịch vụ!');
      return;
    }
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập giá hợp lệ!');
      return;
    }

    setLoading(true);
    try {
      await updateServiceApi(service._id, name.trim(), numPrice);
      setLoading(false);
      Alert.alert('Thành công', 'Cập nhật dịch vụ thành công!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('MainApp', { screen: 'HomeTab' });
          },
        },
      ]);
    } catch (err) {
      setLoading(false);
      Alert.alert('Lỗi', err.message || 'Không thể cập nhật dịch vụ');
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
        <Text style={styles.headerTitle}>Service</Text>
      </View>

      <View style={styles.bodyContainer}>
        <View style={styles.content}>
          <Text style={styles.label}>
            Service name <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Service name"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
            autoCorrect={false}
          />

          <Text style={[styles.label, { marginTop: 16 }]}>
            Price <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#999"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleUpdate}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Update</Text>
            )}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backBtn: {
    marginRight: 16,
    padding: 4,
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
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  required: {
    color: '#EF5350',
  },
  input: {
    height: 48,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1F2937',
  },
  button: {
    height: 48,
    backgroundColor: '#EF5350',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
