// pages/expenseForm/index.js
const syncHelper = require('../../utils/syncHelper');
const syncManagerModule = require('../../utils/syncManager');
const { withSync } = syncHelper;
const { DataType } = syncManagerModule;

Page({
  data: {
    formData: {
      date: '',
      category: '',
      description: '',
      amount: ''
    },
    categoryOptions: [
      { label: '保险费', value: '保险费' },
      { label: '停车费', value: '停车费' },
      { label: '过路费', value: '过路费' },
      { label: '清洗费', value: '清洗费' },
      { label: '其他', value: '其他' }
    ],
    rules: {
      date: [{ required: true, message: '请选择支出日期' }],
      category: [{ required: true, message: '请选择支出类别' }],
      amount: [{ required: true, message: '请输入支出金额' }]
    },
    syncStatus: {
      isOnline: true,
      pendingCount: 0,
      showSyncIcon: false
    }
  },

  onLoad() {
    // 设置默认日期为今天
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    
    this.setData({
      'formData.date': `${year}-${month}-${day}`
    });
    
    // 测试数据同步功能
    this.testDataSync();
  },
  
  // 测试数据同步功能
  testDataSync() {
    console.log('===== 开始测试数据同步功能 =====');
    
    // 1. 检查当前网络状态
    wx.getNetworkType({
      success: (res) => {
        const isOnline = res.networkType !== 'none';
        console.log(`当前网络状态: ${isOnline ? '在线' : '离线'}`);
        
        // 2. 模拟添加测试支出记录
        const expenseId = `test_expense_${Date.now()}`;
        const expenseData = {
          id: expenseId,
          date: this.data.formData.date,
          category: '测试类别',
          description: '自动测试支出记录',
          amount: 10,
          createTime: Date.now()
        };
        
        // 3. 保存到本地并添加到同步队列
        const success = this.saveDataToLocal('add', expenseId, expenseData);
        console.log(`保存测试支出记录: ${success ? '成功' : '失败'}`);
        
        // 4. 更新同步状态
        this._updateSyncStatus();
        console.log(`同步状态: ${JSON.stringify(this.data.syncStatus)}`);
        
        // 5. 显示测试结果
        wx.showToast({
          title: success ? '测试成功' : '测试失败',
          icon: success ? 'success' : 'error'
        });
        
        console.log('===== 测试完成 =====');
      }
    });
  },

  // 日期选择变化
  onDateChange(e) {
    this.setData({
      'formData.date': e.detail.value
    });
  },

  // 支出类别选择变化
  onCategoryChange(e) {
    this.setData({
      'formData.category': e.detail.value
    });
  },

  // 描述输入变化
  onDescriptionInput(e) {
    this.setData({
      'formData.description': e.detail.value
    });
  },

  // 金额输入变化
  onAmountInput(e) {
    this.setData({
      'formData.amount': e.detail.value
    });
  },

  // 提交表单
  submitForm() {
    const { formData, rules } = this.data;
    
    // 简单验证
    let isValid = true;
    let errorMessage = '';
    
    for (const key in rules) {
      const rule = rules[key][0];
      if (rule.required && !formData[key]) {
        isValid = false;
        errorMessage = rule.message;
        break;
      }
    }
    
    if (!isValid) {
      wx.showToast({
        title: errorMessage,
        icon: 'none'
      });
      return;
    }
    
    // 生成唯一ID
    const id = `expense_${Date.now()}`;
    
    // 构建完整的支出记录数据
    const expenseRecord = {
      id,
      date: formData.date,
      category: formData.category,
      description: formData.description || '',
      amount: parseFloat(formData.amount) || 0,
      createTime: Date.now()
    };
    
    wx.showLoading({
      title: '提交中...'
    });
    
    // 保存到本地并添加到同步队列
    const success = this.saveDataToLocal('add', id, expenseRecord);
    
    if (success) {
      wx.hideLoading();
      
      wx.showToast({
        title: '提交成功',
        icon: 'success',
        duration: 2000
      });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 2000);
    } else {
      wx.hideLoading();
      
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      });
    }
  },

  // 取消
  cancel() {
    wx.navigateBack();
  },
  
  // 保存数据到本地
  saveDataToLocal(action, id, data) {
    const syncManager = syncManagerModule.default || syncManagerModule.syncManager;
    return syncManager.saveData(DataType.EXPENSE, action, id, data);
  },
  
  // 更新同步状态
  _updateSyncStatus() {
    const syncManager = syncManagerModule.default || syncManagerModule.syncManager;
    const pendingCount = syncManager.getPendingCount();
    
    this.setData({
      syncStatus: {
        isOnline: syncManager.isOnline(),
        pendingCount,
        showSyncIcon: pendingCount > 0
      }
    });
  }
});