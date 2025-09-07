// pages/chargingStation/index.js
const mockData = require('../../utils/mockData')
const mapUtil = require('../../utils/map')
const icons = require('../../utils/icons')

Page({
  data: {
    searchValue: '',
    region: '广东省',
    sortOptions: ['排序', '距离最近', '价格最低', '功率最高'],
    selectedSort: '排序',
    brands: ['全部品牌', '特来电', '国家电网', '星星充电', '小桔充电'],
    selectedBrand: '全部品牌',
    filters: ['全部功率', '60kW', '120kW', '180kW', '350kW'],
    selectedFilter: '全部功率',
    cities: [
      '深圳市', '龙岗区', '宝安区', '揭阳市', '阳江市', 
      '中山市', '佛山市', '河源市', '汕头市', '湛江市', '清远市', 
      '江门市', '惠州市', '韶关市', '潮州市', '广州市'
    ],
    selectedCity: '深圳市',
    chargingStations: [],
    // 新增视图相关数据
    currentView: 'list', // 'list' 或 'map'
    mapLoaded: false,
    mapContext: null,
    markers: [],
    selectedStation: null,
    showStationInfo: false,
    latitude: 22.54286,
    longitude: 114.05956,
    scale: 14
  },
  onLoad() {
    // 页面加载时的初始化操作
    this.getChargingStationData()
    
    // 读取用户偏好的视图模式
    const preferredView = wx.getStorageSync('preferredChargingView')
    if (preferredView) {
      this.setData({
        currentView: preferredView
      })
    }
  },
  
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        active: 2
      })
    }
  },
  
  onReady() {
    // 页面渲染完成后初始化地图
    if (this.data.currentView === 'map' && !this.data.mapLoaded) {
      this.initMap()
    }
  },
  // 获取充电站数据
  getChargingStationData() {
    // 使用模拟数据
    const chargingStations = mockData.chargingStations || []
    this.setData({ 
      chargingStations 
    }, () => {
      if (this.data.currentView === 'map' && this.data.mapLoaded) {
        this.updateMapMarkers()
      }
    })
  },
  
  // 初始化地图
  initMap() {
    if (!this.data.mapLoaded) {
      this.setData({
        mapLoaded: true
      })
      this.mapContext = wx.createMapContext('chargingStationMap')
      this.updateMapMarkers()
    }
  },
  
  // 更新地图标记点
  updateMapMarkers() {
    const markers = this.data.chargingStations.map((station, index) => {
      return {
        id: index,
        latitude: station.location ? station.location.latitude : station.latitude,
        longitude: station.location ? station.location.longitude : station.longitude,
        width: 32,
        height: 32,
        callout: {
          content: station.name,
          color: '#333333',
          fontSize: 12,
          borderRadius: 4,
          padding: 6,
          display: 'BYCLICK',
          textAlign: 'center'
        },
        iconPath: icons.getChargingStationIcon(station.brand)
      }
    })
    
    this.setData({ markers })
  },
  
  // 切换视图
  switchView(e) {
    const view = e.currentTarget.dataset.view
    if (view === this.data.currentView) return
    
    this.setData({
      currentView: view,
      showStationInfo: false
    }, () => {
      if (view === 'map') {
        // 延迟一下初始化地图，确保视图已经切换完成
        setTimeout(() => {
          if (!this.data.mapLoaded) {
            this.initMap()
          } else {
            // 如果地图已经加载过，只需要更新标记点
            this.updateMapMarkers()
          }
        }, 100)
      }
    })
    
    // 记录用户偏好的视图模式
    wx.setStorageSync('preferredChargingView', view)
  },
  
  // 地图标记点点击事件
  onMarkerTap(e) {
    const markerId = e.detail.markerId
    const station = this.data.chargingStations[markerId]
    
    if (station) {
      this.setData({
        selectedStation: station,
        showStationInfo: true
      })
    }
  },
  
  // 关闭充电站信息卡片
  closeStationInfo() {
    this.setData({
      showStationInfo: false
    })
  },
  
  // 地图控制 - 放大
  zoomIn() {
    const scale = Math.min(20, this.data.scale + 1)
    this.setData({ scale })
  },
  
  // 地图控制 - 缩小
  zoomOut() {
    const scale = Math.max(5, this.data.scale - 1)
    this.setData({ scale })
  },
  
  // 地图控制 - 定位到当前位置
  moveToLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude
        })
        this.mapContext.moveToLocation()
      },
      fail: () => {
        wx.showToast({
          title: '获取位置失败',
          icon: 'none'
        })
      }
    })
  },
  
  // 导航到充电站
  navigateToStation(e) {
    const station = e.currentTarget.dataset.station || this.data.selectedStation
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
  // 搜索充电站
  onSearch(e) {
    const value = e.detail.value
    console.log('搜索充电站:', value)
    // 实际应用中这里应该进行搜索操作
    // 模拟搜索结果
    const filteredStations = mockData.chargingStations.filter(station => 
      station.name.includes(value) || station.address.includes(value)
    )
    this.setData({
      chargingStations: filteredStations.length > 0 ? filteredStations : mockData.chargingStations
    }, () => {
      if (this.data.currentView === 'map' && this.data.mapLoaded) {
        this.updateMapMarkers()
      }
    })
  },
  // 选择地区
  selectRegion() {
    wx.showToast({
      title: '地区选择功能开发中',
      icon: 'none'
    })
  },
  // 选择排序方式
  selectSort() {
    wx.showActionSheet({
      itemList: this.data.sortOptions,
      success: (res) => {
        this.setData({
          selectedSort: this.data.sortOptions[res.tapIndex]
        })
      }
    })
  },
  // 选择品牌
  selectBrand() {
    wx.showActionSheet({
      itemList: this.data.brands,
      success: (res) => {
        this.setData({
          selectedBrand: this.data.brands[res.tapIndex]
        })
      }
    })
  },
  // 选择筛选条件
  selectFilter() {
    wx.showActionSheet({
      itemList: this.data.filters,
      success: (res) => {
        this.setData({
          selectedFilter: this.data.filters[res.tapIndex]
        })
      }
    })
  },
  // 选择城市
  selectCity(e) {
    const city = e.currentTarget.dataset.city
    this.setData({
      selectedCity: city
    })
  },
  // 查看充电站详情
  viewStationDetail(e) {
    const id = e.currentTarget.dataset.id
    if (id) {
      wx.navigateTo({
        url: `/pages/chargingStationDetail/index?id=${id}`
      })
    } else {
      wx.showToast({
        title: '充电站ID不存在',
        icon: 'none'
      })
    }
  }
})