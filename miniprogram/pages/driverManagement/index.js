// pages/driverManagement/index.js
const app = getApp()

Page({
  data: {
    drivers: [],
    searchValue: '',
    activeTab: 0,
    tabs: [
      { title: '全部司机', status: 'all' },
      { title: '在岗司机', status: 'active' },
      { title: '休息中', status: 'rest' }
    ],
    sortOptions: [
      { text: '默认排序', value: 'default' },
      { text: '评分排序', value: 'rating' },
      { text: '工龄排序', value: 'seniority' }
    ],
    currentSort: 'default'
  },

  onLoad() {
    this.loadDrivers();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        active: 3
      });
    }
  },

  // 加载司机数据
  loadDrivers() {
    // 模拟数据，实际项目中应该从API获取
    const mockDrivers = [
      {
        id: 'driver001',
        name: '张三',
        avatar: '',
        phone: '13800138001',
        status: 'active',
        rating: 4.8,
        seniority: 3.5, // 工龄（年）
        completedOrders: 1256,
        vehicleId: 'vehicle001',
        vehiclePlate: '粤B12345'
      },
      {
        id: 'driver002',
        name: '李四',
        avatar: '',
        phone: '13800138002',
        status: 'active',
        rating: 4.5,
        seniority: 2.0,
        completedOrders: 856,
        vehicleId: 'vehicle002',
        vehiclePlate: '粤B54321'
      },
      {
        id: 'driver003',
        name: '王五',
        avatar: '',
        phone: '13800138003',
        status: 'rest',
        rating: 4.9,
        seniority: 5.0,
        completedOrders: 2100,
        vehicleId: 'vehicle003',
        vehiclePlate: '粤B67890'
      },
      {
        id: 'driver004',
        name: '赵六',
        avatar: '',
        phone: '13800138004',
        status: 'active',
        rating: 4.2,
        seniority: 1.5,
        completedOrders: 520,
        vehicleId: 'vehicle004',
        vehiclePlate: '粤B09876'
      },
      {
        id: 'driver005',
        name: '钱七',
        avatar: '',
        phone: '13800138005',
        status: 'rest',
        rating: 4.7,
        seniority: 4.0,
        completedOrders: 1800,
        vehicleId: 'vehicle005',
        vehiclePlate: '粤B13579'
      }
    ];

    this.setData({
      drivers: mockDrivers,
      filteredDrivers: mockDrivers
    });

    this.filterDrivers();
  },

  // 搜索司机
  onSearchChange(e) {
    this.setData({
      searchValue: e.detail.value
    });
    this.filterDrivers();
  },

  // 清除搜索
  onSearchClear() {
    this.setData({
      searchValue: ''
    });
    this.filterDrivers();
  },

  // 标签页切换
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
    this.filterDrivers();
  },

  // 排序方式切换
  onSortChange(e) {
    const { value } = e.currentTarget.dataset;
    this.setData({
      currentSort: value
    });
    this.filterDrivers();
  },

  // 筛选司机列表
  filterDrivers() {
    let result = [...this.data.drivers];
    const { activeTab, searchValue, currentSort, tabs } = this.data;

    // 按标签筛选
    if (tabs[activeTab].status !== 'all') {
      result = result.filter(driver => driver.status === tabs[activeTab].status);
    }

    // 按搜索关键词筛选
    if (searchValue) {
      result = result.filter(driver => 
        driver.name.includes(searchValue) || 
        driver.phone.includes(searchValue) ||
        driver.vehiclePlate.includes(searchValue)
      );
    }

    // 排序
    if (currentSort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (currentSort === 'seniority') {
      result.sort((a, b) => b.seniority - a.seniority);
    }

    this.setData({
      filteredDrivers: result
    });
  },

  // 查看司机详情
  viewDriverDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/driverDetail/index?id=${id}`
    });
  },

  // 拨打电话
  callDriver(e) {
    const { phone } = e.currentTarget.dataset;
    wx.makePhoneCall({
      phoneNumber: phone
    });
  },

  // 添加新司机
  addNewDriver() {
    wx.navigateTo({
      url: '/pages/driverForm/index'
    });
  }
});