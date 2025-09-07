// pages/devicePurchase/index.js
Page({
  data: {
    deviceList: [
      {
        id: 'prod001',
        name: 'GPS定位器',
        model: 'GPS-T800',
        price: 599,
        stock: 15,
        image: '/images/icons/device.png',
        description: '高精度GPS定位器，支持实时定位、轨迹回放、电子围栏等功能。'
      },
      {
        id: 'prod002',
        name: '车载摄像头',
        model: 'CAM-X200',
        price: 899,
        stock: 8,
        image: '/images/icons/device.png',
        description: '高清车载摄像头，支持夜视、远程监控、云存储等功能。'
      },
      {
        id: 'prod003',
        name: '油量传感器',
        model: 'OIL-S100',
        price: 499,
        stock: 20,
        image: '/images/icons/device.png',
        description: '高精度油量传感器，实时监控油量变化，防止油耗异常。'
      },
      {
        id: 'prod004',
        name: '温度监控器',
        model: 'TEMP-M50',
        price: 299,
        stock: 30,
        image: '/images/icons/device.png',
        description: '车载温度监控器，适用于冷链物流，实时监控货物温度。'
      }
    ],
    cart: [],
    totalAmount: 0
  },

  onLoad() {
    // 页面加载时的逻辑
  },

  // 查看设备详情
  viewDeviceDetail(e) {
    const id = e.currentTarget.dataset.id;
    const device = this.data.deviceList.find(function(item) { return item.id === id; });
    
    if (device) {
      wx.showModal({
        title: device.name + ' ' + device.model,
        content: device.description,
        showCancel: false
      });
    }
  },

  // 添加到购物车
  addToCart(e) {
    const id = e.currentTarget.dataset.id;
    const device = this.data.deviceList.find(function(item) { return item.id === id; });
    
    if (device) {
      // 检查购物车中是否已有该商品
      const cart = this.data.cart;
      const existingIndex = cart.findIndex(function(item) { return item.id === id; });
      
      if (existingIndex !== -1) {
        // 已存在，数量+1
        cart[existingIndex].quantity += 1;
      } else {
        // 不存在，添加到购物车
        cart.push({
          id: device.id,
          name: device.name,
          model: device.model,
          price: device.price,
          quantity: 1
        });
      }
      
      // 计算总金额
      const totalAmount = cart.reduce(function(sum, item) {
        return sum + (item.price * item.quantity);
      }, 0);
      
      this.setData({
        cart: cart,
        totalAmount: totalAmount
      });
      
      wx.showToast({
        title: '已添加到购物车',
        icon: 'success'
      });
    }
  },

  // 移除购物车商品
  removeFromCart(e) {
    const id = e.currentTarget.dataset.id;
    let cart = this.data.cart;
    
    // 过滤掉要移除的商品
    cart = cart.filter(function(item) { return item.id !== id; });
    
    // 重新计算总金额
    const totalAmount = cart.reduce(function(sum, item) {
      return sum + (item.price * item.quantity);
    }, 0);
    
    this.setData({
      cart: cart,
      totalAmount: totalAmount
    });
  },

  // 提交订单
  submitOrder() {
    if (this.data.cart.length === 0) {
      wx.showToast({
        title: '购物车为空',
        icon: 'none'
      });
      return;
    }
    
    wx.showModal({
      title: '确认订单',
      content: '总金额: ¥' + this.data.totalAmount.toFixed(2),
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '订单提交成功',
            icon: 'success'
          });
          
          // 清空购物车
          this.setData({
            cart: [],
            totalAmount: 0
          });
        }
      }
    });
  }
});