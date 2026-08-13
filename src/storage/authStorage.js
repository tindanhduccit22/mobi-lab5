import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@kami_user_token';
const USER_KEY = '@kami_user_info';

export const saveAuthData = async (userObject) => {
  try {
    if (userObject && userObject.token) {
      await AsyncStorage.setItem(TOKEN_KEY, userObject.token);
    }
    if (userObject) {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(userObject));
    }
  } catch (e) {
    console.error('Lỗi khi lưu thông tin đăng nhập vào AsyncStorage:', e);
  }
};

export const getToken = async () => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (e) {
    console.error('Lỗi khi lấy token từ AsyncStorage:', e);
    return null;
  }
};

export const getUser = async () => {
  try {
    const jsonStr = await AsyncStorage.getItem(USER_KEY);
    return jsonStr ? JSON.parse(jsonStr) : null;
  } catch (e) {
    console.error('Lỗi khi lấy thông tin người dùng từ AsyncStorage:', e);
    return null;
  }
};

export const removeAuthData = async () => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error('Lỗi khi xoá dữ liệu đăng nhập khỏi AsyncStorage:', e);
  }
};
