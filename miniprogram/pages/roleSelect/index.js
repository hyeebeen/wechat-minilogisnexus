Page({
  data: {
    selectedRole: '',
    roles: [
      {
        id: 'shipper',
        name: '货主',
        icon: 'shop',
        description: '发布货源，管理订单',
        color: '#0052D9'
      },
      {
        id: 'carrier',
        name: '承运商',
        icon: 'vehicle',
        description: '承接运输，车队管理',
        color: '#00A870'
      },
      {
        id: 'driver',
        name: '司机',
        icon: 'user-circle',
        description: '接单运输，收益管理',
        color: '#ED7B2F'
      },
      {
        id: 'admin',
        name: '平台管理员',
        icon: 'setting',
        description: '平台管理，数据监控',
        color: '#E34D59'
      }
    ]
  },

  onLoad(options) {
    // 检查登录状态
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      wx.redirectTo({
        url: '/pages/login/index'
      });
    }
  },

  // 选择角色
  selectRole(e) {
    const roleId = e.currentTarget.dataset.role;
    this.setData({
      selectedRole: roleId
    });
  },

  // 确认角色选择
  confirmRole() {
    const { selectedRole } = this.data;
    
    if (!selectedRole) {
      wx.showToast({
        title: '请选择您的角色',
        icon: 'none'
      });
      return;
    }

    // 保存角色信息
    const userInfo = wx.getStorageSync('userInfo') || {};
    userInfo.role = selectedRole;
    wx.setStorageSync('userInfo', userInfo);

    // 如果选择的是司机角色，先询问是否有车队账号
    if (selectedRole === 'driver') {
      this.checkFleetAccount();
    } else {
      // 其他角色直接跳转到认证页面
      wx.navigateTo({
        url: `/pages/roleAuth/index?role=${selectedRole}`
      });
    }
  },

  // 检查车队账号
  checkFleetAccount() {
    wx.showModal({
      title: '车队账号确认',
      content: '您是否已有车队账号？',
      confirmText: '有账号',
      cancelText: '没有账号',
      success: (res) => {
        if (res.confirm) {
          // 有车队账号，直接登录
          this.loginWithFleetAccount();
        } else {
          // 没有车队账号，走注册认证流程
          wx.navigateTo({
            url: `/pages/roleAuth/index?role=driver`
          });
        }
      }
    });
  },

  // 车队账号登录
  loginWithFleetAccount() {
    wx.showLoading({
      title: '登录中...'
    });

    // 模拟车队账号登录验证
    setTimeout(() => {
      wx.hideLoading();
      
      // 更新用户信息为已认证状态
      const userInfo = wx.getStorageSync('userInfo') || {};
      userInfo.role = 'driver';
      userInfo.currentRole = 'driver';
      userInfo.isVerified = true;
      userInfo.verificationStatus = 'approved';
      userInfo.accountType = 'fleet'; // 标记为车队账号
      userInfo.fleetInfo = {
        fleetName: '示例车队',
        fleetId: 'FLEET_' + Date.now(),
        joinDate: new Date().toISOString().split('T')[0]
      };
      
      wx.setStorageSync('userInfo', userInfo);
      
      wx.showToast({
        title: '车队账号登录成功',
        icon: 'success',
        duration: 2000
      });

      // 延迟跳转到首页（tabBar页面）
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/index/index'
        });
      }, 2000);
    }, 1500);
  },

  // 返回登录页
  goBack() {
    wx.navigateBack();
  }
});