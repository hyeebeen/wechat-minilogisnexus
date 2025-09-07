// pages/vehicle/index.js
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    driverInfo: {
      name: '王师傅',
      avatar: '/images/default-avatar.png',
      isOnline: true,
      todayEarnings: 580
    },
    dataOverview: {
      monthlyEarnings: 2580,
      earningsChange: 12.5,
      monthlyCost: 680,
      costChange: -5.2,
      completionRate: 95,
      rateChange: 2.1
    },
    overviewLoading: false,
    quickActions: {
      costRecord: { badge: 0 },
      orderCenter: { badge: 5, hasNewOrders: true },
      maintenance: { badge: 1 },
      analysis: { badge: 0 },
      route: { badge: 0 },
      fuel: { badge: 0 },
      inspection: { badge: 0 },
      service: { badge: 0 }
    },
    pendingTasks: [
      {
        id: 'order1',
        title: '北京→上海',
        subtitle: '预计收益: ¥280',
        tags: [
          { text: '紧急', theme: 'primary' },
          { text: '高收益', theme: 'success' }
        ]
      },
      {
        id: 'order2',
        title: '上海→杭州',
        subtitle: '预计收益: ¥150',
        tags: [
          { text: '普通', theme: 'warning' }
        ]
      }
    ],
    recentActivities: [
      {
        title: '订单已完成',
        desc: '深圳→广州 货物已送达',
        time: '2小时前',
        status: 'completed'
      },
      {
        title: '费用已记录',
        desc: '高速费 ¥45 已自动识别',
        time: '4小时前',
        status: 'in-progress'
      },
      {
        title: '维修申请',
        desc: '轮胎更换申请待审核',
        time: '1天前',
        status: 'pending'
      }
    ]
  },

  onLoad() {
    this.loadDriverData();
    this.loadOverviewData();
  },

  onShow() {
    // 页面显示时刷新数据
    this.refreshData();
  },

  // 加载司机信息
  loadDriverData() {
    // 模拟从后端获取司机信息
    const driverInfo = {
      name: '王师傅',
      avatar: '/images/default-avatar.png',
      isOnline: true,
      todayEarnings: 580
    };
    
    this.setData({
      driverInfo
    });
  },

  // 加载概览数据
  loadOverviewData() {
    // 模拟从后端获取统计数据
    const dataOverview = {
      monthlyEarnings: 2580,
      earningsChange: 12.5,
      monthlyCost: 680,
      costChange: -5.2,
      completionRate: 95,
      rateChange: 2.1
    };

    this.setData({
      dataOverview
    });
  },

  // 刷新页面数据
  refreshData() {
    wx.showLoading({
      title: '刷新中...'
    });

    Promise.all([
      this.loadDriverData(),
      this.loadOverviewData()
    ]).then(() => {
      wx.hideLoading();
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1500
      });
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({
        title: '刷新失败',
        icon: 'error'
      });
    });
  },

  // 导航到订单中心
  navigateToOrderCenter() {
    wx.navigateTo({
      url: '/pages/orderCenter/index'
    });
  },

  // 打开扫码功能
  openScanner() {
    wx.scanCode({
      success: (res) => {
        console.log('扫码结果:', res);
        wx.showToast({
          title: '扫码成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('扫码失败:', err);
        wx.showToast({
          title: '扫码失败',
          icon: 'error'
        });
      }
    });
  },

  // 打开导航
  openNavigation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        wx.openLocation({
          latitude: res.latitude,
          longitude: res.longitude,
          name: '当前位置',
          address: '正在获取地址信息...'
        });
      },
      fail: () => {
        wx.showToast({
          title: '获取位置失败',
          icon: 'error'
        });
      }
    });
  },

  // 导航到收益页面
  navigateToEarnings() {
    wx.navigateTo({
      url: '/pages/earnings/index'
    });
  },

  // 导航到成本管理
  navigateToCostManagement() {
    wx.navigateTo({
      url: '/pages/costManagement/index'
    });
  },

  // 导航到订单统计
  navigateToOrderStats() {
    wx.navigateTo({
      url: '/pages/orderStats/index'
    });
  },

  // 导航到成本记录
  navigateToCostRecord() {
    wx.navigateTo({
      url: '/pages/costRecord/index'
    });
  },

  // 导航到维修申报
  navigateToMaintenance() {
    wx.navigateTo({
      url: '/pages/maintenanceForm/index'
    });
  },

  // 导航到数据分析
  navigateToDataAnalysis() {
    wx.navigateTo({
      url: '/pages/dataAnalysis/index'
    });
  },

  // 导航到路线优化
  navigateToRouteOptimization() {
    wx.navigateTo({
      url: '/pages/routeOptimization/index'
    });
  },

  // 导航到加油管理
  navigateToFuelManagement() {
    wx.navigateTo({
      url: '/pages/fuelManagement/index'
    });
  },

  // 导航到车辆检查
  navigateToVehicleInspection() {
    wx.navigateTo({
      url: '/pages/vehicleInspection/index'
    });
  },

  // 导航到客服中心
  navigateToCustomerService() {
    wx.navigateTo({
      url: '/pages/customerService/index'
    });
  },

  // 接受订单
  acceptOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认接单',
      content: '确定要接受这个订单吗？',
      success: (res) => {
        if (res.confirm) {
          this.handleAcceptOrder(orderId);
        }
      }
    });
  },

  // 处理接单逻辑
  handleAcceptOrder(orderId) {
    wx.showLoading({
      title: '接单中...'
    });

    // 模拟接单API调用
    setTimeout(() => {
      wx.hideLoading();
      
      // 从待处理任务中移除已接受的订单
      const pendingTasks = this.data.pendingTasks.filter(task => task.id !== orderId);
      this.setData({
        pendingTasks
      });

      wx.showToast({
        title: '接单成功',
        icon: 'success'
      });

      // 跳转到订单详情页
      wx.navigateTo({
        url: `/pages/orderDetail/index?id=${orderId}`
      });
    }, 1500);
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 2000);
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: '司机运营管理系统',
      path: '/pages/vehicle/index',
      imageUrl: '/images/share-cover.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '司机运营管理系统 - 让运营更智能',
      imageUrl: '/images/share-cover.png'
    };
  },

  // 数据概览卡片点击事件
  onOverviewCardTap(e) {
    const { type, value, navigateTo } = e.detail;
    console.log('概览卡片点击:', { type, value, navigateTo });
    
    // 统计点击事件
    wx.reportAnalytics('overview_card_tap', {
      card_type: type,
      card_value: value
    });
  },

  // 数据刷新事件
  onDataRefresh(e) {
    const { type } = e.detail;
    console.log('刷新数据:', type);
    
    this.setData({
      overviewLoading: true
    });

    // 根据类型刷新对应数据
    this.refreshOverviewData(type).then(() => {
      this.setData({
        overviewLoading: false
      });
      
      wx.showToast({
        title: '数据已更新',
        icon: 'success'
      });
    }).catch(() => {
      this.setData({
        overviewLoading: false
      });
      
      wx.showToast({
        title: '刷新失败',
        icon: 'error'
      });
    });
  },

  // 刷新特定类型的概览数据
  refreshOverviewData(type) {
    return new Promise((resolve, reject) => {
      // 模拟API调用
      setTimeout(() => {
        const updates = {};
        
        switch (type) {
          case 'earnings':
            updates['dataOverview.monthlyEarnings'] = Math.floor(Math.random() * 1000) + 2000;
            updates['dataOverview.earningsChange'] = (Math.random() * 20 - 10).toFixed(1);
            break;
          case 'cost':
            updates['dataOverview.monthlyCost'] = Math.floor(Math.random() * 500) + 500;
            updates['dataOverview.costChange'] = (Math.random() * 20 - 10).toFixed(1);
            break;
          case 'completion':
            updates['dataOverview.completionRate'] = Math.floor(Math.random() * 20) + 80;
            updates['dataOverview.rateChange'] = (Math.random() * 10 - 5).toFixed(1);
            break;
        }
        
        this.setData(updates);
        resolve();
      }, 1500);
    });
  },

  // 快捷操作点击事件
  onQuickActionTap(e) {
    const { iconType, label, navigateTo, customData } = e.detail;
    console.log('快捷操作点击:', { iconType, label, navigateTo });
    
    // 统计点击事件
    wx.reportAnalytics('quick_action_tap', {
      action_type: iconType,
      action_label: label
    });

    // 清除对应的徽章
    this.clearActionBadge(iconType);
  },

  // 清除快捷操作徽章
  clearActionBadge(actionType) {
    const updateKey = `quickActions.${actionType}.badge`;
    this.setData({
      [updateKey]: 0
    });
  },

  // 更新快捷操作徽章
  updateActionBadge(actionType, count) {
    const updateKey = `quickActions.${actionType}.badge`;
    this.setData({
      [updateKey]: count
    });
  },

  // 批量更新快捷操作状态
  updateQuickActionsStatus() {
    // 模拟从后端获取各功能的状态
    const updates = {
      'quickActions.orderCenter.badge': Math.floor(Math.random() * 10),
      'quickActions.orderCenter.hasNewOrders': Math.random() > 0.5,
      'quickActions.maintenance.badge': Math.floor(Math.random() * 3),
      'quickActions.costRecord.badge': Math.floor(Math.random() * 5)
    };
    
    this.setData(updates);
  }
}));
