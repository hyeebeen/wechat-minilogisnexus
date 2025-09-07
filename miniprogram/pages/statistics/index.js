// pages/statistics/index.js
Page({
  data: {
    activeTab: 0,
    tabs: ['日统计', '周统计', '月统计', '年统计'],
    statistics: {
      mileage: 477.80,
      fuelConsumption: 45.6,
      cost: 312.50,
      avgSpeed: 65.3
    },
    vehicles: [
      {
        id: 'V001',
        plateNumber: '演示车辆',
        driver: '张三',
        mileage: 477.80,
        fuelConsumption: 45.6,
        cost: 312.50
      }
    ]
  },
  onLoad() {
    // 页面加载时的初始化操作
  },
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        active: 3
      })
    }
  },
  // 切换标签
  onTabChange(e) {
    const index = e.detail.value
    this.setData({
      activeTab: index
    })
    // 根据选中的标签加载不同的统计数据
    this.loadStatisticsData(index)
  },
  // 加载统计数据
  loadStatisticsData(tabIndex) {
    // 实际应用中应该根据不同的时间维度从服务器获取数据
    // 这里使用模拟数据
    const timeRange = this.data.tabs[tabIndex]
    console.log(`加载${timeRange}数据`)
    
    // 模拟不同时间维度的数据
    let statistics = {}
    switch(tabIndex) {
      case 0: // 日统计
        statistics = {
          mileage: 477.80,
          fuelConsumption: 45.6,
          cost: 312.50,
          avgSpeed: 65.3
        }
        break
      case 1: // 周统计
        statistics = {
          mileage: 2345.60,
          fuelConsumption: 220.8,
          cost: 1520.30,
          avgSpeed: 62.7
        }
        break
      case 2: // 月统计
        statistics = {
          mileage: 9876.40,
          fuelConsumption: 945.2,
          cost: 6580.50,
          avgSpeed: 60.2
        }
        break
      case 3: // 年统计
        statistics = {
          mileage: 120345.80,
          fuelConsumption: 11560.5,
          cost: 78950.60,
          avgSpeed: 58.9
        }
        break
    }
    
    this.setData({ statistics })
  },
  // 查看车辆详情
  viewVehicleDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.showToast({
      title: '车辆详情功能开发中',
      icon: 'none'
    })
  }
})