// components/order-card/index.js
Component({
  properties: {
    // 订单数据
    order: {
      type: Object,
      value: {}
    },
    // 是否显示操作按钮
    showActions: {
      type: Boolean,
      value: true
    },
    // 卡片样式模式
    mode: {
      type: String,
      value: 'default' // default, compact, detail
    },
    // 是否可点击
    clickable: {
      type: Boolean,
      value: true
    }
  },

  data: {
    // 组件内部状态
  },

  methods: {
    // 点击卡片
    onCardTap() {
      if (!this.properties.clickable) return;
      
      this.triggerEvent('cardtap', {
        order: this.properties.order
      });
    },

    // 接单操作
    onAcceptOrder(e) {
      e.stopPropagation();
      
      this.triggerEvent('accept', {
        order: this.properties.order
      });
    },

    // 取消订单
    onCancelOrder(e) {
      e.stopPropagation();
      
      this.triggerEvent('cancel', {
        order: this.properties.order
      });
    },

    // 开始服务
    onStartService(e) {
      e.stopPropagation();
      
      this.triggerEvent('startservice', {
        order: this.properties.order
      });
    },

    // 完成订单
    onCompleteOrder(e) {
      e.stopPropagation();
      
      this.triggerEvent('complete', {
        order: this.properties.order
      });
    },

    // 联系客户
    onContactCustomer(e) {
      e.stopPropagation();
      
      this.triggerEvent('contact', {
        order: this.properties.order,
        phone: this.properties.order.customerPhone
      });
    },

    // 查看详情
    onViewDetail(e) {
      e.stopPropagation();
      
      this.triggerEvent('detail', {
        order: this.properties.order
      });
    },

    // 格式化距离
    formatDistance(distance) {
      if (distance < 1) {
        return (distance * 1000).toFixed(0) + 'm';
      }
      return distance.toFixed(1) + 'km';
    },

    // 格式化时长
    formatDuration(minutes) {
      if (minutes < 60) {
        return minutes + '分钟';
      }
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return hours + '小时' + (mins > 0 ? mins + '分钟' : '');
    },

    // 获取状态颜色
    getStatusColor(status) {
      const colorMap = {
        'pending': '#f59e0b',
        'accepted': '#3b82f6',
        'inProgress': '#8b5cf6',
        'completed': '#10b981',
        'cancelled': '#ef4444'
      };
      return colorMap[status] || '#6b7280';
    },

    // 获取状态背景色
    getStatusBgColor(status) {
      const bgColorMap = {
        'pending': 'rgba(245, 158, 11, 0.1)',
        'accepted': 'rgba(59, 130, 246, 0.1)',
        'inProgress': 'rgba(139, 92, 246, 0.1)',
        'completed': 'rgba(16, 185, 129, 0.1)',
        'cancelled': 'rgba(239, 68, 68, 0.1)'
      };
      return bgColorMap[status] || 'rgba(107, 114, 128, 0.1)';
    }
  },

  lifetimes: {
    attached() {
      // 组件实例被放入页面节点树后执行
    },

    detached() {
      // 组件实例被从页面节点树移除后执行
    }
  }
});