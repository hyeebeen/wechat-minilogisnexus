// 登录状态管理工具

const { authAPI } = require('./api');
const { checkLoginStatus, checkAuthStatus } = require('./auth');

// 登录状态常量
const LOGIN_STATUS = {
  NOT_LOGIN: 'not_login',
  LOGGED_IN: 'logged_in',
  ROLE_SELECTED: 'role_selected',
  AUTH_PENDING: 'auth_pending',
  AUTH_APPROVED: 'auth_approved',
  AUTH_REJECTED: 'auth_rejected'
};

// 获取当前登录状态
function getLoginStatus() {
  const userInfo = wx.getStorageSync('userInfo');
  const token = wx.getStorageSync('token');
  
  if (!userInfo || !token) {
    return LOGIN_STATUS.NOT_LOGIN;
  }
  
  if (!userInfo.role) {
    return LOGIN_STATUS.LOGGED_IN;
  }
  
  if (!userInfo.authStatus || userInfo.authStatus === 'pending') {
    return LOGIN_STATUS.AUTH_PENDING;
  }
  
  if (userInfo.authStatus === 'approved') {
    return LOGIN_STATUS.AUTH_APPROVED;
  }
  
  if (userInfo.authStatus === 'rejected') {
    return LOGIN_STATUS.AUTH_REJECTED;
  }
  
  return LOGIN_STATUS.ROLE_SELECTED;
}

// 检查登录状态并跳转
function checkAndRedirect() {
  const status = getLoginStatus();
  
  switch (status) {
    case LOGIN_STATUS.NOT_LOGIN:
      wx.redirectTo({
        url: '/pages/login/index'
      });
      return false;
      
    case LOGIN_STATUS.LOGGED_IN:
      wx.redirectTo({
        url: '/pages/roleSelect/index'
      });
      return false;
      
    case LOGIN_STATUS.AUTH_PENDING:
      const userInfo = wx.getStorageSync('userInfo');
      wx.showModal({
        title: '认证审核中',
        content: '您的身份认证正在审核中，请耐心等待',
        showCancel: false
      });
      return false;
      
    case LOGIN_STATUS.AUTH_REJECTED:
      const rejectedUserInfo = wx.getStorageSync('userInfo');
      wx.showModal({
        title: '认证被拒绝',
        content: '您的身份认证被拒绝，请重新提交认证资料',
        showCancel: false,
        success: () => {
          wx.redirectTo({
            url: `/pages/roleAuth/index?role=${rejectedUserInfo.role}`
          });
        }
      });
      return false;
      
    case LOGIN_STATUS.AUTH_APPROVED:
      return true;
      
    default:
      return false;
  }
}

// 自动登录检查
function autoLogin() {
  return new Promise((resolve, reject) => {
    const userInfo = wx.getStorageSync('userInfo');
    const token = wx.getStorageSync('token');
    
    if (!userInfo || !token) {
      reject(new Error('未登录'));
      return;
    }
    
    // 检查token是否过期
    authAPI.getUserInfo().then((res) => {
      // 更新用户信息
      wx.setStorageSync('userInfo', res.data);
      resolve(res.data);
    }).catch((error) => {
      // token过期或无效，清除本地存储
      wx.removeStorageSync('token');
      wx.removeStorageSync('userInfo');
      reject(error);
    });
  });
}

// 刷新用户信息
function refreshUserInfo() {
  return new Promise((resolve, reject) => {
    authAPI.getUserInfo().then((res) => {
      wx.setStorageSync('userInfo', res.data);
      resolve(res.data);
    }).catch(reject);
  });
}

// 检查认证状态
function checkAuthStatusFromServer() {
  return new Promise((resolve, reject) => {
    authAPI.checkAuthStatus().then((res) => {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        userInfo.authStatus = res.data.authStatus;
        wx.setStorageSync('userInfo', userInfo);
      }
      resolve(res.data);
    }).catch(reject);
  });
}

// 登录成功后的处理
function handleLoginSuccess(loginData) {
  // 保存登录信息
  wx.setStorageSync('token', loginData.token);
  wx.setStorageSync('userInfo', loginData.userInfo);
  
  // 根据用户状态跳转
  const userInfo = loginData.userInfo;
  
  if (!userInfo.role) {
    // 未选择角色
    wx.navigateTo({
      url: '/pages/roleSelect/index'
    });
  } else if (userInfo.authStatus === 'approved') {
    // 认证通过，进入主页
    wx.switchTab({
      url: '/pages/index/index'
    });
  } else if (userInfo.authStatus === 'pending') {
    // 认证审核中
    wx.showModal({
      title: '认证审核中',
      content: '您的身份认证正在审核中，请耐心等待',
      showCancel: false,
      success: () => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }
    });
  } else if (userInfo.authStatus === 'rejected') {
    // 认证被拒绝
    wx.showModal({
      title: '认证被拒绝',
      content: '您的身份认证被拒绝，请重新提交认证资料',
      showCancel: false,
      success: () => {
        wx.navigateTo({
          url: `/pages/roleAuth/index?role=${userInfo.role}`
        });
      }
    });
  } else {
    // 需要认证
    wx.navigateTo({
      url: `/pages/roleAuth/index?role=${userInfo.role}`
    });
  }
}

// 角色选择成功后的处理
function handleRoleSelectSuccess(role) {
  const userInfo = wx.getStorageSync('userInfo');
  if (userInfo) {
    userInfo.role = role;
    userInfo.authStatus = 'pending';
    wx.setStorageSync('userInfo', userInfo);
  }
  
  // 跳转到认证页面
  wx.navigateTo({
    url: `/pages/roleAuth/index?role=${role}`
  });
}

// 认证成功后的处理
function handleAuthSuccess() {
  const userInfo = wx.getStorageSync('userInfo');
  if (userInfo) {
    userInfo.authStatus = 'pending';
    wx.setStorageSync('userInfo', userInfo);
  }
  
  wx.showToast({
    title: '认证资料已提交',
    icon: 'success'
  });
  
  // 跳转到主页
  setTimeout(() => {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }, 1500);
}

// 退出登录
function logout() {
  return new Promise((resolve) => {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除本地存储
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          
          // 跳转到登录页
          wx.redirectTo({
            url: '/pages/login/index'
          });
          
          resolve(true);
        } else {
          resolve(false);
        }
      }
    });
  });
}

// 页面访问权限检查
function checkPageAccess(requiredRole = null, requiredPermissions = []) {
  const status = getLoginStatus();
  
  // 检查登录状态
  if (status === LOGIN_STATUS.NOT_LOGIN) {
    wx.redirectTo({
      url: '/pages/login/index'
    });
    return false;
  }
  
  // 检查角色选择
  if (status === LOGIN_STATUS.LOGGED_IN) {
    wx.redirectTo({
      url: '/pages/roleSelect/index'
    });
    return false;
  }
  
  // 检查认证状态
  if (status === LOGIN_STATUS.AUTH_PENDING) {
    wx.showModal({
      title: '认证审核中',
      content: '您的身份认证正在审核中，请耐心等待',
      showCancel: false
    });
    return false;
  }
  
  if (status === LOGIN_STATUS.AUTH_REJECTED) {
    const userInfo = wx.getStorageSync('userInfo');
    wx.showModal({
      title: '认证被拒绝',
      content: '您的身份认证被拒绝，请重新提交认证资料',
      showCancel: false,
      success: () => {
        wx.redirectTo({
          url: `/pages/roleAuth/index?role=${userInfo.role}`
        });
      }
    });
    return false;
  }
  
  // 检查角色权限
  if (requiredRole) {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo.role !== requiredRole) {
      wx.showToast({
        title: '权限不足',
        icon: 'none'
      });
      return false;
    }
  }
  
  // 检查具体权限
  if (requiredPermissions.length > 0) {
    const { hasAnyPermission } = require('./auth');
    if (!hasAnyPermission(requiredPermissions)) {
      wx.showToast({
        title: '权限不足',
        icon: 'none'
      });
      return false;
    }
  }
  
  return true;
}

// 监听登录状态变化
function onLoginStatusChange(callback) {
  // 这里可以实现登录状态变化的监听机制
  // 比如使用事件总线或者定时检查
  const checkInterval = setInterval(() => {
    const currentStatus = getLoginStatus();
    callback(currentStatus);
  }, 5000); // 每5秒检查一次
  
  return () => {
    clearInterval(checkInterval);
  };
}

// 获取用户角色信息
function getUserRoleInfo() {
  const userInfo = wx.getStorageSync('userInfo');
  if (!userInfo || !userInfo.role) {
    return null;
  }
  
  const { getRoleInfo } = require('./auth');
  return getRoleInfo(userInfo.role);
}

// 检查是否为管理员
function isAdmin() {
  const userInfo = wx.getStorageSync('userInfo');
  return userInfo && userInfo.role === 'admin';
}

// 检查是否为司机
function isDriver() {
  const userInfo = wx.getStorageSync('userInfo');
  return userInfo && userInfo.role === 'driver';
}

// 检查是否为货主
function isShipper() {
  const userInfo = wx.getStorageSync('userInfo');
  return userInfo && userInfo.role === 'shipper';
}

// 检查是否为承运商
function isCarrier() {
  const userInfo = wx.getStorageSync('userInfo');
  return userInfo && userInfo.role === 'carrier';
}

module.exports = {
  LOGIN_STATUS,
  getLoginStatus,
  checkAndRedirect,
  autoLogin,
  refreshUserInfo,
  checkAuthStatusFromServer,
  handleLoginSuccess,
  handleRoleSelectSuccess,
  handleAuthSuccess,
  logout,
  checkPageAccess,
  onLoginStatusChange,
  getUserRoleInfo,
  isAdmin,
  isDriver,
  isShipper,
  isCarrier
};