// pages/index/index.js
const app = getApp()
const authUtils = require('../../utils/auth')
const loginManager = require('../../utils/loginManager')
const mapUtils = require('../../utils/map')

Page({
  data: {
    // 用户信息
    userInfo: {},
    currentRole: '',
    roleInfo: null,
    
    // 欢迎信息
    welcomeMessage: '',
    currentTime: '',
    
    // 当前订单信息
    currentOrder: null,
    hasCurrentOrder: false,
    
    // 地图相关
    mapCenter: {
      latitude: 22.720636, // 深圳龙岗区双拥街地铁C出口（兜底地址）
      longitude: 114.246555
    },
    mapScale: 14,
    markers: [],
    polyline: [],
    
    // 行驶数据
    drivingData: {
      currentSpeed: 0,
      averageSpeed: 0,
      remainingDistance: 0,
      estimatedArrivalTime: '',
      completedPercentage: 0,
      fuelLevel: 80,
      batteryLevel: 60,
      temperature: 26
    },
    
    // 安全提醒
    safetyAlerts: [],
    
    // 无订单时显示的推荐订单
    recommendedOrders: []
  },

  onLoad() {
    this.checkLoginStatus()
    this.updateWelcomeMessage()
    this.getCurrentLocation()
    this.loadCurrentOrderData()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().init()
    }
    this.refreshUserData()
    this.updateCurrentTime()
    
    // 如果是司机角色且有当前订单，开始位置更新
    if (this.data.currentRole === 'driver' && this.data.hasCurrentOrder) {
      this.startLocationUpdate()
    }
  },
  
  onHide() {
    // 停止位置更新
    this.stopLocationUpdate()
  },

  onPullDownRefresh() {
    this.refreshUserData()
    this.getCurrentLocation()
    this.loadCurrentOrderData()
    wx.stopPullDownRefresh()
  },

  // 获取当前位置
  getCurrentLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const { latitude, longitude } = res
        this.setData({
          mapCenter: {
            latitude,
            longitude
          }
        })
        
        // 如果有当前订单，更新当前位置
        if (this.data.currentOrder) {
          const currentOrder = this.data.currentOrder
          currentOrder.currentLocation = {
            latitude,
            longitude
          }
          
          // 更新标记点
          const updatedMarkers = [...this.data.markers]
          if (updatedMarkers.length >= 3) {
            updatedMarkers[2] = {
              ...updatedMarkers[2],
              latitude,
              longitude
            }
            
            this.setData({
              currentOrder,
              markers: updatedMarkers
            })
            
            // 更新行驶数据
            this.setupDrivingData(currentOrder)
          }
        }
      },
      fail: (err) => {
        console.error('获取位置失败:', err)
        wx.showToast({
          title: '获取位置失败，使用默认位置',
          icon: 'none'
        })
      }
    })
  },

  // 检查登录状态
  checkLoginStatus() {
    const loginStatus = loginManager.getLoginStatus()
    if (loginStatus === loginManager.LOGIN_STATUS.NOT_LOGIN) {
      wx.redirectTo({
        url: '/pages/login/index'
      })
      return
    }

    const userInfo = wx.getStorageSync('userInfo')
    const currentRole = userInfo ? userInfo.role : null
    const roleInfo = authUtils.getRoleInfo(currentRole)

    this.setData({
      userInfo,
      currentRole,
      roleInfo
    })
  },

  // 更新欢迎信息
  updateWelcomeMessage() {
    const { userInfo, currentRole } = this.data
    const hour = new Date().getHours()
    let timeGreeting = ''
    
    if (hour < 6) {
      timeGreeting = '凌晨好'
    } else if (hour < 12) {
      timeGreeting = '上午好'
    } else if (hour < 18) {
      timeGreeting = '下午好'
    } else {
      timeGreeting = '晚上好'
    }
    
    const roleNames = {
      'shipper': '货主',
      'carrier': '承运商',
      'driver': '司机',
      'admin': '管理员'
    }
    
    const roleName = roleNames[currentRole] || '用户'
    const userName = userInfo.username || userInfo.nickname || roleName
    
    this.setData({
      welcomeMessage: `${timeGreeting}，${userName}`
    })
  },

  // 更新当前时间
  updateCurrentTime() {
    const now = new Date()
    const timeString = now.toLocaleString('zh-CN', {
      month: 'long',
      day: 'numeric',
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit'
    })
    
    this.setData({
      currentTime: timeString
    })
  },

  // 刷新用户数据
  refreshUserData() {
    this.checkLoginStatus()
    this.updateWelcomeMessage()
    this.updateCurrentTime()
  },
  
  // 加载当前订单数据
  loadCurrentOrderData() {
    const { currentRole } = this.data
    
    // 只有司机角色才需要加载当前订单
    if (currentRole !== 'driver') {
      // 非司机角色跳转到对应的角色首页
      this.redirectToRoleHomePage()
      return
    }
    
    // 实际项目中应该从API获取
    // 这里使用模拟数据，但使用真实地址
    const mockCurrentOrder = {
      id: 'ORD20250821001',
      status: 'in_progress', // in_progress, completed, cancelled
      pickupAddress: {
        name: '北京市朝阳区物流中心',
        latitude: 39.922501,
        longitude: 116.443108
      },
      deliveryAddress: {
        name: '北京市海淀区科技园',
        latitude: 39.959941,
        longitude: 116.300190
      },
      currentLocation: this.data.mapCenter, // 使用当前位置
      cargo: {
        name: '电子设备',
        weight: '2.5吨',
        volume: '12立方米'
      },
      customer: {
        name: '科技有限公司',
        contact: '李经理',
        phone: '13800138000'
      },
      time: {
        pickup: '2025-08-21 09:00',
        estimatedDelivery: '2025-08-21 16:00',
        actualDelivery: null
      },
      payment: {
        amount: 1280,
        status: 'pending' // pending, paid
      }
    }
    
    // 获取路线规划
    this.getRoutePlanning(mockCurrentOrder, (routeData) => {
      if (routeData && routeData.length > 0) {
        mockCurrentOrder.route = routeData
        
        this.setData({
          currentOrder: mockCurrentOrder,
          hasCurrentOrder: true
        })
        
        // 设置地图相关数据
        this.setupMapData(mockCurrentOrder)
        
        // 设置行驶数据
        this.setupDrivingData(mockCurrentOrder)
        
        // 设置安全提醒
        this.setupSafetyAlerts()
      } else {
        // 无法获取路线，加载推荐订单
        this.loadRecommendedOrders()
        
        this.setData({
          currentOrder: null,
          hasCurrentOrder: false
        })
        
        wx.showToast({
          title: '无法获取路线规划',
          icon: 'none'
        })
      }
    })
  },
  
  // 获取路线规划
  getRoutePlanning(order, callback) {
    if (!order || !order.pickupAddress || !order.deliveryAddress) {
      callback([])
      return
    }
    
    // 实际项目中应该调用地图API获取路线规划
    // 这里使用模拟数据
    const origin = order.pickupAddress
    const destination = order.deliveryAddress
    
    mapUtils.getDrivingRoute(origin, destination, (route) => {
      // 确保当前位置在路线上
      // 找到离当前位置最近的路线点
      const currentLocation = order.currentLocation
      let minDistance = Infinity
      let closestPointIndex = 0
      
      route.forEach((point, index) => {
        const distance = mapUtils.calculateDistance(
          currentLocation.latitude, currentLocation.longitude,
          point.latitude, point.longitude
        )
        
        if (distance < minDistance) {
          minDistance = distance
          closestPointIndex = index
        }
      })
      
      // 更新当前位置为路线上最近的点
      order.currentLocation = route[closestPointIndex]
      
      callback(route)
    })
  },
  
  // 设置地图数据
  setupMapData(order) {
    if (!order) return
    
    // 设置地图中心为当前位置
    const mapCenter = order.currentLocation
    
    // 设置标记点
    const markers = [
      {
        id: 1,
        latitude: order.pickupAddress.latitude,
        longitude: order.pickupAddress.longitude,
        title: '取货点',
        iconPath: '/images/pickup.png',
        width: 30,
        height: 30
      },
      {
        id: 2,
        latitude: order.deliveryAddress.latitude,
        longitude: order.deliveryAddress.longitude,
        title: '送货点',
        iconPath: '/images/delivery.png',
        width: 30,
        height: 30
      },
      {
        id: 3,
        latitude: order.currentLocation.latitude,
        longitude: order.currentLocation.longitude,
        title: '当前位置',
        iconPath: '/images/truck.png',
        width: 30,
        height: 30
      }
    ]
    
    // 设置路线
    const polyline = [{
      points: order.route,
      color: '#0052D9',
      width: 4,
      dottedLine: false,
      arrowLine: true
    }]
    
    this.setData({
      mapCenter,
      markers,
      polyline
    })
  },
  
  // 设置行驶数据
  setupDrivingData(order) {
    if (!order || !order.route) return
    
    // 计算剩余距离
    const remainingDistance = this.calculateRemainingDistance(order)
    
    // 计算完成百分比
    const totalDistance = this.calculateTotalDistance(order.route)
    const completedDistance = totalDistance - remainingDistance
    const completedPercentage = Math.round((completedDistance / totalDistance) * 100)
    
    // 计算预计到达时间
    const now = new Date()
    const estimatedArrival = new Date(now.getTime() + remainingDistance * 60000 / 500) // 假设平均速度50km/h
    const estimatedArrivalTime = estimatedArrival.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
    
    // 获取当前速度（实际项目中应该从GPS或车辆传感器获取）
    // 这里使用模拟数据
    const currentSpeed = Math.floor(Math.random() * 20) + 40 // 模拟速度40-60km/h
    
    this.setData({
      'drivingData.currentSpeed': currentSpeed,
      'drivingData.averageSpeed': 50,
      'drivingData.remainingDistance': remainingDistance.toFixed(1),
      'drivingData.estimatedArrivalTime': estimatedArrivalTime,
      'drivingData.completedPercentage': completedPercentage
    })
  },
  
  // 计算路线总距离（公里）
  calculateTotalDistance(route) {
    if (!route || route.length < 2) return 0
    
    let distance = 0
    for (let i = 0; i < route.length - 1; i++) {
      const point1 = route[i]
      const point2 = route[i + 1]
      distance += mapUtils.calculateDistance(
        point1.latitude, point1.longitude,
        point2.latitude, point2.longitude
      )
    }
    
    return distance
  },
  
  // 计算剩余距离（公里）
  calculateRemainingDistance(order) {
    if (!order || !order.route) return 0
    
    // 找到当前位置在路线中的最近点
    const currentLocation = order.currentLocation
    let minDistance = Infinity
    let closestPointIndex = 0
    
    order.route.forEach((point, index) => {
      const distance = mapUtils.calculateDistance(
        currentLocation.latitude, currentLocation.longitude,
        point.latitude, point.longitude
      )
      
      if (distance < minDistance) {
        minDistance = distance
        closestPointIndex = index
      }
    })
    
    // 计算从最近点到终点的距离
    let distance = 0
    for (let i = closestPointIndex; i < order.route.length - 1; i++) {
      const point1 = order.route[i]
      const point2 = order.route[i + 1]
      distance += mapUtils.calculateDistance(
        point1.latitude, point1.longitude,
        point2.latitude, point2.longitude
      )
    }
    
    return distance
  },
  
  // 设置安全提醒
  setupSafetyAlerts() {
    // 实际项目中应该根据路况、天气、驾驶行为等数据生成安全提醒
    // 这里使用模拟数据
    const alerts = []
    
    // 随机添加一些安全提醒
    const alertTypes = [
      { type: 'speed', message: '当前路段限速60km/h，请注意控制车速', level: 'warning', icon: 'error-circle' },
      { type: 'rest', message: '您已连续驾驶3小时，建议休息片刻', level: 'info', icon: 'info-circle' },
      { type: 'weather', message: '前方路段可能有雨，请注意行车安全', level: 'warning', icon: 'help-circle' }
    ]
    
    // 随机选择1-2个提醒
    const alertCount = Math.floor(Math.random() * 2) + 1
    for (let i = 0; i < alertCount; i++) {
      const randomIndex = Math.floor(Math.random() * alertTypes.length)
      alerts.push(alertTypes[randomIndex])
    }
    
    this.setData({
      safetyAlerts: alerts
    })
  },
  
  // 加载推荐订单
  loadRecommendedOrders() {
    // 实际项目中应该从API获取
    // 这里使用模拟数据，但使用真实地址
    const recommendedOrders = [
      {
        id: 'REC001',
        pickupAddress: '北京市朝阳区建国路',
        deliveryAddress: '北京市海淀区中关村',
        distance: '15.8',
        payment: '580',
        time: '今日 14:00'
      },
      {
        id: 'REC002',
        pickupAddress: '北京市东城区王府井',
        deliveryAddress: '北京市西城区金融街',
        distance: '8.2',
        payment: '320',
        time: '今日 16:30'
      },
      {
        id: 'REC003',
        pickupAddress: '北京市丰台区丽泽桥',
        deliveryAddress: '北京市通州区梨园',
        distance: '22.5',
        payment: '760',
        time: '明日 09:00'
      }
    ]
    
    this.setData({
      recommendedOrders
    })
  },
  
  // 开始位置更新
  startLocationUpdate() {
    // 清除之前的定时器
    this.stopLocationUpdate()
    
    // 设置定时器，定期获取位置
    this.locationUpdateTimer = setInterval(() => {
      this.getCurrentLocation()
    }, 10000) // 每10秒更新一次
  },
  
  // 停止位置更新
  stopLocationUpdate() {
    if (this.locationUpdateTimer) {
      clearInterval(this.locationUpdateTimer)
      this.locationUpdateTimer = null
    }
  },
  
  // 完成订单
  completeOrder() {
    // 停止位置更新
    this.stopLocationUpdate()
    
    // 更新订单状态
    const currentOrder = this.data.currentOrder
    currentOrder.status = 'completed'
    currentOrder.time.actualDelivery = new Date().toLocaleString('zh-CN')
    
    this.setData({
      currentOrder
    })
    
    // 显示完成提示
    wx.showToast({
      title: '订单已完成',
      icon: 'success',
      duration: 2000
    })
    
    // 2秒后刷新页面，显示无订单状态
    setTimeout(() => {
      this.setData({
        currentOrder: null,
        hasCurrentOrder: false
      })
      this.loadRecommendedOrders()
    }, 2000)
  },
  
  // 重定向到角色首页
  redirectToRoleHomePage() {
    const { currentRole } = this.data
    
    if (currentRole && currentRole !== 'driver') {
      const rolePages = {
        'shipper': '/pages/shipper/index',
        'carrier': '/pages/carrier/index',
        'admin': '/pages/admin/index'
      }
      
      const targetPage = rolePages[currentRole]
      if (targetPage) {
        wx.redirectTo({
          url: targetPage
        })
      }
    }
  },
  
  // 地图控制 - 放大
  zoomIn() {
    const { mapScale } = this.data
    if (mapScale < 20) {
      this.setData({
        mapScale: mapScale + 1
      })
    }
  },
  
  // 地图控制 - 缩小
  zoomOut() {
    const { mapScale } = this.data
    if (mapScale > 5) {
      this.setData({
        mapScale: mapScale - 1
      })
    }
  },
  
  // 地图控制 - 移动到当前位置
  moveToCurrentLocation() {
    this.getCurrentLocation()
  },
  
  // 接受推荐订单
  acceptRecommendedOrder(e) {
    const { orderid } = e.currentTarget.dataset
    
    // 显示加载中
    wx.showLoading({
      title: '正在接单',
    })
    
    // 模拟接单操作
    setTimeout(() => {
      wx.hideLoading()
      
      wx.showToast({
        title: '接单成功',
        icon: 'success',
        duration: 2000
      })
      
      // 2秒后刷新页面，加载新接的订单
      setTimeout(() => {
        this.loadCurrentOrderData()
      }, 2000)
    }, 1500)
  },
  
  // 联系客户
  contactCustomer() {
    const { currentOrder } = this.data
    if (!currentOrder || !currentOrder.customer || !currentOrder.customer.phone) return
    
    wx.makePhoneCall({
      phoneNumber: currentOrder.customer.phone,
      fail: (err) => {
        console.error('拨打电话失败:', err)
        wx.showToast({
          title: '拨打电话失败',
          icon: 'none'
        })
      }
    })
  },
  
  // 查看订单详情
  viewOrderDetail() {
    const { currentOrder } = this.data
    if (!currentOrder) return
    
    wx.navigateTo({
      url: `/pages/orderDetail/index?id=${currentOrder.id}`
    })
  },
  
  // 导航到目的地
  navigateToDestination() {
    const { currentOrder } = this.data
    if (!currentOrder || !currentOrder.deliveryAddress) return
    
    wx.openLocation({
      latitude: currentOrder.deliveryAddress.latitude,
      longitude: currentOrder.deliveryAddress.longitude,
      name: currentOrder.deliveryAddress.name,
      scale: 18
    })
  },
  
  // 紧急求助
  emergencyHelp() {
    wx.showModal({
      title: '紧急求助',
      content: '确定发送紧急求助信息？',
      confirmText: '确定',
      confirmColor: '#FF0000',
      success: (res) => {
        if (res.confirm) {
          // 显示加载中
          wx.showLoading({
            title: '发送求助信息',
          })
          
          // 获取当前位置
          wx.getLocation({
            type: 'gcj02',
            success: (location) => {
              // 实际项目中应该将位置信息发送到服务器
              // 这里只是模拟
              setTimeout(() => {
                wx.hideLoading()
                
                wx.showToast({
                  title: '求助信息已发送',
                  icon: 'success',
                  duration: 2000
                })
              }, 1500)
            },
            fail: () => {
              wx.hideLoading()
              wx.showToast({
                title: '获取位置失败',
                icon: 'none'
              })
            }
          })
        }
      }
    })
  },
  
  // 切换到日间/夜间模式
  toggleDayNightMode() {
    // 实现日间/夜间模式切换逻辑
    // 这里只是一个示例，实际项目中可能需要更复杂的实现
    const app = getApp()
    if (app.globalData.isDarkMode) {
      app.globalData.isDarkMode = false
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#1A73E8'
      })
    } else {
      app.globalData.isDarkMode = true
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#333333'
      })
    }
    
    // 刷新页面
    this.onShow()
  },
  
  // 展开/收起行驶数据面板
  toggleDrivingDataPanel() {
    this.setData({
      isDrivingDataExpanded: !this.data.isDrivingDataExpanded
    })
  },
  
  // 导航到订单中心
  navigateToOrderCenter() {
    wx.navigateTo({
      url: '/pages/orderCenter/index'
    })
  },
  
  // 导航到车辆管理
  navigateToVehicleManagement() {
    wx.navigateTo({
      url: '/pages/vehicleManagement/index'
    })
  },
  
  // 导航到统计页面
  navigateToStatistics() {
    wx.navigateTo({
      url: '/pages/statistics/index'
    })
  },
  
  // 导航到个人中心
  navigateToProfile() {
    wx.switchTab({
      url: '/pages/profile/index'
    })
  }
})