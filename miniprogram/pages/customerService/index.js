// pages/customerService/index.js
Page({
  data: {
    serviceHotline: '400-123-4567',
    workingHours: '周一至周五 9:00-18:00',
    commonQuestions: [
      {
        title: '如何充值账户？',
        answer: '您可以在工作台-充电功能-充值账号中进行账户充值，支持微信支付、支付宝等多种支付方式。'
      },
      {
        title: '如何查看车辆运行状态？',
        answer: '您可以在首页查看车辆实时状态，或在运营页面查看车辆详细运行数据。'
      },
      {
        title: '如何添加新车辆？',
        answer: '您可以在工作台-基础功能-车辆管理中添加新车辆，填写车辆信息后提交审核。'
      },
      {
        title: '如何申请维修报销？',
        answer: '您可以在工作台-基础功能-成本管理中提交维修记录，然后在报销审核中提交报销申请。'
      },
      {
        title: '如何激活充电卡？',
        answer: '您可以在工作台-充电功能-充电卡激活中扫描充电卡背面的二维码进行激活。'
      }
    ],
    feedbackTypes: [
      { value: 'suggestion', label: '功能建议' },
      { value: 'bug', label: '问题反馈' },
      { value: 'complaint', label: '投诉' },
      { value: 'other', label: '其他' }
    ],
    selectedType: 'suggestion',
    feedbackContent: '',
    contactInfo: ''
  },

  onLoad(options) {
    // 页面加载时的初始化操作
  },

  // 拨打客服电话
  callServiceHotline() {
    wx.makePhoneCall({
      phoneNumber: this.data.serviceHotline,
      success: () => {
        console.log('拨打电话成功');
      },
      fail: (err) => {
        console.error('拨打电话失败', err);
        wx.showToast({
          title: '拨打电话失败',
          icon: 'none'
        });
      }
    });
  },

  // 复制客服电话
  copyServiceHotline() {
    wx.setClipboardData({
      data: this.data.serviceHotline,
      success: () => {
        wx.showToast({
          title: '电话号码已复制',
          icon: 'success'
        });
      }
    });
  },

  // 展开/收起常见问题
  toggleQuestion(e) {
    const index = e.currentTarget.dataset.index;
    const expanded = `commonQuestions[${index}].expanded`;
    this.setData({
      [expanded]: !this.data.commonQuestions[index].expanded
    });
  },

  // 选择反馈类型
  onTypeChange(e) {
    this.setData({
      selectedType: e.detail.value
    });
  },

  // 输入反馈内容
  onContentInput(e) {
    this.setData({
      feedbackContent: e.detail.value
    });
  },

  // 输入联系方式
  onContactInput(e) {
    this.setData({
      contactInfo: e.detail.value
    });
  },

  // 提交反馈
  submitFeedback() {
    if (!this.data.feedbackContent.trim()) {
      wx.showToast({
        title: '请输入反馈内容',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '提交中...'
    });

    // 模拟提交过程
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({
        title: '反馈提交成功',
        icon: 'success'
      });

      // 清空表单
      this.setData({
        feedbackContent: '',
        contactInfo: ''
      });
    }, 1500);
  },

  // 在线客服
  contactOnlineService() {
    wx.showToast({
      title: '在线客服功能开发中',
      icon: 'none'
    });
  }
})