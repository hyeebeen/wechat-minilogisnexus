const superAdmin = require('../../utils/superAdmin')

Component({
  data: {
    isSuperAdmin: false,
    currentRole: 'admin',
    currentRoleName: '平台管理员',
    isExpanded: false,  // 控制面板展开/收缩状态
    autoCollapseTimer: null  // 自动收缩定时器
  },

  lifetimes: {
    attached() {
      this.checkSuperAdminStatus()
    },
    
    detached() {
      // 清理定时器
      if (this.data.autoCollapseTimer) {
        clearTimeout(this.data.autoCollapseTimer)
      }
    }
  },

  methods: {
    /**
     * 检查超级管理员状态
     */
    checkSuperAdminStatus() {
      const isSuperAdmin = superAdmin.isSuperAdminMode()
      const currentRole = superAdmin.getCurrentTestRole()
      
      this.setData({
        isSuperAdmin,
        currentRole,
        currentRoleName: superAdmin.getRoleDisplayName(currentRole),
        isExpanded: isSuperAdmin // 超级管理员模式下初始展开
      })
      
      // 如果是超级管理员模式，3秒后自动收缩
      if (isSuperAdmin) {
        this.startAutoCollapse()
      }
    },

    /**
     * 切换面板展开/收缩状态
     */
    togglePanel() {
      const isExpanded = !this.data.isExpanded
      this.setData({ isExpanded })
      
      // 如果展开，启动自动收缩定时器
      if (isExpanded) {
        this.startAutoCollapse()
      } else {
        this.clearAutoCollapse()
      }
    },

    /**
     * 启动自动收缩定时器
     */
    startAutoCollapse() {
      this.clearAutoCollapse()
      const timer = setTimeout(() => {
        this.setData({ isExpanded: false })
      }, 3000) // 3秒后自动收缩
      
      this.setData({ autoCollapseTimer: timer })
    },

    /**
     * 清理自动收缩定时器
     */
    clearAutoCollapse() {
      if (this.data.autoCollapseTimer) {
        clearTimeout(this.data.autoCollapseTimer)
        this.setData({ autoCollapseTimer: null })
      }
    },

    /**
     * 切换角色
     */
    switchRole() {
      // 切换角色后重新检查状态
      superAdmin.showRoleSwitchDialog(() => {
        // 角色切换成功后的回调
        this.checkSuperAdminStatus()
      })
    },

    /**
     * 启用超级管理员模式
     */
    enableSuperAdmin() {
      wx.showModal({
        title: '启用内测模式',
        content: '启用后可以体验所有角色功能，确定启用吗？',
        success: (res) => {
          if (res.confirm) {
            const success = superAdmin.enableSuperAdminMode()
            if (success) {
              wx.showToast({
                title: '内测模式已启用',
                icon: 'success'
              })
              
              setTimeout(() => {
                wx.reLaunch({
                  url: '/pages/admin/index'
                })
              }, 1500)
            } else {
              wx.showToast({
                title: '启用失败',
                icon: 'error'
              })
            }
          }
        }
      })
    },

    /**
     * 禁用超级管理员模式
     */
    disableSuperAdmin() {
      wx.showModal({
        title: '退出内测模式',
        content: '退出后需要重新登录，确定退出吗？',
        success: (res) => {
          if (res.confirm) {
            const success = superAdmin.disableSuperAdminMode()
            if (success) {
              wx.showToast({
                title: '已退出内测模式',
                icon: 'success'
              })
              
              setTimeout(() => {
                wx.reLaunch({
                  url: '/pages/login/index'
                })
              }, 1500)
            }
          }
        }
      })
    }
  }
})