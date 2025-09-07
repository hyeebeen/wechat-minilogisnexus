// pages/admin/index.js - 管理员专属页面
const app = getApp()
const authUtils = require('../../utils/auth')
const loginManager = require('../../utils/loginManager')
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    userInfo: {},
    // 平台统计数据
    platformStats: {
      totalUsers: 0,
      totalOrders: 0,
      totalRevenue: 0,
      activeVehicles: 0
    },
    // 用户统计
    userStats: {
      shippers: 0,
      carriers: 0,
      drivers: 0,
      admins: 0
    },
    // 订单统计
    orderStats: [],
    // 最新订单
    recentOrders: [],
    // 系统通知
    systemNotices: []
  },

  onLoad() {
    this.checkAuth()
    this.loadAdminData()
  },

  onShow() {
    this.refreshData()
  },

  onPullDownRefresh() {
    this.loadAdminData()
    wx.stopPullDownRefresh()
  },

  // 检查权限
  checkAuth() {
    const storedUserInfo = wx.getStorageSync('userInfo')
    const currentRole = storedUserInfo ? storedUserInfo.role : null
    if (currentRole !== 'admin') {
      wx.showToast({
        title: '无权限访问',
        icon: 'error'
      })
      wx.navigateBack()
      return
    }

    const userInfo = loginManager.getUserInfo()
    this.setData({ userInfo })
  },

  // 加载管理员数据
  loadAdminData() {
    // 模拟加载平台统计数据
    const mockPlatformStats = {
      totalUsers: 1256,
      totalOrders: 8945,
      totalRevenue: 2856000,
      activeVehicles: 568
    }

    // 模拟用户统计
    const mockUserStats = {
      shippers: 356,
      carriers: 89,
      drivers: 756,
      admins: 12
    }

    // 模拟订单统计
    const mockOrderStats = [
      { status: 'pending', count: 156, label: '待处理' },
      { status: 'in_transit', count: 289, label: '运输中' },
      { status: 'completed', count: 8500, label: '已完成' },
      { status: 'cancelled', count: 45, label: '已取消' }
    ]

    // 模拟最新订单
    const mockRecentOrders = [
      {
        id: 1,
        orderNo: 'PO202401160001',
        shipperName: '华为技术有限公司',
        carrierName: '顺达物流',
        cargoTitle: '广州-深圳 电子产品',
        status: 'in_transit',
        createTime: '2024-01-16 09:30',
        amount: '2000元'
      },
      {
        id: 2,
        orderNo: 'PO202401160002',
        shipperName: '小米科技',
        carrierName: '快运通',
        cargoTitle: '上海-北京 手机配件',
        status: 'pending',
        createTime: '2024-01-16 10:15',
        amount: '1800元'
      }
    ]

    // 模拟系统通知
    const mockSystemNotices = [
      {
        id: 1,
        title: '系统维护通知',
        content: '系统将于今晚23:00-01:00进行维护升级',
        type: 'warning',
        createTime: '2024-01-16 14:30'
      },
      {
        id: 2,
        title: '新功能上线',
        content: '车辆实时监控功能已上线，欢迎体验',
        type: 'info',
        createTime: '2024-01-15 16:20'
      }
    ]

    this.setData({
      platformStats: mockPlatformStats,
      userStats: mockUserStats,
      orderStats: mockOrderStats,
      recentOrders: mockRecentOrders,
      systemNotices: mockSystemNotices
    })
  },

  refreshData() {
    this.loadAdminData()
  },

  // 用户管理
  manageUsers() {
    wx.navigateTo({
      url: '/pages/userManagement/index'
    })
  },

  // 订单监控
  monitorOrders() {
    wx.navigateTo({
      url: '/pages/orderMonitor/index'
    })
  },

  // 数据统计
  statistics() {
    wx.navigateTo({
      url: '/pages/statistics/index'
    })
  },

  // 系统设置
  systemSettings() {
    wx.navigateTo({
      url: '/pages/systemSettings/index'
    })
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/orderDetail/index?id=${id}`
    })
  },

  // 查看通知详情
  viewNoticeDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/noticeDetail/index?id=${id}`
    })
  },

  // 用户角色管理
  roleManagement() {
    wx.navigateTo({
      url: '/pages/roleManagement/index'
    })
  },

  // 权限管理
  permissionManagement() {
    wx.navigateTo({
      url: '/pages/permissionManagement/index'
    })
  },

  // 财务管理
  financeManagement() {
    wx.navigateTo({
      url: '/pages/financeManagement/index'
    })
  },

  // 平台配置
  platformConfig() {
    wx.navigateTo({
      url: '/pages/platformConfig/index'
    })
  },

  // 数据导出
  exportData() {
    wx.showActionSheet({
      itemList: ['导出用户数据', '导出订单数据', '导出财务数据'],
      success: (res) => {
        const actions = ['users', 'orders', 'finance']
        const action = actions[res.tapIndex]
        this.handleDataExport(action)
      }
    })
  },

  // 处理数据导出
  handleDataExport(type) {
    wx.showLoading({
      title: '导出中...'
    })
    
    // 模拟导出过程
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({
        title: '导出成功',
        icon: 'success'
      })
    }, 2000)
  },

  // 系统日志
  systemLogs() {
    wx.navigateTo({
      url: '/pages/systemLogs/index'
    })
  }
}))
