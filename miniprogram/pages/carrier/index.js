// pages/carrier/index.js - 承运商专属页面
const app = getApp()
const authUtils = require('../../utils/auth')
const loginManager = require('../../utils/loginManager')
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    userInfo: {},
    // 运输订单数据
    orderList: [],
    // 车辆数据
    vehicleList: [],
    // 司机数据
    driverList: [],
    // 统计数据
    statistics: {
      totalOrders: 0,
      activeOrders: 0,
      totalVehicles: 0,
      activeDrivers: 0
    }
  },

  onLoad() {
    this.checkAuth()
    this.loadCarrierData()
  },

  onShow() {
    this.refreshData()
  },

  onPullDownRefresh() {
    this.loadCarrierData()
    wx.stopPullDownRefresh()
  },

  // 检查权限
  checkAuth() {
    const storedUserInfo = wx.getStorageSync('userInfo')
    const currentRole = storedUserInfo ? storedUserInfo.role : null
    if (currentRole !== 'carrier') {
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

  // 加载承运商数据
  loadCarrierData() {
    // 模拟加载运输订单数据
    const mockOrderList = [
      {
        id: 1,
        orderNo: 'CO202401150001',
        shipperName: '华为技术有限公司',
        cargoTitle: '广州-深圳 电子产品',
        origin: '广州市天河区',
        destination: '深圳市南山区',
        cargoType: '电子产品',
        weight: '5吨',
        price: '2000元',
        status: 'assigned',
        driverName: '张师傅',
        vehiclePlate: '粤A12345',
        startTime: '2024-01-16 08:00',
        estimatedArrival: '2024-01-16 18:00'
      },
      {
        id: 2,
        orderNo: 'CO202401140002',
        shipperName: '小米科技',
        cargoTitle: '上海-北京 手机配件',
        origin: '上海市浦东新区',
        destination: '北京市朝阳区',
        cargoType: '手机配件',
        weight: '3吨',
        price: '1800元',
        status: 'in_transit',
        driverName: '李师傅',
        vehiclePlate: '沪B67890',
        startTime: '2024-01-14 09:00',
        estimatedArrival: '2024-01-15 20:00'
      }
    ]

    // 模拟车辆数据
    const mockVehicleList = [
      {
        id: 1,
        plateNumber: '粤A12345',
        driverName: '张师傅',
        vehicleType: '厢式货车',
        loadCapacity: '5吨',
        status: 'busy',
        currentLocation: '广州市天河区',
        lastUpdate: '2024-01-16 10:30'
      },
      {
        id: 2,
        plateNumber: '沪B67890',
        driverName: '李师傅',
        vehicleType: '平板货车',
        loadCapacity: '8吨',
        status: 'available',
        currentLocation: '上海市浦东新区',
        lastUpdate: '2024-01-16 09:45'
      }
    ]

    // 模拟司机数据
    const mockDriverList = [
      {
        id: 1,
        name: '张师傅',
        phone: '13800138001',
        vehiclePlate: '粤A12345',
        rating: 4.8,
        completedOrders: 156,
        status: 'busy',
        joinDate: '2023-06-15'
      },
      {
        id: 2,
        name: '李师傅',
        phone: '13800138002',
        vehiclePlate: '沪B67890',
        rating: 4.6,
        completedOrders: 89,
        status: 'available',
        joinDate: '2023-08-20'
      }
    ]

    this.setData({
      orderList: mockOrderList,
      vehicleList: mockVehicleList,
      driverList: mockDriverList,
      statistics: {
        totalOrders: mockOrderList.length,
        activeOrders: mockOrderList.filter(o => o.status === 'in_transit' || o.status === 'assigned').length,
        totalVehicles: mockVehicleList.length,
        activeDrivers: mockDriverList.filter(d => d.status === 'available' || d.status === 'busy').length
      }
    })
  },

  refreshData() {
    this.loadCarrierData()
  },

  // 接单管理
  manageOrders() {
    wx.navigateTo({
      url: '/pages/orderManagement/index'
    })
  },

  // 车辆调度
  dispatchVehicle() {
    wx.navigateTo({
      url: '/pages/vehicleDispatch/index'
    })
  },

  // 司机管理
  manageDrivers() {
    wx.navigateTo({
      url: '/pages/driverManagement/index'
    })
  },

  // 财务结算
  settlement() {
    wx.navigateTo({
      url: '/pages/settlement/index'
    })
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/orderDetail/index?id=${id}`
    })
  },

  // 查看车辆详情
  viewVehicleDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/vehicleDetail/index?id=${id}`
    })
  },

  // 查看司机详情
  viewDriverDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/driverDetail/index?id=${id}`
    })
  },

  // 联系司机
  callDriver(e) {
    const { phone } = e.currentTarget.dataset
    wx.makePhoneCall({
      phoneNumber: phone
    })
  },

  // 分配订单
  assignOrder(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/assignOrder/index?orderId=${id}`
    })
  }
}))
