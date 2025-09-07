// 模拟数据
const mockData = {
  // 模拟车辆数据
  vehicles: [
    {
      id: 'V001',
      plateNumber: '演示车辆',
      status: 'RUNNING',
      speed: 80,
      location: {
        latitude: 22.53332,
        longitude: 114.05371
      },
      driver: '张三',
      mileage: 477.80,
      region: '广东省深圳市南山区'
    },
    {
      id: 'V002',
      plateNumber: '粤B12345',
      status: 'STOPPED',
      speed: 0,
      location: {
        latitude: 22.54332,
        longitude: 114.06371
      },
      driver: '李四',
      mileage: 325.60,
      region: '广东省深圳市福田区'
    },
    {
      id: 'V003',
      plateNumber: '粤B54321',
      status: 'OFFLINE',
      speed: 0,
      location: {
        latitude: 22.52332,
        longitude: 114.04371
      },
      driver: '王五',
      mileage: 0,
      region: '广东省深圳市罗湖区'
    }
  ],
  
  // 模拟充电站数据
  chargingStations: [
    {
      id: 'cs001',
      name: '特来电-深圳中新充电站',
      address: '龙岗区宝龙街道中新充电站',
      location: {
        latitude: 22.55332,
        longitude: 114.07371
      },
      distance: 14.40,
      price: 1.82,
      originalPrice: 1.91,
      discount: 0.09,
      brand: '特来电',
      power: '120kW',
      availableCount: 5,
      totalCount: 8,
      openTime: '24小时',
      phone: '400-1234-5678',
      paymentMethods: ['微信支付', '支付宝', '充电卡'],
      connectorTypes: ['国标', '特斯拉'],
      facilities: ['便利店', '咖啡厅', '洗手间', '免费WiFi'],
      rating: 4.8
    },
    {
      id: 'cs002',
      name: '国家电网-深圳盐田北山充电站',
      address: '盐田区盐田街道北山道161号',
      location: {
        latitude: 22.56332,
        longitude: 114.08371
      },
      distance: 17.91,
      price: 1.76,
      originalPrice: 1.91,
      discount: 0.15,
      brand: '国家电网',
      power: '60kW',
      availableCount: 3,
      totalCount: 6,
      openTime: '24小时',
      phone: '400-9876-5432',
      paymentMethods: ['微信支付', '支付宝', '充电卡'],
      connectorTypes: ['国标'],
      facilities: ['便利店', '洗手间'],
      rating: 4.5
    },
    {
      id: 'cs003',
      name: '星星充电-深圳南山科技园充电站',
      address: '南山区科技园南区',
      location: {
        latitude: 22.53332,
        longitude: 114.05371
      },
      distance: 5.6,
      price: 1.88,
      originalPrice: 1.95,
      discount: 0.07,
      brand: '星星充电',
      power: '180kW',
      availableCount: 8,
      totalCount: 12,
      openTime: '24小时',
      phone: '400-8765-4321',
      paymentMethods: ['微信支付', '支付宝', '充电卡', 'Apple Pay'],
      connectorTypes: ['国标', '特斯拉', 'CCS'],
      facilities: ['便利店', '咖啡厅', '洗手间', '免费WiFi', '休息区'],
      rating: 4.9
    }
  ]
}

module.exports = mockData