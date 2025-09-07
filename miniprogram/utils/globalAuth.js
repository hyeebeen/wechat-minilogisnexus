// utils/globalAuth.js - 全局权限管理
const loginManager = require('./loginManager')
const roleAuth = require('./roleAuth')

class GlobalAuth {
  constructor() {
    this.initialized = false
  }

  /**
   * 初始化权限管理器
   */
  init() {
    if (this.initialized) return
    
    this.setupRouteGuard()
    this.setupAuthListener()
    this.initialized = true
  }

  /**
   * 检查认证状态
   */
  checkAuthStatus() {
    const loginStatus = loginManager.getLoginStatus()
    const userInfo = wx.getStorageSync('userInfo')
    const currentRole = userInfo ? userInfo.role : null

    // 如果未登录或角色信息丢失，跳转到登录页
    if (loginStatus === loginManager.LOGIN_STATUS.NOT_LOGIN || !currentRole) {
      const pages = getCurrentPages()
      if (pages && pages.length > 0) {
        const currentPage = pages[pages.length - 1]
        const currentPath = '/' + currentPage.route

        // 如果当前不在公共页面，跳转到登录页
        if (roleAuth.PUBLIC_PAGES && !roleAuth.PUBLIC_PAGES.includes(currentPath)) {
          wx.redirectTo({
            url: '/pages/login/index'
          })
        }
      }
    }
  }

  /**
   * 设置路由守卫
   */
  setupRouteGuard() {
    // 重写wx.navigateTo
    const originalNavigateTo = wx.navigateTo
    wx.navigateTo = (options) => {
      if (this.checkRoutePermission(options.url)) {
        originalNavigateTo.call(wx, options)
      }
    }

    // 重写wx.redirectTo
    const originalRedirectTo = wx.redirectTo
    wx.redirectTo = (options) => {
      if (this.checkRoutePermission(options.url)) {
        originalRedirectTo.call(wx, options)
      }
    }

    // 重写wx.switchTab
    const originalSwitchTab = wx.switchTab
    wx.switchTab = (options) => {
      if (this.checkRoutePermission(options.url)) {
        originalSwitchTab.call(wx, options)
      }
    }
  }

  /**
   * 检查路由权限
   */
  checkRoutePermission(url) {
    try {
      // 提取页面路径
      const pagePath = url.split('?')[0]
      
      // 检查是否为公共页面
      if (roleAuth.PUBLIC_PAGES.includes(pagePath)) {
        return true
      }

      // 检查登录状态
      const loginStatus = loginManager.getLoginStatus()
      if (loginStatus === loginManager.LOGIN_STATUS.NOT_LOGIN) {
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        wx.redirectTo({
          url: '/pages/login/index'
        })
        return false
      }

      // 检查角色权限
      const userInfo = wx.getStorageSync('userInfo')
      const currentRole = userInfo ? userInfo.role : null
      if (!roleAuth.hasPermission(pagePath, currentRole)) {
        wx.showModal({
          title: '访问受限',
          content: '您没有权限访问此页面',
          showCancel: false,
          success: () => {
            const homePage = roleAuth.ROLE_HOME_PAGES[currentRole] || '/pages/index/index'
            wx.redirectTo({
              url: homePage
            })
          }
        })
        return false
      }

      return true
    } catch (error) {
      console.error('路由权限检查失败:', error)
      return true // 出错时允许访问，避免阻塞
    }
  }

  /**
   * 设置认证监听器
   */
  setupAuthListener() {
    // 监听登录状态变化
    wx.onAppShow && wx.onAppShow(() => {
      this.checkAuthStatus()
    })
  }


  /**
   * 清理权限管理器
   */
  destroy() {
    // 恢复原始的导航方法
    // 注意：这里只是示例，实际使用中可能需要更复杂的恢复逻辑
    this.initialized = false
  }
}

// 创建全局实例
const globalAuth = new GlobalAuth()

module.exports = globalAuth