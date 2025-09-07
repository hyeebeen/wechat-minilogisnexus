const superAdmin = require('../../utils/superAdmin')

Page({
  data: {
    phoneLoading: false,
    wechatLoading: false
  },

  onLoad() {
    // 检查是否已登录
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.token) {
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  // 手机号快捷登录
  getPhoneNumber() {
    if (this.data.phoneLoading) return;
    
    this.setData({ phoneLoading: true });
    wx.showLoading({ title: '登录中...' });

    // 内测版本：直接模拟手机号登录成功
    // 实际项目中需要调用微信授权API获取手机号
    setTimeout(() => {
      const phoneNumber = '138' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
      const mockUserInfo = {
        phone: phoneNumber,
        token: 'mock_token_' + Date.now(),
        openid: 'mock_openid',
        nickname: '用户' + Math.floor(Math.random() * 1000),
        avatar: '',
        loginType: 'phone'
      };

      // 保存登录信息
      wx.setStorageSync('token', mockUserInfo.token);
      wx.setStorageSync('userInfo', mockUserInfo);

      wx.hideLoading();
      this.setData({ phoneLoading: false });

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });

      // 跳转到角色选择页面
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/roleSelect/index'
        });
      }, 1500);
    }, 1000);
  },

  // 提取手机号（内测版本的模拟实现）
  extractPhoneFromEncryptedData(detail) {
    // 内测版本：返回模拟手机号
    // 实际项目中需要调用后端API解密
    return '138' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
  },

  // 微信登录
  wechatLogin() {
    if (this.data.wechatLoading) return;
    
    this.setData({ wechatLoading: true });
    wx.showLoading({ title: '微信登录中...' });
    
    // 内测版本：简化微信登录流程
    wx.login({
      success: (res) => {
        if (res.code) {
          // 模拟微信登录成功
          setTimeout(() => {
            const mockUserInfo = {
              openid: 'mock_openid_' + Date.now(),
              unionid: 'mock_unionid',
              nickname: '微信用户' + Math.floor(Math.random() * 1000),
              avatar: 'https://thirdwx.qlogo.cn/mmopen/vi_32/POgEwh4mIHO4nibH0KlMECNjjGxQUq24ZEaGT4poC6icRiccVGKSyXwibcPq4BWmiaIGuG1icwxaQX6grC9VemZoJ8rg/132',
              token: 'mock_wechat_token_' + Date.now(),
              loginType: 'wechat'
            };

            // 保存登录信息
            wx.setStorageSync('token', mockUserInfo.token);
            wx.setStorageSync('userInfo', mockUserInfo);

            wx.hideLoading();
            this.setData({ wechatLoading: false });

            wx.showToast({
              title: '微信登录成功',
              icon: 'success'
            });

            // 跳转到角色选择页面
            setTimeout(() => {
              wx.navigateTo({
                url: '/pages/roleSelect/index'
              });
            }, 1500);
          }, 1000);
        } else {
          wx.hideLoading();
          this.setData({ wechatLoading: false });
          wx.showToast({
            title: '微信登录失败',
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        this.setData({ wechatLoading: false });
        wx.showToast({
          title: '微信登录失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 快速管理员登录（内测功能）
   */
  quickAdminLogin() {
    wx.showModal({
      title: '内测管理员登录',
      content: '启用超级管理员模式，可以体验所有角色功能。确定登录吗？',
      confirmText: '确定登录',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '登录中...' });
          
          // 启用超级管理员模式
          const success = superAdmin.enableSuperAdminMode();
          
          if (success) {
            wx.hideLoading();
            wx.showToast({
              title: '管理员登录成功',
              icon: 'success',
              duration: 2000
            });

            // 延迟跳转到管理员页面
            setTimeout(() => {
              wx.reLaunch({
                url: '/pages/admin/index'
              });
            }, 2000);
          } else {
            wx.hideLoading();
            wx.showToast({
              title: '登录失败，请重试',
              icon: 'error'
            });
          }
        }
      }
    });
  }
});
