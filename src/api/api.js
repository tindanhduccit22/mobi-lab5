import axios from 'axios';
import { getToken } from '../storage/authStorage';
import {
  getLocalServices,
  saveLocalServices,
  resetLocalServicesToEmpty,
} from '../storage/serviceStorage';

const API_BASE_URL = 'https://kami-backend-5rs0.onrender.com';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const loginApi = async (phone, password) => {
  try {
    const response = await apiClient.post('/auth', { phone, password });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(error.response.data.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin!');
    }
    throw new Error('Không thể kết nối đến máy chủ. Vui lòng thử lại sau!');
  }
};

// Fetch services (Returns user's local clean list from AsyncStorage)
export const getServicesApi = async () => {
  try {
    return await getLocalServices();
  } catch (error) {
    return [];
  }
};

// Fetch single service detail
export const getServiceDetailApi = async (id) => {
  try {
    const services = await getLocalServices();
    const item = services.find((s) => s._id === id);
    if (item) return item;
    
    // Fallback try API
    const res = await apiClient.get(`/services/${id}`);
    return res.data;
  } catch (error) {
    throw new Error('Không tìm thấy chi tiết dịch vụ');
  }
};

// Add new service
export const addServiceApi = async (name, price) => {
  try {
    const numPrice = Number(price);
    const newService = {
      _id: 'srv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      name: name,
      price: numPrice,
      createdBy: 'Huyền Trinh',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Try API in background
    try {
      const apiRes = await apiClient.post('/services', { name, price: numPrice });
      if (apiRes.data && apiRes.data._id) {
        newService._id = apiRes.data._id;
        if (apiRes.data.createdAt) newService.createdAt = apiRes.data.createdAt;
      }
    } catch (e) {
      console.log('API sync skipped, saved locally');
    }

    const currentList = await getLocalServices();
    const updatedList = [newService, ...currentList];
    await saveLocalServices(updatedList);

    return newService;
  } catch (error) {
    throw new Error('Không thể thêm dịch vụ');
  }
};

// Update service
export const updateServiceApi = async (id, name, price) => {
  try {
    const numPrice = Number(price);
    const currentList = await getLocalServices();
    const index = currentList.findIndex((s) => s._id === id);

    let updatedItem = null;
    if (index !== -1) {
      updatedItem = {
        ...currentList[index],
        name: name,
        price: numPrice,
        updatedAt: new Date().toISOString(),
      };
      currentList[index] = updatedItem;
      await saveLocalServices([...currentList]);
    }

    // Background sync
    try {
      await apiClient.put(`/services/${id}`, { name, price: numPrice });
    } catch (e) {
      console.log('API update sync skipped');
    }

    return updatedItem || { _id: id, name, price: numPrice };
  } catch (error) {
    throw new Error('Không thể cập nhật dịch vụ');
  }
};

// Delete service
export const deleteServiceApi = async (id) => {
  try {
    const currentList = await getLocalServices();
    const filtered = currentList.filter((s) => s._id !== id);
    await saveLocalServices(filtered);

    // Background sync
    try {
      await apiClient.delete(`/services/${id}`);
    } catch (e) {
      console.log('API delete sync skipped');
    }

    return true;
  } catch (error) {
    throw new Error('Không thể xóa dịch vụ');
  }
};

// Clear all local services to empty array
export const resetAllServicesToEmptyApi = async () => {
  await resetLocalServicesToEmpty();
};

// --- CUSTOMER API ---
export const getCustomersApi = async () => {
  try {
    const response = await apiClient.get('/customers');
    return response.data;
  } catch (error) {
    throw new Error('Không thể lấy danh sách khách hàng');
  }
};

export const addCustomerApi = async (name, phone) => {
  try {
    const response = await apiClient.post('/customers', { name, phone });
    return response.data;
  } catch (error) {
    throw new Error('Không thể thêm khách hàng');
  }
};

export const getCustomerDetailApi = async (id) => {
  try {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
  } catch (error) {
    throw new Error('Không thể lấy thông tin chi tiết khách hàng');
  }
};

export const updateCustomerApi = async (id, name, phone) => {
  try {
    const response = await apiClient.put(`/customers/${id}`, { name, phone });
    return response.data;
  } catch (error) {
    throw new Error('Không thể cập nhật khách hàng');
  }
};

export const deleteCustomerApi = async (id) => {
  try {
    const response = await apiClient.delete(`/customers/${id}`);
    return response.data;
  } catch (error) {
    throw new Error('Không thể xóa khách hàng');
  }
};

// --- TRANSACTION API ---
export const getTransactionsApi = async () => {
  try {
    const response = await apiClient.get('/transactions');
    return response.data;
  } catch (error) {
    throw new Error('Không thể lấy danh sách giao dịch');
  }
};

export const getTransactionDetailApi = async (id) => {
  try {
    const response = await apiClient.get(`/transactions/${id}`);
    return response.data;
  } catch (error) {
    throw new Error('Không thể lấy chi tiết giao dịch');
  }
};

export const addTransactionApi = async (customerId, services) => {
  try {
    const response = await apiClient.post('/transactions', { customerId, services });
    return response.data;
  } catch (error) {
    throw new Error('Không thể thêm giao dịch mới');
  }
};

export const deleteTransactionApi = async (id) => {
  try {
    const response = await apiClient.delete(`/transactions/${id}`);
    return response.data;
  } catch (error) {
    throw new Error('Không thể hủy giao dịch');
  }
};

export default apiClient;
