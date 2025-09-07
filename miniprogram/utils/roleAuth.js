// utils/roleAuth.js - 角色权限验证中间件

const superAdmin = require('./superAdmin')

/**
 * 角色权限配置
 * 定义每个角色可以访问的页面路径
 */
const ROLE_PERMISSIONS = {
  shipper: [
    '/pages/shipper/index',
    '/pages/index/index',
    '/pages/profile/index',
    '/pages/customerService/index',
    // 货主可访问的其他页面
    '/pages/orderCenter/index',
    '/pages/costManagement/index'
  ],
  carrier: [
    '/pages/carrier/index',
    '/pages/index/index',
    '/pages/profile/index',
    '/pages/customerService/index',
    // 承运商可访问的其他页面
    '/pages/orderCenter/index',
    '/pages/vehicleManagement/index',
    '/pages/driverManagement/index'
  ],
  driver: [
    '/pages/driver/index',
    '/pages/index/index',
    '/pages/profile/index',
    '/pages/customerService/index',
    // 司机可访问的现有功能页面
    '/pages/vehicle/index',
    '/pages/orderCenter/index',
    '/pages/costManagement/index',
    '/pages/costRecord/index',
    '/pages/expenseForm/index',
    '/pages/expenseApproval/index',
    '/pages/maintenanceForm/index',
    '/pages/vehicleHistory/index',
    '/pages/driverDetail/index',
    '/pages/dataSync/index',
    '/pages/syncTest/index',
    '/pages/deviceManagement/index',
    '/pages/devicePurchase/index',
    '/pages/etcService/index',
    '/pages/chargingStation/index',
    '/pages/gasStation/index'
  ],
  admin: [
    '/pages/admin/index',
    '/pages/index/index',
    '/pages/profile/index',
    '/pages/customerService/index',
    // 管理员可访问所有页面
    '/pages/shipper/index',
    '/pages/carrier/index',
    '/pages/driver/index',
    '/pages/orderCenter/index',
    '/pages/costManagement/index',
    '/pages/vehicleManagement/index',
    '/pages/driverManagement/index',
    '/pages/statistics/index',
    '/pages/dataSync/index'
  ]
}

/**
 * 公共页面 - 所有角色都可以访问
 */
const PUBLIC_PAGES = [
  '/pages/login/index',
  '/pages/roleSelect/index',
  '/pages/roleAuth/index',
  '/pages/index/index',
  '/pages/profile/index',
  '/pages/customerService/index'
]

/**
 * 角色默认首页配置
 */
const ROLE_HOME_PAGES = {
  shipper: '/pages/shipper/index',
  carrier: '/pages/carrier/index',
  driver: '/pages/driver/index',
  admin: '/pages/admin/index'
}

/**
 * 检查用户是否有权限访问指定页面
 * @param {string} pagePath - 页面路径
 * @param {string} userRole - 用户角色
 * @returns {boolean} 是否有权限
 */
function hasPermission(pagePath, userRole) {
  // 公共页面所有人都可以访问
  if (PUBLIC_PAGES.includes(pagePath)) {
    return true
  }

  // 检查角色权限
  const rolePermissions = ROLE_PERMISSIONS[userRole] || []
  return rolePermissions.includes(pagePath)
}

/**
 * 页面权限验证中间件
 * 在页面onLoad时调用，验证用户权限
 * @param {string} pagePath - 当前页面路径
 * @param {Object} options - 页面参数
 * @returns {boolean} 验证是否通过
 */
function checkPagePermission(pagePath, options = {}) {
  try {
    // 获取登录管理器
    const loginManager = require('./loginManager')
    
    // 检查登录状态
    const loginStatus = loginManager.getLoginStatus()
    if (loginStatus === loginManager.LOGIN_STATUS.NOT_LOGIN) {
      // 如果不是公共页面，跳转到登录页
      if (!PUBLIC_PAGES.includes(pagePath)) {
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        wx.redirectTo({
          url: '/pages/login/index'
        })
        return false
      }
      return true
    }

    // 获取用户角色
    const userInfo = wx.getStorageSync('userInfo')
    const currentRole = userInfo ? userInfo.role : null
    if (!currentRole) {
      wx.showToast({
        title: '角色信息异常',
        icon: 'error'
      })
      wx.redirectTo({
        url: '/pages/roleSelect/index'
      })
      return false
    }

    // 检查页面权限
    if (!hasPermission(pagePath, currentRole)) {
      wx.showModal({
        title: '访问受限',
        content: '您没有权限访问此页面',
        showCancel: false,
        success: () => {
          // 跳转到角色对应的首页
          const homePage = ROLE_HOME_PAGES[currentRole] || '/pages/index/index'
          wx.redirectTo({
            url: homePage
          })
        }
      })
      return false
    }

    return true
  } catch (error) {
    console.error('权限验证失败:', error)
    wx.showToast({
      title: '权限验证失败',
      icon: 'error'
    })
    return false
  }
}

/**
 * 角色切换权限验证
 * @param {string} targetRole - 目标角色
 * @returns {boolean} 是否允许切换
 */
function canSwitchRole(targetRole) {
  const userInfo = loginManager.getUserInfo()
  if (!userInfo || !userInfo.roles) {
    return false
  }

  // 检查用户是否拥有目标角色
  return userInfo.roles.includes(targetRole)
}

/**
 * 获取用户可访问的菜单项
 * @param {string} userRole - 用户角色
 * @returns {Array} 可访问的菜单项
 */
function getAccessibleMenus(userRole) {
  const allMenus = {
    shipper: [
      { title: '货源管理', path: '/pages/shipper/index', icon: 'package' },
      { title: '订单中心', path: '/pages/orderCenter/index', icon: 'order' },
      { title: '成本管理', path: '/pages/costManagement/index', icon: 'money' }
    ],
    carrier: [
      { title: '承运管理', path: '/pages/carrier/index', icon: 'truck' },
      { title: '车辆管理', path: '/pages/vehicleManagement/index', icon: 'car' },
      { title: '司机管理', path: '/pages/driverManagement/index', icon: 'user' },
      { title: '订单中心', path: '/pages/orderCenter/index', icon: 'order' }
    ],
    driver: [
      { title: '司机工作台', path: '/pages/driver/index', icon: 'user-circle' },
      { title: '车辆信息', path: '/pages/vehicle/index', icon: 'car' },
      { title: '订单中心', path: '/pages/orderCenter/index', icon: 'order' },
      { title: '成本管理', path: '/pages/costManagement/index', icon: 'money' },
      { title: '费用记录', path: '/pages/costRecord/index', icon: 'file' },
      { title: '设备管理', path: '/pages/deviceManagement/index', icon: 'device' },
      { title: '数据同步', path: '/pages/dataSync/index', icon: 'sync' }
    ],
    admin: [
      { title: '管理控制台', path: '/pages/admin/index', icon: 'dashboard' },
      { title: '用户管理', path: '/pages/driverManagement/index', icon: 'user' },
      { title: '车辆管理', path: '/pages/vehicleManagement/index', icon: 'car' },
      { title: '订单监控', path: '/pages/orderCenter/index', icon: 'monitor' },
      { title: '数据统计', path: '/pages/statistics/index', icon: 'chart' },
      { title: '系统设置', path: '/pages/dataSync/index', icon: 'setting' }
    ]
  }

  return allMenus[userRole] || []
}

/**
 * 验证功能权限
 * @param {string} feature - 功能标识
 * @param {string} userRole - 用户角色
 * @returns {boolean} 是否有权限
 */
function hasFeaturePermission(feature, userRole) {
  const featurePermissions = {
    // 订单相关权限
    'order:create': ['shipper', 'admin'],
    'order:accept': ['carrier', 'admin'],
    'order:execute': ['driver', 'admin'],
    'order:manage': ['admin'],
    
    // 用户管理权限
    'user:create': ['admin'],
    'user:edit': ['admin'],
    'user:delete': ['admin'],
    'user:view': ['admin'],
    
    // 车辆管理权限
    'vehicle:create': ['carrier', 'admin'],
    'vehicle:edit': ['carrier', 'driver', 'admin'],
    'vehicle:delete': ['carrier', 'admin'],
    'vehicle:view': ['carrier', 'driver', 'admin'],
    
    // 财务权限
    'finance:view': ['shipper', 'carrier', 'driver', 'admin'],
    'finance:manage': ['admin'],
    'finance:approve': ['carrier', 'admin'],
    
    // 数据权限
    'data:export': ['admin'],
    'data:sync': ['driver', 'admin'],
    'data:backup': ['admin']
  }

  const allowedRoles = featurePermissions[feature] || []
  return allowedRoles.includes(userRole)
}

/**
 * 页面权限装饰器
 * 用于页面JS文件中的权限验证
 */
function withAuth(pageConfig) {
  const originalOnLoad = pageConfig.onLoad || function() {}
  
  pageConfig.onLoad = function(options) {
    // 检查登录状态
    const userInfo = wx.getStorageSync('userInfo');
    const token = wx.getStorageSync('token');
    
    if (!userInfo || !token) {
      wx.reLaunch({
        url: '/pages/login/index'
      });
      return;
    }
    
    // 超级管理员模式检查
    if (superAdmin.isSuperAdminMode()) {
      const currentRole = superAdmin.getCurrentTestRole();
      
      // 平台管理员跳过认证流程
      if (currentRole === 'admin' || superAdmin.shouldSkipAuth()) {
        console.log('超级管理员模式：跳过认证流程');
        originalOnLoad.call(this, options);
        return;
      }
    }
    
    // 检查角色认证状态（非超级管理员模式）
    if (!userInfo.isVerified && !superAdmin.isSuperAdminMode()) {
      wx.navigateTo({
        url: '/pages/roleAuth/index'
      });
      return;
    }
    
    // 获取当前页面路径
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const pagePath = '/' + currentPage.route
    
    // 验证权限
    if (!checkPagePermission(pagePath, options)) {
      return
    }
    
    // 执行原始onLoad
    originalOnLoad.call(this, options)
  }
  
  return pageConfig
}

/**
 * 导航权限检查
 * 在navigateTo前检查权限
 */
function navigateWithAuth(options) {
  const userInfo = wx.getStorageSync('userInfo')
  const currentRole = userInfo ? userInfo.role : null
  
  if (!hasPermission(options.url, currentRole)) {
    wx.showToast({
      title: '无权限访问',
      icon: 'none'
    })
    return
  }
  
  wx.navigateTo(options)
}

/**
 * 重定向权限检查
 */
function redirectWithAuth(options) {
  const userInfo = wx.getStorageSync('userInfo')
  const currentRole = userInfo ? userInfo.role : null
  
  if (!hasPermission(options.url, currentRole)) {
    wx.showToast({
      title: '无权限访问',
      icon: 'none'
    })
    return
  }
  
  wx.redirectTo(options)
}

module.exports = {
  ROLE_PERMISSIONS,
  PUBLIC_PAGES,
  ROLE_HOME_PAGES,
  hasPermission,
  checkPagePermission,
  canSwitchRole,
  getAccessibleMenus,
  hasFeaturePermission,
  withAuth,
  navigateWithAuth,
  redirectWithAuth
}