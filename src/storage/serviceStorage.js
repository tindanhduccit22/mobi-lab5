import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVICES_KEY = '@kami_custom_services_list';
const IS_INITIALIZED_KEY = '@kami_services_initialized';

// Initialize local services to empty array if first time
export const getLocalServices = async () => {
  try {
    const initialized = await AsyncStorage.getItem(IS_INITIALIZED_KEY);
    if (!initialized) {
      // First time initialization: set empty array
      await AsyncStorage.setItem(SERVICES_KEY, JSON.stringify([]));
      await AsyncStorage.setItem(IS_INITIALIZED_KEY, 'true');
      return [];
    }
    const jsonStr = await AsyncStorage.getItem(SERVICES_KEY);
    return jsonStr ? JSON.parse(jsonStr) : [];
  } catch (e) {
    console.error('Lỗi lấy danh sách dịch vụ từ AsyncStorage:', e);
    return [];
  }
};

export const saveLocalServices = async (servicesArray) => {
  try {
    await AsyncStorage.setItem(SERVICES_KEY, JSON.stringify(servicesArray));
    await AsyncStorage.setItem(IS_INITIALIZED_KEY, 'true');
  } catch (e) {
    console.error('Lỗi lưu danh sách dịch vụ vào AsyncStorage:', e);
  }
};

export const resetLocalServicesToEmpty = async () => {
  try {
    await AsyncStorage.setItem(SERVICES_KEY, JSON.stringify([]));
    await AsyncStorage.setItem(IS_INITIALIZED_KEY, 'true');
  } catch (e) {
    console.error('Lỗi reset danh sách dịch vụ:', e);
  }
};
