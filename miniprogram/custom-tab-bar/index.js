// custom-tab-bar/index.js
Component({
  data: {
    value: 0,
    list: [],
    currentRole: '',
    // 角色对应的底部导航配置
    roleTabConfigs: {
      shipper: [
        {
          icon: 'home',
          text: '首页',
          url: '/pages/index/index'
        },
        {
          icon: 'shop',
          text: '货源',
          url: '/pages/cargoManagement/index'
        },
        {
          icon: 'order',
          text: '订单',
          url: '/pages/orderCenter/index'
        },
        {
          icon: 'user',
          text: '我的',
          url: '/pages/profile/index'
        }
      ],
      carrier: [
        {
          icon: 'home',
          text: '首页',
          url: '/pages/index/index'
        },
        {
          icon: 'vehicle',
          text: '运输',
          url: '/pages/transportBusiness/index'
        },
        {
          icon: 'user-circle',
          text: '司机',
          url: '/pages/driverManagement/index'
        },
        {
          icon: 'user',
          text: '我的',
          url: '/pages/profile/index'
        }
      ],
      driver: [
        {
          icon: 'home',
          text: '首页',
          url: '/pages/index/index'
        },
        {
          icon: 'chart',
          text: '运营',
          url: '/pages/vehicle/index'
        },
        {
          icon: 'flash',
          text: '集采',
          url: '/pages/chargingStation/index'
        },
        {
          icon: 'user',
          text: '我的',
          url: '/pages/profile/index'
        }
      ],
      admin: [
        {
          icon: 'home',
          text: '首页',
          url: '/pages/index/index'
        },
        {
          icon: 'chart',
          text: '运营',
          url: '/pages/vehicle/index'
        },
        {
          icon: 'flash',
          text: '集采',
          url: '/pages/chargingStation/index'
        },
        {
          icon: 'user',
          text: '我的',
          url: '/pages/profile/index'
        }
      ]
    }
  },

  lifetimes: {
    attached() {
      this.initTabBar();
    }
  },

  methods: {
    // 初始化底部导航栏
    initTabBar() {
      try {
        // 检查超级管理员模式
        const superAdmin = require('../utils/superAdmin')
        if (superAdmin && superAdmin.isSuperAdminMode()) {
          const currentTestRole = superAdmin.getCurrentTestRole()
          const tabConfig = this.data.roleTabConfigs[currentTestRole] || this.data.roleTabConfigs.admin
          
          this.setData({
            list: tabConfig,
            currentRole: currentTestRole
          });
          
          this.updateCurrentTab();
          return;
        }
      } catch (error) {
        console.log('超级管理员模块未找到，使用普通模式')
      }

      // 普通模式：从存储中获取角色信息
      let role = null;
      try {
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo) {
          role = userInfo.currentRole || userInfo.role;
        }
      } catch (error) {
        console.error('获取用户角色失败:', error);
      }
      
      if (!role) {
        // 未登录或未选择角色，使用默认配置
        this.setData({
          list: this.data.roleTabConfigs.driver, // 默认使用司机配置
          currentRole: 'driver'
        });
        return;
      }

      const tabConfig = this.data.roleTabConfigs[role] || this.data.roleTabConfigs.driver;
      
      this.setData({
        list: tabConfig,
        currentRole: role
      });

      // 设置当前选中的tab
      this.updateCurrentTab();
    },

    // 更新当前选中的tab
    updateCurrentTab() {
      const pages = getCurrentPages();
      if (pages.length === 0) return;
      
      const currentPage = pages[pages.length - 1];
      const route = currentPage.route;
      
      const index = this.data.list.findIndex(item => {
        const itemRoute = item.url.replace(/^\//, '');
        return itemRoute === route;
      });
      
      if (index !== -1) {
        this.setData({ value: index });
      }
    },

    // tab切换事件
    onChange(e) {
      const index = e.detail.value;
      const tabItem = this.data.list[index];
      
      if (!tabItem) return;

      // 切换到对应页面
      wx.switchTab({
        url: tabItem.url,
        success: () => {
          this.setData({ value: index });
        },
        fail: (error) => {
          console.error('切换tab失败:', error);
          // 如果switchTab失败，尝试使用navigateTo
          wx.navigateTo({
            url: tabItem.url,
            success: () => {
              this.setData({ value: index });
            },
            fail: (navError) => {
              console.error('页面跳转失败:', navError);
              wx.showToast({
                title: '页面跳转失败',
                icon: 'none'
              });
            }
          });
        }
      });
    },

    // 刷新底部导航栏
    refreshTabBar() {
      this.initTabBar();
    },

    // 设置当前选中的tab（供页面调用）
    setCurrentTab(index) {
      this.setData({ value: index });
    },

    // 检查是否显示某个tab
    shouldShowTab(tabItem) {
      // 这里可以添加更复杂的权限检查逻辑
      return true;
    }
  }
});