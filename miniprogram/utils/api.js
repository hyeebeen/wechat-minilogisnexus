// API 基础配置
const API_BASE_URL = 'https://your-api-domain.com/api';

// 请求封装
function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    
    wx.request({
      url: `${API_BASE_URL}${url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.code === 0) {
            resolve(res.data);
          } else {
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            });
            reject(res.data);
          }
        } else {
          wx.showToast({
            title: '网络请求失败',
            icon: 'none'
          });
          reject({ code: res.statusCode, message: '网络请求失败' });
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络连接失败',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
}

// 用户认证相关API
const authAPI = {
  // 发送手机验证码
  sendSmsCode(phoneNumber) {
    return request('/auth/send-sms', {
      method: 'POST',
      data: { phoneNumber }
    });
  },

  // 手机号验证码登录
  phoneLogin(phoneNumber, verifyCode) {
    return request('/auth/phone-login', {
      method: 'POST',
      data: { phoneNumber, verifyCode }
    });
  },

  // 微信登录
  wechatLogin(code, userInfo) {
    return request('/auth/wechat-login', {
      method: 'POST',
      data: { code, userInfo }
    });
  },

  // 角色选择
  selectRole(role) {
    return request('/auth/select-role', {
      method: 'POST',
      data: { role }
    });
  },

  // 提交角色认证资料
  submitRoleAuth(authData) {
    return request('/auth/role-auth', {
      method: 'POST',
      data: authData
    });
  },

  // 上传文件
  uploadFile(filePath, fileType) {
    return new Promise((resolve, reject) => {
      const token = wx.getStorageSync('token');
      
      wx.uploadFile({
        url: `${API_BASE_URL}/upload`,
        filePath: filePath,
        name: 'file',
        formData: {
          type: fileType
        },
        header: {
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          const data = JSON.parse(res.data);
          if (data.code === 0) {
            resolve(data);
          } else {
            wx.showToast({
              title: data.message || '上传失败',
              icon: 'none'
            });
            reject(data);
          }
        },
        fail: (err) => {
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
          reject(err);
        }
      });
    });
  },

  // 获取用户信息
  getUserInfo() {
    return request('/user/info');
  },

  // 更新用户信息
  updateUserInfo(userInfo) {
    return request('/user/update', {
      method: 'PUT',
      data: userInfo
    });
  },

  // 检查认证状态
  checkAuthStatus() {
    return request('/auth/status');
  }
};

// 角色权限相关API
const roleAPI = {
  // 获取角色权限配置
  getRolePermissions(role) {
    return request(`/role/permissions/${role}`);
  },

  // 获取角色菜单配置
  getRoleMenus(role) {
    return request(`/role/menus/${role}`);
  },

  // 验证权限
  checkPermission(permission) {
    return request('/role/check-permission', {
      method: 'POST',
      data: { permission }
    });
  }
};

// 业务数据相关API
const businessAPI = {
  // 获取首页数据
  getHomeData(role) {
    return request(`/business/home/${role}`);
  },

  // 获取订单列表
  getOrders(params) {
    return request('/business/orders', {
      data: params
    });
  },

  // 获取车辆信息
  getVehicles(params) {
    return request('/business/vehicles', {
      data: params
    });
  },

  // 获取司机信息
  getDrivers(params) {
    return request('/business/drivers', {
      data: params
    });
  }
};

module.exports = {
  request,
  authAPI,
  roleAPI,
  businessAPI
};