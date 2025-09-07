// components/quick-action-card/index.js
Component({
  properties: {
    // 图标名称
    iconName: {
      type: String,
      value: 'app'
    },
    // 图标类型，用于确定背景色
    iconType: {
      type: String,
      value: 'default'
    },
    // 标签文本
    label: {
      type: String,
      value: ''
    },
    // 描述文本
    description: {
      type: String,
      value: ''
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      value: false
    },
    // 是否加载中
    loading: {
      type: Boolean,
      value: false
    },
    // 徽章数量
    badgeCount: {
      type: Number,
      value: 0
    },
    // 是否显示状态指示器
    showStatus: {
      type: Boolean,
      value: false
    },
    // 状态类型：success, warning, error, info
    statusType: {
      type: String,
      value: 'success'
    },
    // 点击跳转路径
    navigateTo: {
      type: String,
      value: ''
    },
    // 自定义数据
    customData: {
      type: Object,
      value: {}
    }
  },

  data: {
    rippleShow: false,
    rippleX: 0,
    rippleY: 0
  },

  computed: {
    iconClass() {
      return `${this.data.iconType}-icon`;
    },
    
    statusIcon() {
      const iconMap = {
        success: 'check',
        warning: 'error-circle',
        error: 'close',
        info: 'info-circle'
      };
      return iconMap[this.data.statusType] || 'check';
    }
  },

  methods: {
    onCardTap(e) {
      if (this.data.disabled || this.data.loading) return;
      
      // 创建波纹效果
      this.createRippleEffect(e);
      
      // 触发自定义事件
      this.triggerEvent('actiontap', {
        iconType: this.data.iconType,
        label: this.data.label,
        navigateTo: this.data.navigateTo,
        customData: this.data.customData
      });
      
      // 页面跳转
      if (this.data.navigateTo) {
        setTimeout(() => {
          wx.navigateTo({
            url: this.data.navigateTo,
            fail: (err) => {
              console.error('页面跳转失败:', err);
              wx.showToast({
                title: '页面跳转失败',
                icon: 'error'
              });
            }
          });
        }, 200);
      }
    },

    createRippleEffect(e) {
      const query = this.createSelectorQuery();
      query.select('.quick-action-card').boundingClientRect((rect) => {
        if (rect) {
          const rippleX = e.detail.x - rect.left;
          const rippleY = e.detail.y - rect.top;
          
          this.setData({
            rippleShow: true,
            rippleX,
            rippleY
          });
          
          // 清除波纹效果
          setTimeout(() => {
            this.setData({
              rippleShow: false
            });
          }, 600);
        }
      }).exec();
    },

    // 设置加载状态
    setLoading(loading) {
      this.setData({
        loading
      });
    },

    // 更新徽章数量
    updateBadge(count) {
      this.setData({
        badgeCount: count
      });
    },

    // 设置状态指示器
    setStatus(type, show = true) {
      this.setData({
        statusType: type,
        showStatus: show
      });
    },

    // 禁用/启用卡片
    setDisabled(disabled) {
      this.setData({
        disabled
      });
    }
  },

  lifetimes: {
    attached() {
      console.log('QuickActionCard attached:', this.data.label);
    },
    
    detached() {
      console.log('QuickActionCard detached:', this.data.label);
    }
  },

  observers: {
    'iconType': function(iconType) {
      // 当图标类型改变时，可以执行一些逻辑
      console.log('Icon type changed to:', iconType);
    }
  }
});