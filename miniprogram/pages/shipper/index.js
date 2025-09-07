// pages/shipper/index.js - 货主专属页面
const app = getApp()
const authUtils = require('../../utils/auth')
const loginManager = require('../../utils/loginManager')
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    userInfo: {},
    // 货源管理数据
    cargoList: [],
    // 运输订单数据
    orderList: [],
    // 承运商数据
    carrierList: [],
    // 统计数据
    statistics: {
      totalCargo: 0,
      pendingCargo: 0,
      inTransit: 0,
      completed: 0
    }
  },

  onLoad() {
    this.checkAuth()
    this.loadShipperData()
  },

  onShow() {
    this.refreshData()
  },

  onPullDownRefresh() {
    this.loadShipperData()
    wx.stopPullDownRefresh()
  },

  // 检查权限
  checkAuth() {
    const storedUserInfo = wx.getStorageSync('userInfo')
    const currentRole = storedUserInfo ? storedUserInfo.role : null
    if (currentRole !== 'shipper') {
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

  // 加载货主数据
  loadShipperData() {
    // 模拟加载货源数据
    const mockCargoList = [
      {
        id: 1,
        title: '广州-深圳 电子产品',
        origin: '广州市天河区',
        destination: '深圳市南山区',
        cargoType: '电子产品',
        weight: '5吨',
        volume: '20立方米',
        price: '2000元',
        status: 'pending',
        publishTime: '2024-01-15 09:30',
        deadline: '2024-01-20'
      },
      {
        id: 2,
        title: '上海-北京 服装货物',
        origin: '上海市浦东新区',
        destination: '北京市朝阳区',
        cargoType: '服装',
        weight: '3吨',
        volume: '15立方米',
        price: '1800元',
        status: 'in_transit',
        publishTime: '2024-01-10 14:20',
        deadline: '2024-01-18'
      }
    ]

    // 模拟加载运输订单
    const mockOrderList = [
      {
        id: 1,
        orderNo: 'SO202401150001',
        cargoTitle: '广州-深圳 电子产品',
        carrierName: '顺达物流',
        driverName: '张师傅',
        driverPhone: '13800138001',
        status: 'in_transit',
        startTime: '2024-01-16 08:00',
        estimatedArrival: '2024-01-16 18:00'
      }
    ]

    // 模拟承运商数据
    const mockCarrierList = [
      {
        id: 1,
        name: '顺达物流',
        rating: 4.8,
        completedOrders: 156,
        vehicles: 25,
        contact: '李经理',
        phone: '13900139001'
      },
      {
        id: 2,
        name: '快运通',
        rating: 4.6,
        completedOrders: 89,
        vehicles: 18,
        contact: '王经理',
        phone: '13900139002'
      }
    ]

    this.setData({
      cargoList: mockCargoList,
      orderList: mockOrderList,
      carrierList: mockCarrierList,
      statistics: {
        totalCargo: mockCargoList.length,
        pendingCargo: mockCargoList.filter(c => c.status === 'pending').length,
        inTransit: mockOrderList.filter(o => o.status === 'in_transit').length,
        completed: mockOrderList.filter(o => o.status === 'completed').length
      }
    })
  },

  refreshData() {
    this.loadShipperData()
  },

  // 发布货源
  publishCargo() {
    wx.navigateTo({
      url: '/pages/publishCargo/index'
    })
  },

  // 查看货源详情
  viewCargoDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/cargoDetail/index?id=${id}`
    })
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/orderDetail/index?id=${id}`
    })
  },

  // 查看承运商详情
  viewCarrierDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/carrierDetail/index?id=${id}`
    })
  },

  // 联系司机
  callDriver(e) {
    const { phone } = e.currentTarget.dataset
    wx.makePhoneCall({
      phoneNumber: phone
    })
  },

  // 查看报价
  viewQuotes() {
    wx.navigateTo({
      url: '/pages/quotesList/index'
    })
  },

  // 订单跟踪
  trackOrder() {
    wx.navigateTo({
      url: '/pages/orderTracking/index'
    })
  },

  // 评价司机
  rateDriver() {
    wx.navigateTo({
      url: '/pages/driverRating/index'
    })
  }
}))
