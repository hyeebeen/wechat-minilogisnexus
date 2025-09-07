// pages/gasStation/index.js
Page({
  data: {
    searchValue: '',
    region: '广东省',
    sortOptions: ['排序', '距离最近', '价格最低', '评分最高'],
    selectedSort: '排序',
    brands: ['全部品牌', '中石油', '中石化', '壳牌', '中海油'],
    selectedBrand: '全部品牌',
    filters: ['0#/筛选', '92#', '95#', '98#', '柴油'],
    selectedFilter: '0#/筛选',
    cities: [
      '深圳市', '龙岗区', '深圳市', '宝安区', '揭阳市', '阳江市', 
      '中山市', '佛山市', '河源市', '汕头市', '湛江市', '清远市', 
      '江门市', '惠州市', '韶关市', '潮州市', '广州市'
    ],
    selectedCity: '深圳市',
    gasStations: [
      {
        id: 'gs001',
        name: '品牌优选-深圳中新加油站（中石油）',
        address: '龙岗区宝龙街道中国石油中新加油站',
        distance: 14.40,
        price: 6.82,
        originalPrice: 6.91,
        discount: 0.09,
        brand: '中石油'
      },
      {
        id: 'gs002',
        name: '深圳盐田北山中石化加油站（东）',
        address: '盐田区盐田街道北山道161号中国石化',
        distance: 17.91,
        price: 6.76,
        originalPrice: 6.91,
        discount: 0.15,
        brand: '中石化'
      },
      {
        id: 'gs003',
        name: '品牌优选-深圳凯兴加油站（北）',
        address: '宝安区石岩街道中国石油凯兴加油站',
        distance: 23.56,
        price: 6.86,
        originalPrice: 6.91,
        discount: 0.05,
        brand: '中石油'
      },
      {
        id: 'gs004',
        name: '深圳国盛（线下）加油站（南）',
        address: '宝安区航城街道深圳国盛加油站',
        distance: 30.28,
        price: 6.88,
        originalPrice: 6.95,
        discount: 0.07,
        brand: '中石化'
      }
    ]
  },
  onLoad() {
    // 页面加载时的初始化操作
  },
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        active: 2
      })
    }
  },
  // 搜索加油站
  onSearch(e) {
    const value = e.detail.value
    console.log('搜索加油站:', value)
    // 实际应用中这里应该进行搜索操作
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
  // 查看加油站详情
  viewStationDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.showToast({
      title: '加油站详情功能开发中',
      icon: 'none'
    })
  }
})