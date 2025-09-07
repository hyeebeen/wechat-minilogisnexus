// pages/orderCenter/index.js
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    // 订单统计数据
    orderStats: {
      totalOrders: 156,
      completedOrders: 142,
      pendingOrders: 8,
      cancelledOrders: 6,
      totalRevenue: 45680.50,
      avgOrderValue: 292.82
    },
    
    // 订单状态筛选
    statusTabs: [
      { id: 'all', name: '全部', count: 156 },
      { id: 'pending', name: '待接单', count: 3 },
      { id: 'accepted', name: '已接单', count: 5 },
      { id: 'inProgress', name: '进行中', count: 8 },
      { id: 'completed', name: '已完成', count: 142 },
      { id: 'cancelled', name: '已取消', count: 6 }
    ],
    
    activeStatus: 'all',
    currentStatusName: '全部',
    
    // 订单数据
    allOrders: [],
    filteredOrders: [],
    groupedOrders: [],
    
    // 搜索和筛选
    searchKeyword: '',
    showSearchBar: false,
    showFilterPopup: false,
    filterCount: 0,
    filterOptions: {
      dateRange: [],
      minAmount: '',
      maxAmount: '',
      orderTypes: [],
      customerTypes: []
    },
    
    // 页面状态
    loading: false,
    refreshing: false,
    hasMore: true,
    pageNum: 1,
    pageSize: 20
  },

  onLoad() {
    this.loadOrderData();
    this.updateStatusName();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        active: 1
      });
    }
    
    // 刷新数据
    this.refreshOrderData();
  },

  // 加载订单数据
  loadOrderData() {
    this.setData({ loading: true });
    
    setTimeout(() => {
      const mockOrders = this.generateMockOrders();
      this.setData({
        allOrders: mockOrders,
        loading: false
      });
      
      this.filterOrdersByStatus();
    }, 800);
  },

  // 刷新订单数据
  refreshOrderData() {
    this.setData({ refreshing: true });
    
    setTimeout(() => {
      const mockOrders = this.generateMockOrders();
      this.setData({
        allOrders: mockOrders,
        refreshing: false
      });
      
      this.filterOrdersByStatus();
    }, 1000);
  },

  // 生成模拟订单数据
  generateMockOrders() {
    const statuses = ['pending', 'accepted', 'inProgress', 'completed', 'cancelled'];
    const statusNames = ['待接单', '已接单', '进行中', '已完成', '已取消'];
    const statusColors = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'];
    
    const orderTypes = ['即时订单', '预约订单', '包车订单', '接送订单'];
    const customerTypes = ['个人客户', '企业客户', 'VIP客户'];
    
    const startLocations = ['深圳宝安机场', '深圳北站', '福田CBD', '南山科技园', '罗湖口岸'];
    const endLocations = ['香港机场', '广州南站', '东莞松山湖', '惠州大亚湾', '珠海拱北'];
    
    const orders = [];
    const now = new Date();
    
    for (let i = 0; i < 80; i++) {
      const statusIndex = this.getRandomStatusIndex(i);
      const date = new Date(now.getTime() - Math.random() * 15 * 24 * 60 * 60 * 1000);
      const amount = (Math.random() * 500 + 50).toFixed(2);
      const distance = (Math.random() * 100 + 10).toFixed(1);
      
      orders.push({
        id: `order_${String(i + 1).padStart(6, '0')}`,
        orderNo: `ORD${Date.now()}${String(i + 1).padStart(3, '0')}`,
        status: statuses[statusIndex],
        statusName: statusNames[statusIndex],
        statusColor: statusColors[statusIndex],
        orderType: orderTypes[Math.floor(Math.random() * orderTypes.length)],
        customerType: customerTypes[Math.floor(Math.random() * customerTypes.length)],
        customerName: this.generateCustomerName(),
        customerPhone: this.generatePhoneNumber(),
        startLocation: startLocations[Math.floor(Math.random() * startLocations.length)],
        endLocation: endLocations[Math.floor(Math.random() * endLocations.length)],
        amount: parseFloat(amount),
        distance: parseFloat(distance),
        duration: Math.floor(Math.random() * 120 + 30), // 分钟
        appointmentTime: this.generateAppointmentTime(date),
        createTime: this.formatDateTime(date),
        date: this.formatDate(date),
        time: this.formatTime(date),
        timestamp: date.getTime(),
        isUrgent: Math.random() > 0.8,
        hasSpecialRequests: Math.random() > 0.7,
        rating: statuses[statusIndex] === 'completed' ? (Math.random() * 2 + 3).toFixed(1) : null,
        remark: this.generateRemark()
      });
    }
    
    return orders.sort((a, b) => b.timestamp - a.timestamp);
  },

  // 获取随机状态索引（模拟真实分布）
  getRandomStatusIndex(index) {
    const weights = [0.02, 0.03, 0.05, 0.85, 0.05]; // 待接单、已接单、进行中、已完成、已取消的权重
    const random = Math.random();
    let sum = 0;
    
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random <= sum) {
        return i;
      }
    }
    
    return 3; // 默认已完成
  },

  // 生成客户姓名
  generateCustomerName() {
    const surnames = ['王', '李', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴'];
    const names = ['先生', '女士', '总', '经理', '主任'];
    const surname = surnames[Math.floor(Math.random() * surnames.length)];
    const name = names[Math.floor(Math.random() * names.length)];
    return surname + name;
  },

  // 生成手机号
  generatePhoneNumber() {
    const prefixes = ['138', '139', '150', '151', '188', '189'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    return prefix + suffix;
  },

  // 生成预约时间
  generateAppointmentTime(baseDate) {
    const appointmentDate = new Date(baseDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000);
    return this.formatDateTime(appointmentDate);
  },

  // 生成备注
  generateRemark() {
    const remarks = [
      '请准时到达',
      '客户行李较多',
      '需要儿童安全座椅',
      '客户是老人，请耐心',
      '雨天注意安全',
      '客户要求安静',
      '需要发票',
      '客户会晚到10分钟',
      '请提前5分钟到达',
      '客户有特殊要求'
    ];
    
    return Math.random() > 0.6 ? remarks[Math.floor(Math.random() * remarks.length)] : '';
  },

  // 格式化日期时间
  formatDateTime(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  // 格式化日期
  formatDate(date) {
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    if (this.isSameDay(date, today)) {
      return '今天';
    } else if (this.isSameDay(date, yesterday)) {
      return '昨天';
    } else {
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}月${day}日`;
    }
  },

  // 格式化时间
  formatTime(date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  },

  // 判断是否同一天
  isSameDay(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  },

  // 状态切换
  onStatusChange(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      activeStatus: status
    });
    
    this.updateStatusName();
    this.filterOrdersByStatus();
  },

  // 更新当前状态名称
  updateStatusName() {
    const status = this.data.statusTabs.find(tab => tab.id === this.data.activeStatus);
    this.setData({
      currentStatusName: status ? status.name : '全部'
    });
  },

  // 按状态筛选订单
  filterOrdersByStatus() {
    const { allOrders, activeStatus } = this.data;
    let filteredOrders = allOrders;
    
    if (activeStatus !== 'all') {
      filteredOrders = allOrders.filter(order => order.status === activeStatus);
    }
    
    this.setData({
      filteredOrders
    });
    
    this.groupOrdersByDate();
  },

  // 按日期分组订单
  groupOrdersByDate() {
    const { filteredOrders } = this.data;
    const grouped = {};
    
    filteredOrders.forEach(order => {
      const date = order.date;
      if (!grouped[date]) {
        grouped[date] = {
          date,
          orders: [],
          totalAmount: 0,
          count: 0
        };
      }
      grouped[date].orders.push(order);
      grouped[date].totalAmount += order.amount;
      grouped[date].count += 1;
    });
    
    const groupedOrders = Object.values(grouped).map(group => ({
      ...group,
      totalAmount: group.totalAmount.toFixed(2)
    }));
    
    this.setData({
      groupedOrders
    });
  },

  // 搜索功能
  toggleSearchBar() {
    this.setData({
      showSearchBar: !this.data.showSearchBar
    });
  },

  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
    
    this.performSearch();
  },

  performSearch() {
    const { allOrders, searchKeyword, activeStatus } = this.data;
    let filteredOrders = allOrders;
    
    // 状态筛选
    if (activeStatus !== 'all') {
      filteredOrders = filteredOrders.filter(order => order.status === activeStatus);
    }
    
    // 关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      filteredOrders = filteredOrders.filter(order => {
        return order.orderNo.toLowerCase().includes(keyword) ||
               order.customerName.toLowerCase().includes(keyword) ||
               order.startLocation.toLowerCase().includes(keyword) ||
               order.endLocation.toLowerCase().includes(keyword);
      });
    }
    
    this.setData({
      filteredOrders
    });
    
    this.groupOrdersByDate();
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/orderDetail/index?id=${id}`
    });
  },

  // 接单操作
  acceptOrder(e) {
    e.stopPropagation();
    const { id } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认接单',
      content: '确定要接受这个订单吗？',
      success: (res) => {
        if (res.confirm) {
          this.handleAcceptOrder(id);
        }
      }
    });
  },

  // 处理接单
  handleAcceptOrder(id) {
    wx.showLoading({
      title: '接单中...'
    });
    
    setTimeout(() => {
      const allOrders = this.data.allOrders.map(order => {
        if (order.id === id) {
          return {
            ...order,
            status: 'accepted',
            statusName: '已接单',
            statusColor: '#3b82f6'
          };
        }
        return order;
      });
      
      this.setData({
        allOrders
      });
      
      this.filterOrdersByStatus();
      
      wx.hideLoading();
      wx.showToast({
        title: '接单成功',
        icon: 'success'
      });
    }, 1000);
  },

  // 取消订单
  cancelOrder(e) {
    const order = e.detail.order;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？取消后无法恢复。',
      confirmColor: '#ef4444',
      success: (res) => {
        if (res.confirm) {
          this.handleCancelOrder(order.id);
        }
      }
    });
  },

  // 处理取消订单
  handleCancelOrder(id) {
    wx.showLoading({
      title: '取消中...'
    });
    
    setTimeout(() => {
      const allOrders = this.data.allOrders.map(order => {
        if (order.id === id) {
          return {
            ...order,
            status: 'cancelled',
            statusName: '已取消',
            statusColor: '#ef4444'
          };
        }
        return order;
      });
      
      this.setData({
        allOrders
      });
      
      this.filterOrdersByStatus();
      
      wx.hideLoading();
      wx.showToast({
        title: '订单已取消',
        icon: 'success'
      });
    }, 1000);
  },

  // 开始服务
  startService(e) {
    const order = e.detail.order;
    
    wx.showModal({
      title: '开始服务',
      content: '确定要开始为客户提供服务吗？',
      success: (res) => {
        if (res.confirm) {
          this.handleStartService(order.id);
        }
      }
    });
  },

  // 处理开始服务
  handleStartService(id) {
    wx.showLoading({
      title: '开始服务...'
    });
    
    setTimeout(() => {
      const allOrders = this.data.allOrders.map(order => {
        if (order.id === id) {
          return {
            ...order,
            status: 'inProgress',
            statusName: '进行中',
            statusColor: '#8b5cf6'
          };
        }
        return order;
      });
      
      this.setData({
        allOrders
      });
      
      this.filterOrdersByStatus();
      
      wx.hideLoading();
      wx.showToast({
        title: '服务已开始',
        icon: 'success'
      });
    }, 1000);
  },

  // 完成订单
  completeOrder(e) {
    const order = e.detail.order;
    
    wx.navigateTo({
      url: `/pages/orderComplete/index?id=${order.id}`
    });
  },

  // 联系客户
  contactCustomer(e) {
    const { phone } = e.detail;
    
    wx.makePhoneCall({
      phoneNumber: phone
    });
  },

  // 打开筛选
  openFilter() {
    this.setData({
      showFilterPopup: true
    });
  },

  // 筛选弹窗显示状态变化
  onFilterPopupChange(e) {
    this.setData({
      showFilterPopup: e.detail.visible
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshOrderData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 2000);
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: '订单中心 - 司机运营管理系统',
      path: '/pages/orderCenter/index',
      imageUrl: '/images/share-order-center.png'
    };
  }
}));
