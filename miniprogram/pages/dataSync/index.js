// pages/dataSync/index.js
const syncManagerModule = require('../../utils/syncManager');
const syncManager = syncManagerModule.default;
const DataType = syncManagerModule.DataType;
const SyncStatus = syncManagerModule.SyncStatus;

Page({
  data: {
    syncStatus: '',
    pendingCount: 0,
    lastSyncTime: '',
    networkStatus: '',
    dataStats: {
      vehicle: 0,
      driver: 0,
      maintenance: 0,
      expense: 0,
      charging: 0
    },
    isLoading: false
  },

  onLoad() {
    this.updateSyncStatus();
    this.updateDataStats();
    this.checkNetworkStatus();
    
    // 设置定时器，每10秒更新一次状态
    this.timer = setInterval(() => {
      this.updateSyncStatus();
    }, 10000);
  },

  onUnload() {
    // 清除定时器
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  onShow() {
    this.updateSyncStatus();
    this.updateDataStats();
  },

  // 更新同步状态
  updateSyncStatus() {
    const status = syncManager.getSyncStatus();
    const pendingCount = syncManager.getPendingCount();
    
    let statusText = '';
    switch (status) {
      case SyncStatus.SYNCED:
        statusText = '已同步';
        break;
      case SyncStatus.PENDING:
        statusText = '待同步';
        break;
      case SyncStatus.SYNCING:
        statusText = '同步中';
        break;
      case SyncStatus.FAILED:
        statusText = '同步失败';
        break;
      default:
        statusText = '未知状态';
    }
    
    this.setData({
      syncStatus: statusText,
      pendingCount,
      lastSyncTime: this.getLastSyncTime()
    });
  },

  // 获取最后同步时间
  getLastSyncTime() {
    const lastSync = wx.getStorageSync('lastSyncTime');
    if (!lastSync) {
      return '从未同步';
    }
    
    const date = new Date(lastSync);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  },

  // 更新数据统计
  updateDataStats() {
    const dataStats = {
      vehicle: syncManager.getAllData(DataType.VEHICLE).length,
      driver: syncManager.getAllData(DataType.DRIVER).length,
      maintenance: syncManager.getAllData(DataType.MAINTENANCE).length,
      expense: syncManager.getAllData(DataType.EXPENSE).length,
      charging: syncManager.getAllData(DataType.CHARGING).length
    };
    
    this.setData({ dataStats });
  },

  // 检查网络状态
  checkNetworkStatus() {
    wx.getNetworkType({
      success: (res) => {
        const isOnline = res.networkType !== 'none';
        this.setData({
          networkStatus: isOnline ? '在线' : '离线'
        });
      }
    });
    
    // 监听网络状态变化
    wx.onNetworkStatusChange((res) => {
      this.setData({
        networkStatus: res.isConnected ? '在线' : '离线'
      });
    });
  },

  // 手动同步数据
  handleSync() {
    if (this.data.networkStatus === '离线') {
      wx.showToast({
        title: '网络离线，无法同步',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ isLoading: true });
    
    // 记录同步时间
    wx.setStorageSync('lastSyncTime', Date.now());
    
    // 执行同步
    syncManager.forceSyncAll();
    
    // 模拟同步过程
    setTimeout(() => {
      this.updateSyncStatus();
      this.setData({ isLoading: false });
      
      wx.showToast({
        title: '同步完成',
        icon: 'success'
      });
    }, 2000);
  },

  // 查看数据详情
  viewDataDetails(e) {
    const { type } = e.currentTarget.dataset;
    
    // 根据数据类型跳转到对应页面
    switch (type) {
      case DataType.VEHICLE:
        wx.navigateTo({ url: '/pages/vehicle/index' });
        break;
      case DataType.DRIVER:
        wx.navigateTo({ url: '/pages/driverManagement/index' });
        break;
      case DataType.MAINTENANCE:
      case DataType.EXPENSE:
        wx.navigateTo({ url: '/pages/costManagement/index' });
        break;
      case DataType.CHARGING:
        wx.navigateTo({ url: '/pages/chargingStation/index' });
        break;
    }
  },

  // 清除本地数据
  clearLocalData() {
    wx.showModal({
      title: '警告',
      content: '确定要清除所有本地数据吗？此操作不可恢复！',
      confirmColor: '#FF4D4F',
      success: (res) => {
        if (res.confirm) {
          const success = syncManager.clearAllData();
          
          if (success) {
            this.updateSyncStatus();
            this.updateDataStats();
            
            wx.showToast({
              title: '数据已清除',
              icon: 'success'
            });
          } else {
            wx.showToast({
              title: '清除失败',
              icon: 'error'
            });
          }
        }
      }
    });
  }
});