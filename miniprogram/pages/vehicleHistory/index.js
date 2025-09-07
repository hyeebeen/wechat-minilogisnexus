// pages/vehicleHistory/index.js
Page({
  data: {
    vehicleId: '',
    vehicleInfo: {
      plateNumber: '粤B12345',
      model: '比亚迪汉EV',
      status: '运行中'
    },
    activeTab: 0,
    tabs: [
      { title: '电量消耗' },
      { title: '行驶里程' },
      { title: '充电记录' }
    ],
    timeRange: [
      { title: '近7天', value: '7d' },
      { title: '近30天', value: '30d' },
      { title: '近3个月', value: '3m' },
      { title: '近半年', value: '6m' }
    ],
    selectedTimeRange: '7d',
    chartData: {
      '0': { // 电量消耗
        '7d': {
          xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          data: [18, 36, 65, 30, 78, 40, 33]
        },
        '30d': {
          xAxis: ['第1周', '第2周', '第3周', '第4周'],
          data: [120, 132, 101, 134]
        },
        '3m': {
          xAxis: ['1月', '2月', '3月'],
          data: [320, 332, 301]
        },
        '6m': {
          xAxis: ['1月', '2月', '3月', '4月', '5月', '6月'],
          data: [320, 332, 301, 334, 390, 330]
        }
      },
      '1': { // 行驶里程
        '7d': {
          xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          data: [12, 50, 51, 35, 70, 30, 20]
        },
        '30d': {
          xAxis: ['第1周', '第2周', '第3周', '第4周'],
          data: [100, 110, 90, 120]
        },
        '3m': {
          xAxis: ['1月', '2月', '3月'],
          data: [280, 290, 270]
        },
        '6m': {
          xAxis: ['1月', '2月', '3月', '4月', '5月', '6月'],
          data: [280, 290, 270, 300, 320, 310]
        }
      },
      '2': { // 充电次数
        '7d': {
          xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          data: [1, 2, 1, 3, 2, 1, 0]
        },
        '30d': {
          xAxis: ['第1周', '第2周', '第3周', '第4周'],
          data: [5, 6, 4, 7]
        },
        '3m': {
          xAxis: ['1月', '2月', '3月'],
          data: [15, 18, 12]
        },
        '6m': {
          xAxis: ['1月', '2月', '3月', '4月', '5月', '6月'],
          data: [15, 18, 12, 20, 16, 14]
        }
      }
    }
  },

  onLoad: function (options) {
    if (options.id) {
      this.setData({
        vehicleId: options.id
      });
      this.loadVehicleInfo(options.id);
    }
  },

  onReady: function() {
    // 页面渲染完成后，绘制图表
    this.drawChart();
  },

  loadVehicleInfo: function (id) {
    // 这里应该是从API获取车辆信息
    // 目前使用模拟数据
    console.log('加载车辆ID:', id, '的信息');
  },

  onTabChange: function (e) {
    const index = e.detail.value;
    this.setData({
      activeTab: index
    });
    this.drawChart();
  },

  onTimeRangeChange: function (e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      selectedTimeRange: value
    });
    this.drawChart();
  },

  drawChart: function () {
    const ctx = wx.createCanvasContext('historyChart', this);
    const tabIndex = this.data.activeTab;
    const timeRange = this.data.selectedTimeRange;
    const chartData = this.data.chartData[tabIndex][timeRange];
    
    // 设置画布背景色
    ctx.setFillStyle('#ffffff');
    ctx.fillRect(0, 0, 400, 250);
    
    // 绘制标题
    ctx.setFontSize(14);
    ctx.setFillStyle('#333333');
    ctx.fillText(this.data.tabs[tabIndex].title + '趋势图', 150, 20);
    
    // 绘制坐标轴
    ctx.beginPath();
    ctx.setLineWidth(1);
    ctx.setStrokeStyle('#dddddd');
    ctx.moveTo(40, 40);
    ctx.lineTo(40, 220);
    ctx.lineTo(360, 220);
    ctx.stroke();
    
    // 绘制X轴标签
    const xLabels = chartData.xAxis;
    const xStep = 320 / xLabels.length;
    ctx.setFontSize(10);
    ctx.setFillStyle('#666666');
    xLabels.forEach((label, index) => {
      ctx.fillText(label, 40 + xStep * (index + 0.5) - 10, 235);
    });
    
    // 计算Y轴范围
    const data = chartData.data;
    const maxValue = Math.max(...data) * 1.2;
    const yStep = 180 / 5;
    
    // 绘制Y轴标签和网格线
    for (let i = 0; i <= 5; i++) {
      const y = 220 - i * yStep;
      const value = Math.round(maxValue * i / 5);
      
      // 绘制网格线
      ctx.beginPath();
      ctx.setLineWidth(0.5);
      ctx.setLineDash([2, 2]);
      ctx.setStrokeStyle('#eeeeee');
      ctx.moveTo(40, y);
      ctx.lineTo(360, y);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // 绘制Y轴标签
      ctx.setFontSize(10);
      ctx.setFillStyle('#666666');
      ctx.fillText(value.toString(), 10, y + 3);
    }
    
    // 绘制数据线
    ctx.beginPath();
    ctx.setLineWidth(2);
    ctx.setStrokeStyle('#1A73E8');
    
    data.forEach((value, index) => {
      const x = 40 + xStep * (index + 0.5);
      const y = 220 - (value / maxValue) * 180;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      
      // 绘制数据点
      ctx.setFillStyle('#1A73E8');
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // 绘制数据值
      ctx.setFontSize(10);
      ctx.fillText(value.toString(), x - 5, y - 10);
    });
    
    ctx.stroke();
    
    // 绘制图例
    ctx.setFillStyle('#1A73E8');
    ctx.fillRect(150, 250, 10, 10);
    ctx.setFontSize(12);
    ctx.setFillStyle('#333333');
    ctx.fillText(this.data.tabs[tabIndex].title, 165, 260);
    
    // 执行绘制
    ctx.draw();
  }
});
