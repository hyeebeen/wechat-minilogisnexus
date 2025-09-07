// pages/driver/index.js - 司机专属页面
const app = getApp()
const authUtils = require('../../utils/auth')
const loginManager = require('../../utils/loginManager')
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    userInfo: {},
    // 今日数据
    todayData: {
      orders: 0,
      income: 0,
      mileage: 0,
      workHours: 0
    },
    // 订单列表
    orderList: [],
    // 车辆信息
    vehicleInfo: {},
    // 收入统计
    incomeStats: {
      today: 0,
      week: 0,
      month: 0
    }
  },

  onLoad() {
    this.checkAuth()
    this.loadDriverData()
  },

  onShow() {
    this.refreshData()
  },

  onPullDownRefresh() {
    this.loadDriverData()
    wx.stopPullDownRefresh()
  },

  // 检查权限
  checkAuth() {
    const storedUserInfo = wx.getStorageSync('userInfo')
    const currentRole = storedUserInfo ? storedUserInfo.role : null
    if (currentRole !== 'driver') {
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

  // 加载司机数据
  loadDriverData() {
    // 模拟加载今日数据
    const mockTodayData = {
      orders: 3,
      income: 680,
      mileage: 286,
      workHours: 8.5
    }

    // 模拟加载订单数据
    const mockOrderList = [
      {
        id: 1,
        orderNo: 'DO202401160001',
        shipperName: '华为技术有限公司',
        cargoTitle: '广州-深圳 电子产品',
        origin: '广州市天河区华为基地',
        destination: '深圳市南山区科技园',
        cargoType: '电子产品',
        weight: '5吨',
        income: '280元',
        status: 'in_transit',
        startTime: '2024-01-16 08:00',
        estimatedArrival: '2024-01-16 18:00',
        progress: 65
      },
      {
        id: 2,
        orderNo: 'DO202401160002',
        shipperName: '小米科技',
        cargoTitle: '深圳-东莞 手机配件',
        origin: '深圳市南山区小米大厦',
        destination: '东莞市松山湖园区',
        cargoType: '手机配件',
        weight: '2吨',
        income: '180元',
        status: 'pending',
        startTime: '2024-01-16 14:00',
        estimatedArrival: '2024-01-16 17:00',
        progress: 0
      }
    ]

    // 模拟车辆信息
    const mockVehicleInfo = {
      plateNumber: '粤A12345',
      vehicleType: '厢式货车',
      loadCapacity: '5吨',
      fuelType: '柴油',
      status: 'running',
      currentLocation: '广深高速 - 龙华段',
      speed: 65,
      fuelLevel: 75,
      lastMaintenance: '2024-01-10'
    }

    // 模拟收入统计
    const mockIncomeStats = {
      today: 680,
      week: 3200,
      month: 12800
    }

    this.setData({
      todayData: mockTodayData,
      orderList: mockOrderList,
      vehicleInfo: mockVehicleInfo,
      incomeStats: mockIncomeStats
    })
  },

  refreshData() {
    this.loadDriverData()
  },

  // 接单
  takeOrder() {
    wx.navigateTo({
      url: '/pages/orderCenter/index'
    })
  },

  // 导航
  navigation() {
    wx.navigateTo({
      url: '/pages/navigation/index'
    })
  },

  // 上传回单
  uploadReceipt() {
    wx.navigateTo({
      url: '/pages/uploadReceipt/index'
    })
  },

  // 收入查询
  viewIncome() {
    wx.navigateTo({
      url: '/pages/income/index'
    })
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/orderDetail/index?id=${id}`
    })
  },

  // 开始运输
  startTransport(e) {
    const { id } = e.currentTarget.dataset
    wx.showModal({
      title: '确认开始运输',
      content: '确认开始执行此运输订单？',
      success: (res) => {
        if (res.confirm) {
          // 更新订单状态
          const orderList = this.data.orderList.map(order => {
            if (order.id === id) {
              return { ...order, status: 'in_transit', progress: 10 }
            }
            return order
          })
          this.setData({ orderList })
          
          wx.showToast({
            title: '开始运输',
            icon: 'success'
          })
        }
      }
    })
  },

  // 完成运输
  completeTransport(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/completeOrder/index?orderId=${id}`
    })
  },

  // 车辆管理
  vehicleManagement() {
    wx.navigateTo({
      url: '/pages/vehicleManagement/index'
    })
  },

  // 成本记录
  costRecord() {
    wx.navigateTo({
      url: '/pages/costRecord/index'
    })
  },

  // 维修申报
  maintenanceReport() {
    wx.navigateTo({
      url: '/pages/maintenanceForm/index'
    })
  },

  // 联系客服
  contactService() {
    wx.navigateTo({
      url: '/pages/customerService/index'
    })
  }
}))
