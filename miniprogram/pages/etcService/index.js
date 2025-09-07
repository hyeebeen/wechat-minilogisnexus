// pages/etcService/index.js
Page({
  data: {
    etcCards: [
      {
        id: 'etc001',
        plateNumber: '粤B12345',
        balance: 358.50,
        status: 'normal',
        lastRecharge: '2025-08-01',
        autoRecharge: true
      },
      {
        id: 'etc002',
        plateNumber: '粤B67890',
        balance: 125.75,
        status: 'warning',
        lastRecharge: '2025-07-15',
        autoRecharge: false
      },
      {
        id: 'etc003',
        plateNumber: '粤B54321',
        balance: 0,
        status: 'error',
        lastRecharge: '2025-06-20',
        autoRecharge: false
      }
    ],
    recentTransactions: [
      {
        id: 'trans001',
        plateNumber: '粤B12345',
        amount: -15.00,
        location: '广深高速 - 福田收费站',
        time: '2025-08-18 09:15:22'
      },
      {
        id: 'trans002',
        plateNumber: '粤B67890',
        amount: -25.50,
        location: '京港澳高速 - 南头收费站',
        time: '2025-08-17 18:30:45'
      },
      {
        id: 'trans003',
        plateNumber: '粤B12345',
        amount: 200.00,
        location: '在线充值',
        time: '2025-08-15 14:22:10'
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

  // 查看ETC卡详情
  viewEtcDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.showToast({
      title: '查看详情功能开发中',
      icon: 'none'
    });
  },

  // 充值ETC卡
  rechargeEtc(e) {
    const id = e.currentTarget.dataset.id;
    const card = this.data.etcCards.find(function(item) { return item.id === id; });
    
    if (card) {
      wx.showModal({
        title: '充值ETC卡',
        content: '请选择充值金额',
        editable: true,
        placeholderText: '输入充值金额',
        success: (res) => {
          if (res.confirm) {
            const amount = parseFloat(res.content);
            
            if (isNaN(amount) || amount <= 0) {
              wx.showToast({
                title: '请输入有效金额',
                icon: 'none'
              });
              return;
            }
            
            // 更新ETC卡余额
            const etcCards = this.data.etcCards;
            const index = etcCards.findIndex(function(item) { return item.id === id; });
            
            if (index !== -1) {
              etcCards[index].balance += amount;
              etcCards[index].lastRecharge = '2025-08-19';
              etcCards[index].status = 'normal';
              
              // 添加新的交易记录
              const newTransaction = {
                id: 'trans' + Date.now(),
                plateNumber: card.plateNumber,
                amount: amount,
                location: '在线充值',
                time: '2025-08-19 ' + new Date().getHours() + ':' + new Date().getMinutes() + ':' + new Date().getSeconds()
              };
              
              const recentTransactions = [newTransaction, ...this.data.recentTransactions];
              
              this.setData({
                etcCards,
                recentTransactions
              });
              
              wx.showToast({
                title: '充值成功',
                icon: 'success'
              });
            }
          }
        }
      });
    }
  },

  // 开启/关闭自动充值
  toggleAutoRecharge(e) {
    const id = e.currentTarget.dataset.id;
    const etcCards = this.data.etcCards;
    const index = etcCards.findIndex(function(item) { return item.id === id; });
    
    if (index !== -1) {
      etcCards[index].autoRecharge = !etcCards[index].autoRecharge;
      this.setData({ etcCards });
      
      wx.showToast({
        title: etcCards[index].autoRecharge ? '已开启自动充值' : '已关闭自动充值',
        icon: 'success'
      });
    }
  },

  // 申请新ETC卡
  applyNewEtc() {
    wx.showToast({
      title: '申请新ETC卡功能开发中',
      icon: 'none'
    });
  }
});