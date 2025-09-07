// ec-canvas/ec-canvas.js
const echarts = require('./echarts');

Component({
  properties: {
    canvasId: {
      type: String,
      value: 'ec-canvas'
    },
    options: {
      type: Object
    }
  },

  data: {
    isCanvasReady: false
  },

  ready: function () {
    // 在组件在视图层布局完成后执行
    this.setData({
      isCanvasReady: true
    });
    
    // 如果已经有options，则初始化图表
    if (this.data.options) {
      this.init();
    }
  },

  methods: {
    init: function () {
      if (!this.data.isCanvasReady) {
        return;
      }
      
      const ctx = wx.createCanvasContext(this.data.canvasId, this);
      
      // 获取组件的宽高
      const query = wx.createSelectorQuery().in(this);
      query.select('.ec-canvas').boundingClientRect((res) => {
        // 初始化图表
        this.chart = echarts.init(ctx, null, {
          width: res.width,
          height: res.height
        });
        
        // 设置图表配置项
        if (this.data.options) {
          this.chart.setOption(this.data.options);
        }
        
        // 绘制图表
        ctx.draw();
      }).exec();
    },
    
    // 更新图表配置
    updateOptions: function(options) {
      this.setData({ options });
      
      if (this.chart) {
        this.chart.setOption(options);
        const ctx = wx.createCanvasContext(this.data.canvasId, this);
        ctx.draw();
      } else {
        this.init();
      }
    }
  }
});
