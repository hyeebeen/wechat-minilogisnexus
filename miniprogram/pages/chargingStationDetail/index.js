// pages/chargingStationDetail/index.js
const mockData = require('../../utils/mockData')

Page({
  data: {
    stationId: '',
    station: null,
    activeTab: 0,
    tabs: ['充电桩', '评价', '详情'],
    chargers: [],
    comments: [],
    isCollected: false,
    showShareMenu: false
  },

  onLoad(options) {
    // 获取充电站ID
    const stationId = options.id
    if (stationId) {
      this.setData({ stationId })
      this.getStationDetail(stationId)
    } else {
      wx.showToast({
        title: '参数错误',
        icon: 'error'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 获取充电站详情
  getStationDetail(stationId) {
    // 实际应用中应该从服务器获取数据
    // 这里使用模拟数据
    const station = mockData.chargingStations.find(item => item.id === stationId)
    
    if (station) {
      // 生成模拟充电桩数据
      const chargers = this.generateMockChargers(station)
      
      // 生成模拟评价数据
      const comments = this.generateMockComments()
      
      this.setData({
        station,
        chargers,
        comments
      })
    } else {
      wx.showToast({
        title: '未找到充电站信息',
        icon: 'error'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 生成模拟充电桩数据
  generateMockChargers(station) {
    const totalCount = station.totalCount || 8
    const availableCount = station.availableCount || 5
    const chargers = []
    
    for (let i = 1; i <= totalCount; i++) {
      const isAvailable = i <= availableCount
      chargers.push({
        id: `${station.id}-charger-${i}`,
        name: `${i}号充电桩`,
        power: station.power || '120kW',
        status: isAvailable ? 'AVAILABLE' : 'OCCUPIED',
        price: station.price || 1.82,
        queueCount: isAvailable ? 0 : Math.floor(Math.random() * 3)
      })
    }
    
    return chargers
  },

  // 生成模拟评价数据
  generateMockComments() {
    const comments = []
    const userNames = ['用户1234', '物流车队长', '新能源爱好者', '专业司机', '城市配送']
    const contents = [
      '充电速度很快，位置也好找',
      '服务态度不错，充电桩数量足够',
      '价格比周边便宜，但是高峰期要排队',
      '环境整洁，有休息区可以等待',
      '充电速度一般，但胜在价格便宜'
    ]
    
    for (let i = 0; i < 5; i++) {
      comments.push({
        id: `comment-${i}`,
        userName: userNames[i],
        useIcon: true, // 使用图标代替头像
        content: contents[i],
        rating: 4 + Math.floor(Math.random() * 2), // 4-5星
        time: '2025-08-' + (10 + i)
      })
    }
    
    return comments
  },

  // 切换标签页
  onTabChange(e) {
    const index = e.detail.value
    this.setData({
      activeTab: index
    })
  },

  // 导航到充电站
  navigateToStation() {
    const station = this.data.station
    if (!station) return
    
    const latitude = station.location ? station.location.latitude : station.latitude
    const longitude = station.location ? station.location.longitude : station.longitude
    
    wx.openLocation({
      latitude: latitude,
      longitude: longitude,
      name: station.name,
      address: station.address,
      scale: 18
    })
  },

  // 拨打电话
  callStation() {
    wx.makePhoneCall({
      phoneNumber: '400-1234-5678', // 模拟电话号码
      fail: () => {
        wx.showToast({
          title: '拨打电话失败',
          icon: 'none'
        })
      }
    })
  },

  // 收藏/取消收藏
  toggleCollect() {
    this.setData({
      isCollected: !this.data.isCollected
    })
    
    wx.showToast({
      title: this.data.isCollected ? '收藏成功' : '已取消收藏',
      icon: 'success'
    })
  },

  // 显示/隐藏分享菜单
  toggleShareMenu() {
    this.setData({
      showShareMenu: !this.data.showShareMenu
    })
  },

  // 分享到微信
  shareToWechat() {
    this.toggleShareMenu()
    wx.showToast({
      title: '分享功能开发中',
      icon: 'none'
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },
  
  // 根据设施名称返回对应的图标名称
  getFacilityIcon(facilityName) {
    const iconMap = {
      '便利店': 'shop',
      '咖啡厅': 'coffee',
      '洗手间': 'toilet',
      '免费WiFi': 'wifi',
      '休息区': 'sofa',
      '餐厅': 'food',
      '停车场': 'parking',
      '超市': 'cart'
    }
    
    return iconMap[facilityName] || 'shop'
  }
})