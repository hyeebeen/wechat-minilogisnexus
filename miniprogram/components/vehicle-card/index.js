// components/vehicle-card/index.js
Component({
  properties: {
    vehicle: {
      type: Object,
      value: {}
    },
    show: {
      type: Boolean,
      value: false
    }
  },
  
  methods: {
    // 关闭卡片
    onClose() {
      this.triggerEvent('close')
    },
    
    // 拨打电话
    onCall() {
      this.triggerEvent('call')
    },
    
    // 查看详情
    onViewDetail() {
      this.triggerEvent('detail', { id: this.data.vehicle.id })
    },
    
    // 导航
    onNavigate() {
      const { latitude, longitude } = this.data.vehicle.location
      wx.openLocation({
        latitude,
        longitude,
        name: this.data.vehicle.plateNumber,
        address: this.data.vehicle.region
      })
    }
  }
})