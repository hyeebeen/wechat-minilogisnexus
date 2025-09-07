// pages/vehicleManagement/index.js
Page({
  data: {
    vehicles: [
      {
        id: 'V001',
        plateNumber: '粤B12345',
        model: '比亚迪汉EV',
        status: '正常',
        driver: '张三',
        mileage: 12580,
        lastMaintenance: '2025-07-15',
        nextMaintenance: '2025-10-15'
      },
      {
        id: 'V002',
        plateNumber: '粤B54321',
        model: '特斯拉Model 3',
        status: '维修中',
        driver: '李四',
        mileage: 18650,
        lastMaintenance: '2025-06-20',
        nextMaintenance: '2025-09-20'
      },
      {
        id: 'V003',
        plateNumber: '粤B67890',
        model: '小鹏P7',
        status: '正常',
        driver: '王五',
        mileage: 9870,
        lastMaintenance: '2025-08-01',
        nextMaintenance: '2025-11-01'
      },
      {
        id: 'V004',
        plateNumber: '粤B09876',
        model: '蔚来ES6',
        status: '正常',
        driver: '赵六',
        mileage: 15320,
        lastMaintenance: '2025-07-25',
        nextMaintenance: '2025-10-25'
      }
    ],
    searchValue: '',
    filterStatus: '',
    statusOptions: [
      { text: '全部状态', value: '' },
      { text: '正常', value: '正常' },
      { text: '维修中', value: '维修中' },
      { text: '报废', value: '报废' }
    ]
  },

  onLoad(options) {
    // 页面加载时的初始化操作
  },

  // 搜索车辆
  onSearch(e) {
    this.setData({
      searchValue: e.detail.value
    });
    this.filterVehicles();
  },

  // 清除搜索
  onClear() {
    this.setData({
      searchValue: ''
    });
    this.filterVehicles();
  },

  // 筛选状态
  onFilterChange(e) {
    this.setData({
      filterStatus: e.detail.value
    });
    this.filterVehicles();
  },

  // 筛选车辆
  filterVehicles() {
    const { searchValue, filterStatus, vehicles } = this.data;
    
    // 应用筛选条件
    const filteredVehicles = vehicles.filter(vehicle => {
      // 搜索条件
      const matchSearch = !searchValue || 
        vehicle.plateNumber.includes(searchValue) || 
        vehicle.model.includes(searchValue) ||
        vehicle.driver.includes(searchValue);
      
      // 状态筛选
      const matchStatus = !filterStatus || vehicle.status === filterStatus;
      
      return matchSearch && matchStatus;
    });
    
    this.setData({
      filteredVehicles
    });
  },

  // 查看车辆详情
  viewVehicleDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/vehicleHistory/index?id=${id}`
    });
  },

  // 添加新车辆
  addVehicle() {
    wx.showToast({
      title: '添加车辆功能开发中',
      icon: 'none'
    });
  },

  // 编辑车辆信息
  editVehicle(e) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({
      title: '编辑车辆功能开发中',
      icon: 'none'
    });
  },

  // 删除车辆
  deleteVehicle(e) {
    const { id } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该车辆吗？此操作不可撤销。',
      confirmText: '删除',
      confirmColor: '#FF4D4F',
      success: (res) => {
        if (res.confirm) {
          // 模拟删除操作
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
          
          // 实际项目中应该调用API删除数据
          const vehicles = this.data.vehicles.filter(item => item.id !== id);
          this.setData({ vehicles }, () => {
            this.filterVehicles();
          });
        }
      }
    });
  },

  // 安排维修
  scheduleMaintenance(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/maintenanceForm/index?vehicleId=${id}`
    });
  }
})