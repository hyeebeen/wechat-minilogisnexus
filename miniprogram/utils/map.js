// utils/map.js
// 地图相关工具函数

/**
 * 计算两点之间的距离（公里）
 * @param {number} lat1 起点纬度
 * @param {number} lng1 起点经度
 * @param {number} lat2 终点纬度
 * @param {number} lng2 终点经度
 * @returns {number} 距离，单位公里
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // 地球半径，单位公里
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

/**
 * 将角度转换为弧度
 * @param {number} degrees 角度
 * @returns {number} 弧度
 */
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * 获取两点之间的驾车路线
 * @param {Object} origin 起点坐标 {latitude, longitude}
 * @param {Object} destination 终点坐标 {latitude, longitude}
 * @param {Function} callback 回调函数，参数为路线点数组
 */
function getDrivingRoute(origin, destination, callback) {
  // 实际项目中应该调用地图API获取路线
  // 这里使用模拟数据
  const mockRoute = generateMockRoute(origin, destination);
  callback(mockRoute);
}

/**
 * 生成模拟路线
 * @param {Object} origin 起点坐标 {latitude, longitude}
 * @param {Object} destination 终点坐标 {latitude, longitude}
 * @returns {Array} 路线点数组
 */
function generateMockRoute(origin, destination) {
  const route = [
    { latitude: origin.latitude, longitude: origin.longitude }
  ];
  
  // 生成10个中间点
  const latStep = (destination.latitude - origin.latitude) / 11;
  const lngStep = (destination.longitude - origin.longitude) / 11;
  
  for (let i = 1; i <= 10; i++) {
    // 添加一些随机偏移，使路线看起来更自然
    const randomLat = (Math.random() - 0.5) * 0.005;
    const randomLng = (Math.random() - 0.5) * 0.005;
    
    route.push({
      latitude: origin.latitude + latStep * i + randomLat,
      longitude: origin.longitude + lngStep * i + randomLng
    });
  }
  
  route.push({ latitude: destination.latitude, longitude: destination.longitude });
  
  return route;
}

/**
 * 获取当前位置
 * @param {Function} success 成功回调
 * @param {Function} fail 失败回调
 */
function getCurrentLocation(success, fail) {
  wx.getLocation({
    type: 'gcj02',
    success: success,
    fail: fail
  });
}

/**
 * 获取两点之间的预计行驶时间（分钟）
 * @param {Object} origin 起点坐标 {latitude, longitude}
 * @param {Object} destination 终点坐标 {latitude, longitude}
 * @returns {number} 预计行驶时间，单位分钟
 */
function getEstimatedDrivingTime(origin, destination) {
  // 实际项目中应该调用地图API获取预计行驶时间
  // 这里使用简化计算：假设平均速度为60km/h
  const distance = calculateDistance(
    origin.latitude, origin.longitude,
    destination.latitude, destination.longitude
  );
  
  // 距离(km) / 速度(km/h) * 60 = 时间(分钟)
  return Math.round(distance / 60 * 60);
}

module.exports = {
  calculateDistance,
  getDrivingRoute,
  getCurrentLocation,
  getEstimatedDrivingTime
};