// mixins/authMixin.js - 权限验证混入
const roleAuth = require('../utils/roleAuth')
const loginManager = require('../utils/loginManager')

/**
 * 权限验证混入
 * 为页面提供统一的权限验证功能
 */
const authMixin = {
  data: {
    userRole: '',
    hasAuth: true
  },

  /**
   * 页面加载时的权限验证
   */
  onLoad(options) {
    this.checkAuth(options)
  },

  /**
   * 页面显示时重新验证权限
   */
  onShow() {
    this.refreshAuth()
  },

  methods: {
    /**
     * 检查页面权限
     */
    checkAuth(options = {}) {
      try {
        // 获取当前页面路径
        const pages = getCurrentPages()
        const currentPage = pages[pages.length - 1]
        const pagePath = '/' + currentPage.route

        // 验证权限
        const hasAuth = roleAuth.checkPagePermission(pagePath, options)
        const userInfo = wx.getStorageSync('userInfo')
        const userRole = userInfo ? userInfo.role : null

        this.setData({
          hasAuth,
          userRole
        })

        return hasAuth
      } catch (error) {
        console.error('权限验证失败:', error)
        this.setData({
          hasAuth: false,
          userRole: ''
        })
        return false
      }
    },

    /**
     * 刷新权限状态
     */
    refreshAuth() {
      const userInfo = wx.getStorageSync('userInfo')
      const userRole = userInfo ? userInfo.role : null
      const hasAuth = !!userRole

      this.setData({
        hasAuth,
        userRole
      })
    },

    /**
     * 检查功能权限
     */
    hasFeaturePermission(feature) {
      return roleAuth.hasFeaturePermission(feature, this.data.userRole)
    },

    /**
     * 安全导航
     */
    navigateWithAuth(url, options = {}) {
      roleAuth.navigateWithAuth({
        url,
        ...options
      })
    },

    /**
     * 安全重定向
     */
    redirectWithAuth(url, options = {}) {
      roleAuth.redirectWithAuth({
        url,
        ...options
      })
    },

    /**
     * 检查是否可以切换角色
     */
    canSwitchRole(targetRole) {
      return roleAuth.canSwitchRole(targetRole)
    },

    /**
     * 获取可访问的菜单
     */
    getAccessibleMenus() {
      return roleAuth.getAccessibleMenus(this.data.userRole)
    },

    /**
     * 权限不足提示
     */
    showNoPermissionTip(message = '您没有权限执行此操作') {
      wx.showModal({
        title: '权限不足',
        content: message,
        showCancel: false
      })
    },

    /**
     * 登录状态检查
     */
    requireLogin(callback) {
      const loginStatus = loginManager.getLoginStatus()
      if (loginStatus === loginManager.LOGIN_STATUS.NOT_LOGIN) {
        wx.showModal({
          title: '需要登录',
          content: '请先登录后再进行操作',
          confirmText: '去登录',
          success: (res) => {
            if (res.confirm) {
              wx.redirectTo({
                url: '/pages/login/index'
              })
            }
          }
        })
        return false
      }

      if (callback && typeof callback === 'function') {
        callback()
      }
      return true
    },

    /**
     * 角色检查
     */
    requireRole(requiredRoles, callback) {
      const currentRole = this.data.userRole
      const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles]

      if (!roles.includes(currentRole)) {
        this.showNoPermissionTip(`此功能仅限${roles.join('、')}使用`)
        return false
      }

      if (callback && typeof callback === 'function') {
        callback()
      }
      return true
    }
  }
}

module.exports = authMixin