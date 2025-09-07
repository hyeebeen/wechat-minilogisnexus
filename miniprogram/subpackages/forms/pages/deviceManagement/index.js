// pages/deviceManagement/index.js
Page({
  data: {
    deviceList: [
      {
        id: 'dev001',
        name: 'GPS定位器',
        model: 'GPS-T800',
        status: 'normal',
        installDate: '2025-05-10',
        lastMaintenance: '2025-08-01',
        vehicle: '粤B12345'
      },
      {
        id: 'dev002',
        name: '车载摄像头',
        model: 'CAM-X200',
        status: 'warning',
        installDate: '2025-04-15',
        lastMaintenance: '2025-07-20',
        vehicle: '粤B67890'
      },
      {
        id: 'dev003',
        name: '油量传感器',
        model: 'OIL-S100',
        status: 'error',
        installDate: '2025-06-01',
        lastMaintenance: '2025-07-15',
        vehicle: '粤B54321'
      },
      {
        id: 'dev004',
        name: '温度监控器',
        model: 'TEMP-M50',
        status: 'normal',
        installDate: '2025-07-05',
        lastMaintenance: '2025-08-10',
        vehicle: '粤B98765'
      }
    ],
    activeTab: 0
  },

  onLoad() {
    // 页面加载时的逻辑
  },

  // 切换标签
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
  },

  // 查看设备详情
  viewDeviceDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.showToast({
      title: '查看详情功能开发中',
      icon: 'none'
    });
  },

  // 添加新设备
  addDevice() {
    wx.showToast({
      title: '添加设备功能开发中',
      icon: 'none'
    });
  },

  // 设备维护
  maintainDevice(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '设备维护',
      content: '确定为该设备安排维护吗？',
      success: (res) => {
        if (res.confirm) {
          // 更新设备状态
          const deviceList = this.data.deviceList;
          const index = deviceList.findIndex(function(item) { return item.id === id; });
          
          if (index !== -1) {
            deviceList[index].status = 'normal';
            deviceList[index].lastMaintenance = '2025-08-18';
            this.setData({ deviceList });
            
            wx.showToast({
              title: '已安排维护',
              icon: 'success'
            });
          }
        }
      }
    });
  }
});