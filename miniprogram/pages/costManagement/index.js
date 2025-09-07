// pages/costManagement/index.js
const syncHelper = require('../../utils/syncHelper');
const syncManagerModule = require('../../utils/syncManager');
const { DataType } = syncManagerModule;
const syncManager = syncManagerModule.default || syncManagerModule.syncManager;
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    // 月度统计数据
    monthlyStats: {
      totalCost: 2580.50,
      costTrend: 12.5,
      avgPerKm: 0.85,
      kmTrend: -5.2,
      recordCount: 28,
      avgAmount: 92.16,
      maxAmount: 450.00
    },
    
    // 费用分类
    costCategories: [
      {
        id: 'fuel',
        name: '油费',
        icon: 'local-gas-station',
        iconClass: 'fuel-icon',
        count: 8
      },
      {
        id: 'toll',
        name: '过路费',
        icon: 'location',
        iconClass: 'toll-icon',
        count: 12
      },
      {
        id: 'maintenance',
        name: '维修费',
        icon: 'tools',
        iconClass: 'maintenance-icon',
        count: 3
      },
      {
        id: 'parking',
        name: '停车费',
        icon: 'local-parking',
        iconClass: 'parking-icon',
        count: 5
      },
      {
        id: 'insurance',
        name: '保险费',
        icon: 'security',
        iconClass: 'insurance-icon',
        count: 1
      },
      {
        id: 'other',
        name: '其他',
        icon: 'more-horizontal',
        iconClass: 'other-icon',
        count: 2
      }
    ],
    
    activeCategory: 'fuel',
    currentCategoryName: '油费',
    
    // 费用记录数据
    allExpenses: [],
    filteredExpenses: [],
    groupedExpenses: [],
    
    // 筛选相关
    showFilterPopup: false,
    filterCount: 0,
    filterOptions: {
      dateRange: [],
      minAmount: '',
      maxAmount: '',
      recordTypes: []
    },
    
    loading: false
  },

  onLoad() {
    this.loadExpenseData();
    this.updateCategoryName();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        active: 2
      });
    }
    
    // 刷新数据
    this.loadExpenseData();
  },

  // 加载费用数据
  loadExpenseData() {
    this.setData({ loading: true });
    
    // 模拟从本地存储或API获取数据
    setTimeout(() => {
      const mockExpenses = this.generateMockExpenses();
      this.setData({
        allExpenses: mockExpenses,
        loading: false
      });
      
      this.filterExpensesByCategory();
    }, 800);
  },

  // 生成模拟费用数据
  generateMockExpenses() {
    const categories = ['fuel', 'toll', 'maintenance', 'parking', 'insurance', 'other'];
    const categoryNames = ['油费', '过路费', '维修费', '停车费', '保险费', '其他'];
    const categoryIcons = ['local-gas-station', 'location', 'tools', 'local-parking', 'security', 'more-horizontal'];
    const categoryClasses = ['fuel-icon', 'toll-icon', 'maintenance-icon', 'parking-icon', 'insurance-icon', 'other-icon'];
    
    const expenses = [];
    const now = new Date();
    
    for (let i = 0; i < 50; i++) {
      const categoryIndex = Math.floor(Math.random() * categories.length);
      const date = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
      const amount = (Math.random() * 400 + 50).toFixed(2);
      
      expenses.push({
        id: `expense_${i + 1}`,
        category: categories[categoryIndex],
        categoryName: categoryNames[categoryIndex],
        categoryIcon: categoryIcons[categoryIndex],
        categoryClass: categoryClasses[categoryIndex],
        amount: parseFloat(amount),
        description: this.generateDescription(categories[categoryIndex]),
        date: this.formatDate(date),
        time: this.formatTime(date),
        timestamp: date.getTime(),
        isOCR: Math.random() > 0.6,
        hasImage: Math.random() > 0.4,
        recordType: Math.random() > 0.6 ? 'ocr' : 'manual'
      });
    }
    
    return expenses.sort((a, b) => b.timestamp - a.timestamp);
  },

  // 生成描述文本
  generateDescription(category) {
    const descriptions = {
      fuel: ['中石化加油站', '中石油加油站', '壳牌加油站', '私人加油站', '高速服务区加油'],
      toll: ['京沪高速通行费', '沪宁高速通行费', '绕城高速通行费', '市内高架通行费', '跨江大桥通行费'],
      maintenance: ['更换机油', '轮胎维修', '刹车片更换', '空调维修', '发动机检修'],
      parking: ['商场停车费', '机场停车费', '酒店停车费', '路边停车费', '地下车库停车费'],
      insurance: ['车辆保险费', '第三方责任险', '车损险', '盗抢险', '玻璃单独破碎险'],
      other: ['洗车费', '年检费', '违章罚款', '车辆装饰', '导航设备']
    };
    
    const categoryDescriptions = descriptions[category] || ['其他费用'];
    return categoryDescriptions[Math.floor(Math.random() * categoryDescriptions.length)];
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

  // 分类切换
  onCategoryChange(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({
      activeCategory: category
    });
    
    this.updateCategoryName();
    this.filterExpensesByCategory();
  },

  // 更新当前分类名称
  updateCategoryName() {
    const category = this.data.costCategories.find(cat => cat.id === this.data.activeCategory);
    this.setData({
      currentCategoryName: category ? category.name : '全部'
    });
  },

  // 按分类筛选费用
  filterExpensesByCategory() {
    const { allExpenses, activeCategory } = this.data;
    const filteredExpenses = allExpenses.filter(expense => expense.category === activeCategory);
    
    this.setData({
      filteredExpenses
    });
    
    this.groupExpensesByDate();
  },

  // 按日期分组费用
  groupExpensesByDate() {
    const { filteredExpenses } = this.data;
    const grouped = {};
    
    filteredExpenses.forEach(expense => {
      const date = expense.date;
      if (!grouped[date]) {
        grouped[date] = {
          date,
          expenses: [],
          total: 0
        };
      }
      grouped[date].expenses.push(expense);
      grouped[date].total += expense.amount;
    });
    
    const groupedExpenses = Object.values(grouped).map(group => ({
      ...group,
      total: group.total.toFixed(2)
    }));
    
    this.setData({
      groupedExpenses
    });
  },

  // 打开拍照记账
  openCameraRecord() {
    wx.navigateTo({
      url: '/pages/costRecord/index?mode=camera'
    });
  },

  // 打开手动记录
  openManualRecord() {
    wx.navigateTo({
      url: '/pages/costRecord/index?mode=manual'
    });
  },

  // 打开导入记录
  openImportRecord() {
    wx.showToast({
      title: '导入功能开发中',
      icon: 'none'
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

  // 查看费用详情
  viewExpenseDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/expenseDetail/index?id=${id}`
    });
  },

  // 编辑费用
  editExpense(e) {
    e.stopPropagation();
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/costRecord/index?mode=edit&id=${id}`
    });
  },

  // 删除费用
  deleteExpense(e) {
    e.stopPropagation();
    const { id } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条费用记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.handleDeleteExpense(id);
        }
      }
    });
  },

  // 处理删除费用
  handleDeleteExpense(id) {
    wx.showLoading({
      title: '删除中...'
    });
    
    setTimeout(() => {
      const allExpenses = this.data.allExpenses.filter(expense => expense.id !== id);
      this.setData({
        allExpenses
      });
      
      this.filterExpensesByCategory();
      
      wx.hideLoading();
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
    }, 1000);
  },

  // 日期范围变化
  onDateRangeChange(e) {
    this.setData({
      'filterOptions.dateRange': e.detail.value
    });
  },

  // 最小金额变化
  onMinAmountChange(e) {
    this.setData({
      'filterOptions.minAmount': e.detail.value
    });
  },

  // 最大金额变化
  onMaxAmountChange(e) {
    this.setData({
      'filterOptions.maxAmount': e.detail.value
    });
  },

  // 记录类型变化
  onRecordTypesChange(e) {
    this.setData({
      'filterOptions.recordTypes': e.detail.value
    });
  },

  // 重置筛选
  resetFilter() {
    this.setData({
      filterOptions: {
        dateRange: [],
        minAmount: '',
        maxAmount: '',
        recordTypes: []
      },
      filterCount: 0
    });
  },

  // 应用筛选
  applyFilter() {
    const { filterOptions } = this.data;
    let filterCount = 0;
    
    // 计算筛选条件数量
    if (filterOptions.dateRange.length > 0) filterCount++;
    if (filterOptions.minAmount || filterOptions.maxAmount) filterCount++;
    if (filterOptions.recordTypes.length > 0) filterCount++;
    
    this.setData({
      filterCount,
      showFilterPopup: false
    });
    
    // 应用筛选逻辑
    this.applyFilterLogic();
    
    wx.showToast({
      title: '筛选已应用',
      icon: 'success'
    });
  },

  // 取消筛选
  cancelFilter() {
    this.setData({
      showFilterPopup: false
    });
  },

  // 应用筛选逻辑
  applyFilterLogic() {
    const { allExpenses, filterOptions, activeCategory } = this.data;
    let filteredExpenses = allExpenses.filter(expense => expense.category === activeCategory);
    
    // 日期范围筛选
    if (filterOptions.dateRange && filterOptions.dateRange.length === 2) {
      const [startDate, endDate] = filterOptions.dateRange;
      const start = new Date(startDate).getTime();
      const end = new Date(endDate).getTime();
      
      filteredExpenses = filteredExpenses.filter(expense => {
        return expense.timestamp >= start && expense.timestamp <= end;
      });
    }
    
    // 金额范围筛选
    if (filterOptions.minAmount) {
      const minAmount = parseFloat(filterOptions.minAmount);
      filteredExpenses = filteredExpenses.filter(expense => expense.amount >= minAmount);
    }
    
    if (filterOptions.maxAmount) {
      const maxAmount = parseFloat(filterOptions.maxAmount);
      filteredExpenses = filteredExpenses.filter(expense => expense.amount <= maxAmount);
    }
    
    // 记录类型筛选
    if (filterOptions.recordTypes && filterOptions.recordTypes.length > 0) {
      filteredExpenses = filteredExpenses.filter(expense => {
        return filterOptions.recordTypes.includes(expense.recordType);
      });
    }
    
    this.setData({
      filteredExpenses
    });
    
    this.groupExpensesByDate();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadExpenseData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 2000);
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: '成本管理 - 司机运营管理系统',
      path: '/pages/costManagement/index',
      imageUrl: '/images/share-cost-management.png'
    };
  }
}));
