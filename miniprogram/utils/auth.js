// 用户权限管理工具

// 角色权限配置
const ROLE_PERMISSIONS = {
  shipper: {
    name: '货主',
    permissions: [
      'cargo.create',      // 发布货源
      'cargo.manage',      // 管理货源
      'order.view',        // 查看订单
      'order.manage',      // 管理订单
      'payment.view',      // 查看支付
      'payment.manage',    // 管理支付
      'logistics.track'    // 物流跟踪
    ],
    menus: [
      { id: 'cargo', name: '货源管理', icon: 'shop', path: '/pages/cargoManagement/index' },
      { id: 'order', name: '订单中心', icon: 'order', path: '/pages/orderCenter/index' },
      { id: 'payment', name: '支付结算', icon: 'money', path: '/pages/paymentCenter/index' },
      { id: 'logistics', name: '物流跟踪', icon: 'location', path: '/pages/logisticsTrack/index' },
      { id: 'profile', name: '个人中心', icon: 'user', path: '/pages/profile/index' }
    ]
  },
  carrier: {
    name: '承运商',
    permissions: [
      'transport.accept',   // 承接运输
      'fleet.manage',       // 车队管理
      'driver.manage',      // 司机管理
      'order.view',         // 查看订单
      'order.manage',       // 管理订单
      'finance.view',       // 查看财务
      'statistics.view'     // 查看统计
    ],
    menus: [
      { id: 'transport', name: '运输业务', icon: 'vehicle', path: '/pages/transportBusiness/index' },
      { id: 'fleet', name: '车队管理', icon: 'car', path: '/pages/fleetManagement/index' },
      { id: 'driver', name: '司机管理', icon: 'user-circle', path: '/pages/driverManagement/index' },
      { id: 'order', name: '订单中心', icon: 'order', path: '/pages/orderCenter/index' },
      { id: 'finance', name: '财务管理', icon: 'money', path: '/pages/financeManagement/index' },
      { id: 'statistics', name: '数据统计', icon: 'chart', path: '/pages/statistics/index' }
    ]
  },
  driver: {
    name: '司机',
    permissions: [
      'order.accept',       // 接单
      'order.view',         // 查看订单
      'vehicle.manage',     // 车辆管理
      'income.view',        // 查看收益
      'expense.manage',     // 费用管理
      'maintenance.report'  // 维修申报
    ],
    menus: [
      { id: 'order', name: '接单中心', icon: 'order', path: '/pages/orderCenter/index' },
      { id: 'vehicle', name: '车辆管理', icon: 'vehicle', path: '/pages/vehicleManagement/index' },
      { id: 'income', name: '收益管理', icon: 'money', path: '/pages/incomeManagement/index' },
      { id: 'expense', name: '费用管理', icon: 'expense', path: '/pages/costManagement/index' },
      { id: 'maintenance', name: '维修申报', icon: 'tools', path: '/pages/maintenanceForm/index' },
      { id: 'profile', name: '个人中心', icon: 'user', path: '/pages/profile/index' }
    ]
  },
  admin: {
    name: '平台管理员',
    permissions: [
      'user.manage',        // 用户管理
      'role.manage',        // 角色管理
      'system.config',      // 系统配置
      'data.monitor',       // 数据监控
      'audit.manage',       // 审核管理
      'report.view',        // 报表查看
      'all.access'          // 全部权限
    ],
    menus: [
      { id: 'user', name: '用户管理', icon: 'user-group', path: '/pages/userManagement/index' },
      { id: 'audit', name: '审核管理', icon: 'check-circle', path: '/pages/auditManagement/index' },
      { id: 'system', name: '系统配置', icon: 'setting', path: '/pages/systemConfig/index' },
      { id: 'monitor', name: '数据监控', icon: 'monitor', path: '/pages/dataMonitor/index' },
      { id: 'report', name: '报表中心', icon: 'chart-bar', path: '/pages/reportCenter/index' },
      { id: 'log', name: '操作日志', icon: 'history', path: '/pages/operationLog/index' }
    ]
  }
};

// 获取当前用户信息
function getCurrentUser() {
  return wx.getStorageSync('userInfo') || null;
}

// 获取当前用户角色
function getCurrentRole() {
  const userInfo = getCurrentUser();
  return userInfo ? userInfo.role : null;
}

// 获取当前用户权限
function getCurrentPermissions() {
  const role = getCurrentRole();
  return role && ROLE_PERMISSIONS[role] ? ROLE_PERMISSIONS[role].permissions : [];
}

// 检查权限
function hasPermission(permission) {
  const permissions = getCurrentPermissions();
  return permissions.includes(permission) || permissions.includes('all.access');
}

// 检查多个权限（需要全部满足）
function hasAllPermissions(permissionList) {
  return permissionList.every(permission => hasPermission(permission));
}

// 检查多个权限（满足其中一个即可）
function hasAnyPermission(permissionList) {
  return permissionList.some(permission => hasPermission(permission));
}

// 获取角色菜单
function getRoleMenus(role = null) {
  const currentRole = role || getCurrentRole();
  return currentRole && ROLE_PERMISSIONS[currentRole] ? ROLE_PERMISSIONS[currentRole].menus : [];
}

// 获取角色信息
function getRoleInfo(role = null) {
  const currentRole = role || getCurrentRole();
  return currentRole && ROLE_PERMISSIONS[currentRole] ? ROLE_PERMISSIONS[currentRole] : null;
}

// 权限装饰器 - 页面级权限检查
function requirePermission(permission) {
  return function(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = function(...args) {
      if (!hasPermission(permission)) {
        wx.showToast({
          title: '权限不足',
          icon: 'none'
        });
        return;
      }
      return originalMethod.apply(this, args);
    };
    return descriptor;
  };
}

// 页面权限检查中间件
function checkPagePermission(requiredPermissions = []) {
  if (requiredPermissions.length === 0) return true;
  
  const hasAccess = hasAnyPermission(requiredPermissions);
  if (!hasAccess) {
    wx.showModal({
      title: '权限不足',
      content: '您没有访问此页面的权限',
      showCancel: false,
      success: () => {
        wx.navigateBack();
      }
    });
  }
  return hasAccess;
}

// 登录状态检查
function checkLoginStatus() {
  const userInfo = getCurrentUser();
  if (!userInfo || !userInfo.token) {
    wx.showModal({
      title: '未登录',
      content: '请先登录',
      showCancel: false,
      success: () => {
        wx.redirectTo({
          url: '/pages/login/index'
        });
      }
    });
    return false;
  }
  return true;
}

// 认证状态检查
function checkAuthStatus() {
  const userInfo = getCurrentUser();
  if (!userInfo || !userInfo.role) {
    wx.showModal({
      title: '未选择角色',
      content: '请先选择您的角色',
      showCancel: false,
      success: () => {
        wx.redirectTo({
          url: '/pages/roleSelect/index'
        });
      }
    });
    return false;
  }
  
  if (userInfo.authStatus === 'pending') {
    wx.showModal({
      title: '认证审核中',
      content: '您的身份认证正在审核中，请耐心等待',
      showCancel: false
    });
    return false;
  }
  
  if (userInfo.authStatus === 'rejected') {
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
  
  return true;
}

// 完整的页面访问检查
function checkPageAccess(requiredPermissions = []) {
  return checkLoginStatus() && checkAuthStatus() && checkPagePermission(requiredPermissions);
}

// 退出登录
function logout() {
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
      }
    }
  });
}

// 角色切换
function switchRole(newRole) {
  if (!ROLE_PERMISSIONS[newRole]) {
    wx.showToast({
      title: '无效的角色',
      icon: 'none'
    });
    return;
  }
  
  const userInfo = getCurrentUser();
  if (userInfo) {
    userInfo.role = newRole;
    userInfo.authStatus = 'pending'; // 切换角色后需要重新认证
    wx.setStorageSync('userInfo', userInfo);
    
    // 跳转到角色认证页面
    wx.redirectTo({
      url: `/pages/roleAuth/index?role=${newRole}`
    });
  }
}

module.exports = {
  ROLE_PERMISSIONS,
  getCurrentUser,
  getCurrentRole,
  getCurrentPermissions,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  getRoleMenus,
  getRoleInfo,
  requirePermission,
  checkPagePermission,
  checkLoginStatus,
  checkAuthStatus,
  checkPageAccess,
  logout,
  switchRole
};