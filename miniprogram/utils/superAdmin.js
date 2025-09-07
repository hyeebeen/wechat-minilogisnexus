/**
 * 超级管理员工具类
 * 用于内测版本的全功能访问和角色切换
 */

class SuperAdmin {
  constructor() {
    this.SUPER_ADMIN_KEY = 'SUPER_ADMIN_MODE'
    this.CURRENT_TEST_ROLE_KEY = 'CURRENT_TEST_ROLE'
    
    // 超级管理员默认信息
    this.superAdminInfo = {
      userId: 'super_admin_001',
      username: '超级管理员',
      phone: '18680571030',
      roles: ['shipper', 'carrier', 'driver', 'admin'],
      permissions: ['all'],
      isSuperAdmin: true,
      isVerified: true, // 平台管理员默认已认证
      verificationStatus: 'approved' // 认证状态：已通过
    }
  }

  /**
   * 启用超级管理员模式
   */
  enableSuperAdminMode() {
    try {
      wx.setStorageSync(this.SUPER_ADMIN_KEY, true)
      wx.setStorageSync('userInfo', this.superAdminInfo)
      wx.setStorageSync('token', 'super_admin_token_' + Date.now())
      wx.setStorageSync(this.CURRENT_TEST_ROLE_KEY, 'admin') // 默认管理员角色
      
      console.log('超级管理员模式已启用')
      return true
    } catch (error) {
      console.error('启用超级管理员模式失败:', error)
      return false
    }
  }

  /**
   * 检查是否为超级管理员模式
   */
  isSuperAdminMode() {
    try {
      return wx.getStorageSync(this.SUPER_ADMIN_KEY) === true
    } catch (error) {
      return false
    }
  }

  /**
   * 获取当前测试角色
   */
  getCurrentTestRole() {
    try {
      return wx.getStorageSync(this.CURRENT_TEST_ROLE_KEY) || 'admin'
    } catch (error) {
      return 'admin'
    }
  }

  /**
   * 切换测试角色
   */
  switchTestRole(role) {
    if (!this.isSuperAdminMode()) {
      console.warn('非超级管理员模式，无法切换角色')
      return false
    }

    const validRoles = ['shipper', 'carrier', 'driver', 'admin']
    if (!validRoles.includes(role)) {
      console.error('无效的角色:', role)
      return false
    }

    try {
      wx.setStorageSync(this.CURRENT_TEST_ROLE_KEY, role)
      
      // 更新用户信息中的当前角色
      const userInfo = wx.getStorageSync('userInfo') || this.superAdminInfo
      userInfo.currentRole = role
      userInfo.phone = '18680571030' // 固定管理员手机号
      
      // 平台管理员角色特殊处理
      if (role === 'admin') {
        userInfo.isVerified = true
        userInfo.verificationStatus = 'approved'
        userInfo.skipAuth = true // 跳过认证流程
        userInfo.adminLevel = 'super' // 超级管理员级别
      } else {
        // 其他角色保持超级管理员权限但模拟对应角色状态
        userInfo.isVerified = true
        userInfo.verificationStatus = 'approved'
        userInfo.skipAuth = false // 其他角色可以体验认证流程
      }
      
      wx.setStorageSync('userInfo', userInfo)
      
      console.log('已切换到测试角色:', role)
      return true
    } catch (error) {
      console.error('切换角色失败:', error)
      return false
    }
  }

  /**
   * 检查当前角色是否需要跳过认证
   */
  shouldSkipAuth() {
    if (!this.isSuperAdminMode()) {
      return false
    }
    
    const currentRole = this.getCurrentTestRole()
    return currentRole === 'admin'
  }

  /**
   * 获取当前角色的用户信息
   */
  getCurrentRoleUserInfo() {
    if (!this.isSuperAdminMode()) {
      return null
    }

    const currentRole = this.getCurrentTestRole()
    const baseInfo = { ...this.superAdminInfo }
    
    // 根据角色调整显示信息
    const roleConfig = {
      'admin': {
        username: '平台管理员',
        department: '平台运营部',
        position: '系统管理员',
        employeeId: 'ADMIN001'
      },
      'shipper': {
        username: '测试货主',
        companyName: '测试物流公司',
        businessLicense: 'TEST123456789'
      },
      'carrier': {
        username: '测试承运商',
        companyName: '测试运输公司',
        fleetSize: 50
      },
      'driver': {
        username: '测试司机',
        driverLicense: 'TEST987654321',
        vehicleNumber: '粤A12345'
      }
    }

    return {
      ...baseInfo,
      currentRole,
      ...roleConfig[currentRole]
    }
  }

  /**
   * 获取角色显示名称
   */
  getRoleDisplayName(role) {
    const roleNames = {
      'shipper': '货主',
      'carrier': '承运商', 
      'driver': '司机',
      'admin': '平台管理员'
    }
    return roleNames[role] || role
  }

  /**
   * 获取角色对应的首页路径
   */
  getRoleHomePage(role) {
    const rolePages = {
      'shipper': '/pages/shipper/index',
      'carrier': '/pages/carrier/index',
      'driver': '/pages/driver/index',
      'admin': '/pages/admin/index'
    }
    return rolePages[role] || '/pages/admin/index'
  }

  /**
   * 禁用超级管理员模式
   */
  disableSuperAdminMode() {
    try {
      wx.removeStorageSync(this.SUPER_ADMIN_KEY)
      wx.removeStorageSync(this.CURRENT_TEST_ROLE_KEY)
      wx.removeStorageSync('userInfo')
      wx.removeStorageSync('token')
      
      console.log('超级管理员模式已禁用')
      return true
    } catch (error) {
      console.error('禁用超级管理员模式失败:', error)
      return false
    }
  }

  /**
   * 刷新底部导航栏
   */
  refreshTabBar() {
    try {
      const pages = getCurrentPages()
      if (pages.length > 0) {
        const currentPage = pages[pages.length - 1]
        if (currentPage.getTabBar && typeof currentPage.getTabBar === 'function') {
          const tabBar = currentPage.getTabBar()
          if (tabBar && typeof tabBar.refreshTabBar === 'function') {
            tabBar.refreshTabBar()
          }
        }
      }
    } catch (error) {
      console.error('刷新底部导航栏失败:', error)
    }
  }

  /**
   * 显示角色切换弹窗
   */
  showRoleSwitchDialog(callback) {
    if (!this.isSuperAdminMode()) {
      return
    }

    const currentRole = this.getCurrentTestRole()
    const roles = [
      { key: 'admin', name: '平台管理员' },
      { key: 'shipper', name: '货主' },
      { key: 'carrier', name: '承运商' },
      { key: 'driver', name: '司机' }
    ]

    wx.showActionSheet({
      itemList: roles.map(role => 
        role.key === currentRole ? `${role.name} (当前)` : role.name
      ),
      success: (res) => {
        const selectedRole = roles[res.tapIndex]
        if (selectedRole.key !== currentRole) {
          this.switchTestRole(selectedRole.key)
          
          wx.showToast({
            title: `已切换到${selectedRole.name}`,
            icon: 'success',
            duration: 1500
          })

          // 执行回调函数
          if (typeof callback === 'function') {
            callback()
          }

          // 刷新底部导航栏
          this.refreshTabBar()

          // 延迟跳转到对应角色首页
          setTimeout(() => {
            wx.reLaunch({
              url: this.getRoleHomePage(selectedRole.key)
            })
          }, 1500)
        } else {
          // 即使选择相同角色，也执行回调
          if (typeof callback === 'function') {
            callback()
          }
        }
      }
    })
  }
}

// 创建单例实例
const superAdmin = new SuperAdmin()

module.exports = superAdmin