// 角色菜单组件
const { getRoleMenus, getCurrentRole, hasPermission } = require('../../utils/auth');

Component({
  properties: {
    // 菜单类型：grid(网格), list(列表), tab(标签)
    type: {
      type: String,
      value: 'grid'
    },
    // 每行显示数量（仅grid类型有效）
    columns: {
      type: Number,
      value: 4
    },
    // 是否显示角色标识
    showRoleTag: {
      type: Boolean,
      value: true
    },
    // 自定义样式类
    customClass: {
      type: String,
      value: ''
    }
  },

  data: {
    menus: [],
    currentRole: '',
    roleInfo: null
  },

  lifetimes: {
    attached() {
      this.loadRoleMenus();
    }
  },

  methods: {
    // 加载角色菜单
    loadRoleMenus() {
      const role = getCurrentRole();
      if (!role) {
        console.warn('未获取到用户角色信息');
        return;
      }

      const menus = getRoleMenus(role);
      const { getRoleInfo } = require('../../utils/auth');
      const roleInfo = getRoleInfo(role);

      // 过滤有权限的菜单
      const filteredMenus = menus.filter(menu => {
        if (menu.permission) {
          return hasPermission(menu.permission);
        }
        return true;
      });

      this.setData({
        menus: filteredMenus,
        currentRole: role,
        roleInfo: roleInfo
      });
    },

    // 菜单点击事件
    onMenuTap(e) {
      const { menu } = e.currentTarget.dataset;
      
      if (!menu) return;

      // 检查权限
      if (menu.permission && !hasPermission(menu.permission)) {
        wx.showToast({
          title: '权限不足',
          icon: 'none'
        });
        return;
      }

      // 触发父组件事件
      this.triggerEvent('menutap', { menu });

      // 默认跳转行为
      if (menu.path) {
        if (menu.path.startsWith('/pages/')) {
          // 普通页面跳转
          wx.navigateTo({
            url: menu.path,
            fail: () => {
              // 如果是tabBar页面，使用switchTab
              wx.switchTab({
                url: menu.path
              });
            }
          });
        } else if (menu.path.startsWith('tel:')) {
          // 拨打电话
          wx.makePhoneCall({
            phoneNumber: menu.path.replace('tel:', '')
          });
        } else if (menu.path.startsWith('http')) {
          // 外部链接
          wx.showModal({
            title: '提示',
            content: '即将跳转到外部链接',
            success: (res) => {
              if (res.confirm) {
                // 这里可以使用web-view组件或其他方式处理外部链接
                console.log('跳转外部链接:', menu.path);
              }
            }
          });
        }
      }
    },

    // 刷新菜单
    refreshMenus() {
      this.loadRoleMenus();
    }
  }
});