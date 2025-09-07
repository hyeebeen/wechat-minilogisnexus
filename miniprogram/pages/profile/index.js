// pages/profile/index.js
Page({
  data: {
    userInfo: {
      avatar: '/images/default-avatar.png',
      nickname: '未登录'
    },
    accountInfo: {
      balance: '0.00',
      availableBalance: '0.00',
      chargingCardBalance: '0.00'
    },
    annualBill: {
      year: '2025',
      saved: '0.00',
      consumption: '0.00',
      powerConsumption: '0.00'
    },
    basicFunctions: [
      { icon: 'user', text: '司机管理' },
      { icon: 'money-circle', text: '成本管理' },
      { icon: 'sync', text: '数据同步' },
      { icon: 'bug', text: '同步测试' },
      { icon: 'qrcode', text: '司机开户码' },
      { icon: 'service', text: '客服中心' },
      { icon: 'car', text: '车辆管理' },
      { icon: 'file', text: '费用记录' }
    ],
    chargingFunctions: [
      { icon: 'wallet', text: '充值账号' },
      { icon: 'time', text: '充值记录' },
      { icon: 'file', text: '订单列表' },
      { icon: 'chat', text: '申诉记录' },
      { icon: 'refund', text: '充电卡充值' },
      { icon: 'check-circle', text: '充电卡激活' },
      { icon: 'money-circle', text: '充电卡余额' },
      { icon: 'discount', text: '优惠券' }
    ],
    otherFunctions: [
      { icon: 'check-circle', text: '报销审核' },
      { icon: 'root-list', text: '设备管理' },
      { icon: 'shop', text: '设备购买' },
      { icon: 'ticket', text: 'ETC服务' }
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
  // 登录
  login() {
    wx.showToast({
      title: '登录功能开发中',
      icon: 'none'
    })
  },
  // 切换年份
  changeYear() {
    wx.showToast({
      title: '年份切换功能开发中',
      icon: 'none'
    })
  },
  // 点击功能项
  onFunctionTap(e) {
    const index = e.currentTarget.dataset.index
    const type = e.currentTarget.dataset.type
    const functions = type === 'basic' ? this.data.basicFunctions : this.data.chargingFunctions
    const functionName = functions[index].text
    
    // 处理司机管理功能
    if (type === 'basic' && index === 0) {
      wx.navigateTo({
        url: '/pages/driverManagement/index'
      });
      return;
    }
    
    // 处理成本管理功能
    if (type === 'basic' && index === 1) {
      wx.navigateTo({
        url: '/pages/costManagement/index'
      });
      return;
    }
    
    // 处理数据同步功能
    if (type === 'basic' && index === 2) {
      wx.navigateTo({
        url: '/pages/dataSync/index'
      });
      return;
    }
    
    // 处理同步测试功能
    if (type === 'basic' && index === 3) {
      wx.navigateTo({
        url: '/pages/syncTest/index'
      });
      return;
    }
    
    // 处理客服中心功能
    if (type === 'basic' && index === 5) {
      wx.navigateTo({
        url: '/pages/customerService/index'
      });
      return;
    }
    
    // 处理车辆管理功能
    if (type === 'basic' && index === 6) {
      wx.navigateTo({
        url: '/pages/vehicleManagement/index'
      });
      return;
    }
    
    // 处理费用记录功能
    if (type === 'basic' && index === 7) {
      wx.navigateTo({
        url: '/pages/costRecord/index'
      });
      return;
    }
    
    // 其他功能暂未实现
    wx.showToast({
      title: `${functionName}功能开发中`,
      icon: 'none'
    })
  },
  
  // 点击其他功能项
  onOtherFunctionTap(e) {
    const index = e.currentTarget.dataset.index;
    
    // 处理报销审核功能
    if (index === 0) {
      wx.navigateTo({
        url: '/pages/expenseApproval/index'
      });
      return;
    }
    
    // 处理设备管理功能
    if (index === 1) {
      wx.navigateTo({
        url: '/pages/deviceManagement/index'
      });
      return;
    }
    
    // 处理设备购买功能
    if (index === 2) {
      wx.navigateTo({
        url: '/pages/devicePurchase/index'
      });
      return;
    }
    
    // 处理ETC服务功能
    if (index === 3) {
      wx.navigateTo({
        url: '/pages/etcService/index'
      });
      return;
    }
  }
})