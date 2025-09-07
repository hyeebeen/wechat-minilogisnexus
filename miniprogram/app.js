// app.js
App({
  globalData: {
    userInfo: null,
    token: null,
    currentRole: null,
    isLoggedIn: false,
    systemInfo: null
  },

  onLaunch() {
    console.log('小程序启动')
    
    try {
      // 获取系统信息
      this.globalData.systemInfo = wx.getSystemInfoSync()
      
      // 初始化微信登录
      this.initWechatLogin()
      
      // 检查登录状态
      this.checkLoginStatus()
      
    } catch (error) {
      console.error('小程序启动失败:', error)
    }
  },

  onShow() {
    console.log('小程序显示')
    
    try {
      // 检查登录状态
      this.checkLoginStatus()
    } catch (error) {
      console.error('检查登录状态失败:', error)
    }
  },

  onHide() {
    console.log('小程序隐藏')
  },

  onError(error) {
    console.error('小程序错误:', error)
  },

  /**
   * 初始化微信登录
   */
  initWechatLogin() {
    try {
      wx.login({
        success: (res) => {
          if (res.code) {
            console.log('微信登录成功，code:', res.code)
            // 这里可以将 code 发送到后端换取 session_key
          } else {
            console.error('微信登录失败:', res.errMsg)
          }
        },
        fail: (error) => {
          console.error('微信登录失败:', error)
        }
      })
    } catch (error) {
      console.error('初始化微信登录失败:', error)
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    try {
      const token = wx.getStorageSync('token')
      const userInfo = wx.getStorageSync('userInfo')
      
      if (token && userInfo) {
        this.globalData.token = token
        this.globalData.userInfo = userInfo
        this.globalData.currentRole = userInfo.currentRole || userInfo.role
        this.globalData.isLoggedIn = true
        
        console.log('用户已登录:', userInfo.username || userInfo.phone)
      } else {
        this.globalData.isLoggedIn = false
        console.log('用户未登录')
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
      this.globalData.isLoggedIn = false
    }
  },

  /**
   * 设置用户信息
   */
  setUserInfo(userInfo) {
    try {
      this.globalData.userInfo = userInfo
      this.globalData.currentRole = userInfo.currentRole || userInfo.role
      this.globalData.isLoggedIn = true
      
      wx.setStorageSync('userInfo', userInfo)
      console.log('用户信息已更新')
    } catch (error) {
      console.error('设置用户信息失败:', error)
    }
  },

  /**
   * 设置登录令牌
   */
  setToken(token) {
    try {
      this.globalData.token = token
      wx.setStorageSync('token', token)
      console.log('登录令牌已更新')
    } catch (error) {
      console.error('设置登录令牌失败:', error)
    }
  },

  /**
   * 清除登录状态
   */
  clearLoginStatus() {
    try {
      this.globalData.userInfo = null
      this.globalData.token = null
      this.globalData.currentRole = null
      this.globalData.isLoggedIn = false
      
      wx.removeStorageSync('userInfo')
      wx.removeStorageSync('token')
      
      console.log('登录状态已清除')
    } catch (error) {
      console.error('清除登录状态失败:', error)
    }
  },

  /**
   * 获取用户信息
   */
  getUserInfo() {
    return this.globalData.userInfo
  },

  /**
   * 获取当前角色
   */
  getCurrentRole() {
    return this.globalData.currentRole
  },

  /**
   * 检查是否已登录
   */
  isLoggedIn() {
    return this.globalData.isLoggedIn
  }
})