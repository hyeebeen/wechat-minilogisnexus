// pages/driverDetail/index.js
Page({
  data: {
    driverId: '',
    driver: null,
    performanceData: {
      labels: ['准时率', '服务态度', '驾驶技术', '车辆保养', '客户满意度'],
      values: [4.8, 4.6, 4.9, 4.7, 4.5]
    },
    activeTab: 0,
    tabs: [
      { title: '基本信息' },
      { title: '绩效评估' },
      { title: '行程记录' }
    ],
    tripRecords: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({
        driverId: options.id
      });
      this.loadDriverInfo(options.id);
      this.loadTripRecords(options.id);
    }
  },

  // 加载司机信息
  loadDriverInfo(id) {
    // 模拟数据，实际项目中应该从API获取
    const mockDrivers = [
      {
        id: 'driver001',
        name: '张三',
        avatar: '',
        phone: '13800138001',
        status: 'active',
        rating: 4.8,
        seniority: 3.5, // 工龄（年）
        completedOrders: 1256,
        vehicleId: 'vehicle001',
        vehiclePlate: '粤B12345',
        idCard: '440101199001011234',
        licenseType: 'A2',
        licenseExpiry: '2028-05-20',
        address: '广州市天河区天河路123号',
        emergencyContact: '李四',
        emergencyPhone: '13900139000',
        joinDate: '2022-03-15',
        lastHealthCheck: '2025-01-10',
        insuranceExpiry: '2026-03-15'
      },
      {
        id: 'driver002',
        name: '李四',
        avatar: '',
        phone: '13800138002',
        status: 'active',
        rating: 4.5,
        seniority: 2.0,
        completedOrders: 856,
        vehicleId: 'vehicle002',
        vehiclePlate: '粤B54321',
        idCard: '440101199002022345',
        licenseType: 'B1',
        licenseExpiry: '2027-08-15',
        address: '广州市海珠区江南大道456号',
        emergencyContact: '王五',
        emergencyPhone: '13900139001',
        joinDate: '2023-06-10',
        lastHealthCheck: '2025-02-20',
        insuranceExpiry: '2026-06-10'
      },
      {
        id: 'driver003',
        name: '王五',
        avatar: '',
        phone: '13800138003',
        status: 'rest',
        rating: 4.9,
        seniority: 5.0,
        completedOrders: 2100,
        vehicleId: 'vehicle003',
        vehiclePlate: '粤B67890',
        idCard: '440101198503033456',
        licenseType: 'A1',
        licenseExpiry: '2029-04-25',
        address: '广州市番禺区市桥大道789号',
        emergencyContact: '赵六',
        emergencyPhone: '13900139002',
        joinDate: '2020-01-05',
        lastHealthCheck: '2025-03-15',
        insuranceExpiry: '2026-01-05'
      }
    ];

    const driver = mockDrivers.find(d => d.id === id);
    if (driver) {
      this.setData({ driver });
    } else {
      wx.showToast({
        title: '未找到司机信息',
        icon: 'error'
      });
    }
  },

  // 加载行程记录
  loadTripRecords(driverId) {
    // 模拟数据，实际项目中应该从API获取
    const mockTripRecords = [
      {
        id: 'trip001',
        driverId: 'driver001',
        date: '2025-08-15',
        startTime: '08:30',
        endTime: '10:45',
        startLocation: '广州市天河区天河路',
        endLocation: '广州市白云区机场路',
        distance: 35.6,
        duration: 135, // 分钟
        energyConsumption: 8.2, // kWh
        status: 'completed'
      },
      {
        id: 'trip002',
        driverId: 'driver001',
        date: '2025-08-16',
        startTime: '13:15',
        endTime: '15:30',
        startLocation: '广州市白云区机场路',
        endLocation: '广州市番禺区市桥',
        distance: 42.3,
        duration: 135,
        energyConsumption: 9.5,
        status: 'completed'
      },
      {
        id: 'trip003',
        driverId: 'driver001',
        date: '2025-08-17',
        startTime: '09:00',
        endTime: '11:20',
        startLocation: '广州市番禺区市桥',
        endLocation: '广州市南沙区南沙港',
        distance: 38.7,
        duration: 140,
        energyConsumption: 8.9,
        status: 'completed'
      },
      {
        id: 'trip004',
        driverId: 'driver002',
        date: '2025-08-15',
        startTime: '07:45',
        endTime: '09:30',
        startLocation: '广州市海珠区江南大道',
        endLocation: '广州市天河区珠江新城',
        distance: 15.2,
        duration: 105,
        energyConsumption: 3.8,
        status: 'completed'
      }
    ];

    const tripRecords = mockTripRecords.filter(trip => trip.driverId === driverId);
    this.setData({ tripRecords });
  },

  // 标签页切换
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.value
    });
  },

  // 拨打电话
  callDriver() {
    if (this.data.driver && this.data.driver.phone) {
      wx.makePhoneCall({
        phoneNumber: this.data.driver.phone
      });
    }
  },

  // 拨打紧急联系人电话
  callEmergencyContact() {
    if (this.data.driver && this.data.driver.emergencyPhone) {
      wx.makePhoneCall({
        phoneNumber: this.data.driver.emergencyPhone
      });
    }
  },

  // 查看司机驾驶的车辆详情
  viewVehicleDetail() {
    if (this.data.driver && this.data.driver.vehicleId) {
      wx.navigateTo({
        url: `/pages/vehicleHistory/index?id=${this.data.driver.vehicleId}`
      });
    }
  },

  // 绘制雷达图
  drawRadarChart() {
    const ctx = wx.createCanvasContext('performanceChart', this);
    const { labels, values } = this.data.performanceData;
    
    // 设置画布背景色
    ctx.setFillStyle('#ffffff');
    ctx.fillRect(0, 0, 300, 300);
    
    // 雷达图中心点和半径
    const centerX = 150;
    const centerY = 150;
    const radius = 100;
    
    // 绘制雷达图网格
    ctx.setLineWidth(1);
    ctx.setStrokeStyle('#dddddd');
    
    // 绘制同心圆
    for (let i = 1; i <= 5; i++) {
      const r = radius * i / 5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, 2 * Math.PI);
      ctx.stroke();
    }
    
    // 绘制轴线
    const angleStep = 2 * Math.PI / labels.length;
    for (let i = 0; i < labels.length; i++) {
      const angle = i * angleStep;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
      
      // 绘制标签
      const labelX = centerX + (radius + 20) * Math.cos(angle);
      const labelY = centerY + (radius + 20) * Math.sin(angle);
      
      ctx.setFontSize(12);
      ctx.setFillStyle('#333333');
      ctx.fillText(labels[i], labelX - 15, labelY);
    }
    
    // 绘制数据区域
    ctx.beginPath();
    for (let i = 0; i < values.length; i++) {
      const value = values[i];
      const angle = i * angleStep;
      const r = radius * value / 5;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.setFillStyle('rgba(26, 115, 232, 0.3)');
    ctx.fill();
    ctx.setStrokeStyle('#1A73E8');
    ctx.stroke();
    
    // 绘制数据点
    for (let i = 0; i < values.length; i++) {
      const value = values[i];
      const angle = i * angleStep;
      const r = radius * value / 5;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.setFillStyle('#1A73E8');
      ctx.fill();
    }
    
    ctx.draw();
  },

  onReady() {
    // 页面渲染完成后，绘制雷达图
    setTimeout(() => {
      this.drawRadarChart();
    }, 300);
  }
});