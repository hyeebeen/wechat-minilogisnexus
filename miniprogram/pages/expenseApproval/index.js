// pages/expenseApproval/index.js
Page({
  data: {
    expenseList: [
      {
        id: 'exp001',
        name: '张三',
        department: '运输部',
        amount: 1280.50,
        type: '差旅费',
        status: 'pending',
        date: '2025-08-15',
        attachments: 3
      },
      {
        id: 'exp002',
        name: '李四',
        department: '物流部',
        amount: 3450.00,
        type: '维修费',
        status: 'pending',
        date: '2025-08-16',
        attachments: 2
      },
      {
        id: 'exp003',
        name: '王五',
        department: '运输部',
        amount: 750.25,
        type: '油费报销',
        status: 'approved',
        date: '2025-08-14',
        attachments: 1
      },
      {
        id: 'exp004',
        name: '赵六',
        department: '行政部',
        amount: 5200.00,
        type: '设备采购',
        status: 'rejected',
        date: '2025-08-13',
        attachments: 4
      }
    ],
    activeTab: 0
  },

  onLoad() {
    // 页面加载时的逻辑
  },

  // 切换标签
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
  },

  // 查看报销详情
  viewExpenseDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.showToast({
      title: '查看详情功能开发中',
      icon: 'none'
    });
  },

  // 审批报销
  approveExpense(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '审批确认',
      content: '确定通过此报销申请吗？',
      success: (res) => {
        if (res.confirm) {
          // 更新报销状态
          const expenseList = this.data.expenseList;
          const index = expenseList.findIndex(function(item) { return item.id === id; });
          
          if (index !== -1) {
            expenseList[index].status = 'approved';
            this.setData({ expenseList });
            
            wx.showToast({
              title: '已通过审批',
              icon: 'success'
            });
          }
        }
      }
    });
  },

  // 拒绝报销
  rejectExpense(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '拒绝确认',
      content: '确定拒绝此报销申请吗？',
      success: (res) => {
        if (res.confirm) {
          // 更新报销状态
          const expenseList = this.data.expenseList;
          const index = expenseList.findIndex(function(item) { return item.id === id; });
          
          if (index !== -1) {
            expenseList[index].status = 'rejected';
            this.setData({ expenseList });
            
            wx.showToast({
              title: '已拒绝申请',
              icon: 'success'
            });
          }
        }
      }
    });
  }
});