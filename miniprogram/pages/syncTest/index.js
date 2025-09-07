// pages/syncTest/index.js
const syncTest = require('../../utils/syncTest');

Page({
  data: {
    testResults: '',
    isRunning: false,
    icons: {
      // 基础功能图标
      driver: '/images/icons/driver.png',
      qrcode: '/images/icons/qrcode.png',
      service: '/images/icons/service.png',
      vehicle: '/images/icons/vehicle.png',
      
      // 加油功能图标
      account: '/images/icons/account.png',
      record: '/images/icons/record.png',
      order: '/images/icons/order.png',
      appeal: '/images/icons/appeal.png',
      gasSettings: '/images/icons/gas-settings.png',
      gasApproval: '/images/icons/approval.png',
      driverBill: '/images/icons/bill.png',
      distribution: '/images/icons/distribution.png',
      coupon: '/images/icons/coupon.png',
      dispatch: '/images/icons/dispatch.png',
      idleCard: '/images/icons/idle-card.png',
      teamCard: '/images/icons/team-card.png',
      
      // 其他功能图标
      expense: '/images/icons/expense.png',
      device: '/images/icons/device.png',
      shopping: '/images/icons/shopping.png',
      etc: '/images/icons/etc.png'
    }
  },

  onLoad() {
    // 重定向控制台输出到页面
    this.redirectConsoleToPage();
  },
  
  // 页面导航
  navigateTo(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url: url
    });
  },
  
  // 导航到报销审核页面
  navigateToExpenseApproval() {
    wx.navigateTo({
      url: '/subpackages/forms/pages/expenseApproval/index'
    });
  },
  
  // 导航到设备管理页面
  navigateToDeviceManagement() {
    wx.navigateTo({
      url: '/subpackages/forms/pages/deviceManagement/index'
    });
  },
  
  // 导航到设备购买页面
  navigateToDevicePurchase() {
    wx.navigateTo({
      url: '/subpackages/forms/pages/devicePurchase/index'
    });
  },
  
  // 导航到ETC服务页面
  navigateToEtcService() {
    wx.navigateTo({
      url: '/subpackages/forms/pages/etcService/index'
    });
  },

  // 重定向控制台输出到页面
  redirectConsoleToPage() {
    const originalConsoleLog = console.log;
    const that = this;
    
    console.log = function(...args) {
      // 调用原始的console.log
      originalConsoleLog.apply(console, args);
      
      // 将输出添加到页面
      const message = args.map(arg => {
        if (typeof arg === 'object') {
          return JSON.stringify(arg, null, 2);
        }
        return arg;
      }).join(' ');
      
      that.setData({
        testResults: that.data.testResults + message + '\n'
      });
    };
  },

  // 运行所有测试
  runAllTests() {
    this.setData({
      testResults: '',
      isRunning: true
    });
    
    syncTest.runAllTests();
    
    setTimeout(() => {
      this.setData({
        isRunning: false
      });
    }, 5000);
  },

  // 测试离线数据同步
  testOfflineDataSync() {
    this.setData({
      testResults: '',
      isRunning: true
    });
    
    syncTest.testOfflineDataSync();
    
    setTimeout(() => {
      this.setData({
        isRunning: false
      });
    }, 3000);
  },

  // 测试数据统计
  testDataStats() {
    this.setData({
      testResults: '',
      isRunning: true
    });
    
    syncTest.testDataStats();
    
    setTimeout(() => {
      this.setData({
        isRunning: false
      });
    }, 1000);
  },

  // 清除测试结果
  clearResults() {
    this.setData({
      testResults: ''
    });
  }
});