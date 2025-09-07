// components/data-overview-card/index.js
Component({
  properties: {
    // 卡片类型：earnings, cost, completion
    type: {
      type: String,
      value: 'earnings'
    },
    // 显示值
    value: {
      type: String,
      value: '0'
    },
    // 标签文本
    label: {
      type: String,
      value: ''
    },
    // 趋势百分比，正数为上升，负数为下降
    trend: {
      type: Number,
      value: 0
    },
    // 是否加载中
    loading: {
      type: Boolean,
      value: false
    },
    // 点击跳转路径
    navigateTo: {
      type: String,
      value: ''
    }
  },

  data: {
    rippleShow: false,
    rippleX: 0,
    rippleY: 0,
    rippleOpacity: 0
  },

  computed: {
    iconName() {
      const iconMap = {
        earnings: 'money-circle',
        cost: 'chart-pie',
        completion: 'check-circle'
      };
      return iconMap[this.data.type] || 'money-circle';
    },
    
    iconClass() {
      return `${this.data.type}-icon`;
    }
  },

  methods: {
    onCardTap(e) {
      if (this.data.loading) return;
      
      // 创建波纹效果
      this.createRippleEffect(e);
      
      // 触发自定义事件
      this.triggerEvent('cardtap', {
        type: this.data.type,
        value: this.data.value,
        navigateTo: this.data.navigateTo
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
      query.select('.overview-card').boundingClientRect((rect) => {
        if (rect) {
          const rippleX = e.detail.x - rect.left;
          const rippleY = e.detail.y - rect.top;
          
          this.setData({
            rippleShow: true,
            rippleX,
            rippleY,
            rippleOpacity: 1
          });
          
          // 清除波纹效果
          setTimeout(() => {
            this.setData({
              rippleOpacity: 0
            });
            
            setTimeout(() => {
              this.setData({
                rippleShow: false
              });
            }, 100);
          }, 500);
        }
      }).exec();
    },

    // 刷新数据
    refreshData() {
      this.setData({
        loading: true
      });
      
      // 模拟数据加载
      setTimeout(() => {
        this.setData({
          loading: false
        });
        
        this.triggerEvent('datarefresh', {
          type: this.data.type
        });
      }, 1000);
    },

    // 格式化数值显示
    formatValue(value, type) {
      if (typeof value !== 'number') return value;
      
      switch (type) {
        case 'earnings':
        case 'cost':
          return `¥${value.toLocaleString()}`;
        case 'completion':
          return `${value}%`;
        default:
          return value.toString();
      }
    }
  },

  lifetimes: {
    attached() {
      // 组件初始化时的逻辑
      console.log('DataOverviewCard attached:', this.data.type);
    },
    
    detached() {
      // 组件销毁时的清理逻辑
      console.log('DataOverviewCard detached:', this.data.type);
    }
  },

  observers: {
    'value, type': function(value, type) {
      // 当值或类型改变时，重新格式化显示
      if (typeof value === 'number') {
        const formattedValue = this.formatValue(value, type);
        this.setData({
          value: formattedValue
        });
      }
    }
  }
});