/**
 * 数据同步功能测试脚本
 * 用于测试离线环境下的数据缓存和恢复功能
 */

const syncManagerModule = require('./syncManager');
const syncManager = syncManagerModule.default;
const DataType = syncManagerModule.DataType;
const SyncStatus = syncManagerModule.SyncStatus;

/**
 * 测试离线数据添加和同步
 */
function testOfflineDataSync() {
  console.log('===== 开始测试离线数据同步功能 =====');
  
  // 1. 检查当前网络状态
  wx.getNetworkType({
    success: (res) => {
      const isOnline = res.networkType !== 'none';
      console.log(`当前网络状态: ${isOnline ? '在线' : '离线'}`);
      
      // 2. 模拟添加支出记录
      const expenseId = `test_expense_${Date.now()}`;
      const expenseData = {
        id: expenseId,
        date: '2025-08-19',
        category: '停车费',
        description: '测试支出记录',
        amount: 100,
        createTime: Date.now()
      };
      
      // 3. 保存到本地并添加到同步队列
      const success = syncManager.saveData(DataType.EXPENSE, 'add', expenseId, expenseData);
      console.log(`保存支出记录: ${success ? '成功' : '失败'}`);
      
      // 4. 检查本地存储
      const savedData = syncManager.getData(DataType.EXPENSE, expenseId);
      console.log('本地存储的数据:', savedData);
      
      // 5. 检查同步队列
      const pendingCount = syncManager.getPendingCount();
      console.log(`待同步项数量: ${pendingCount}`);
      
      // 6. 模拟网络恢复
      console.log('模拟网络恢复...');
      
      // 7. 触发同步
      syncManager.syncData().then(() => {
        // 8. 检查同步结果
        const newPendingCount = syncManager.getPendingCount();
        console.log(`同步后待同步项数量: ${newPendingCount}`);
        
        console.log('===== 测试完成 =====');
      });
    }
  });
}

/**
 * 测试数据统计功能
 */
function testDataStats() {
  console.log('===== 开始测试数据统计功能 =====');
  
  const stats = {
    vehicle: syncManager.getAllData(DataType.VEHICLE).length,
    driver: syncManager.getAllData(DataType.DRIVER).length,
    maintenance: syncManager.getAllData(DataType.MAINTENANCE).length,
    expense: syncManager.getAllData(DataType.EXPENSE).length,
    charging: syncManager.getAllData(DataType.CHARGING).length
  };
  
  console.log('数据统计:', stats);
  console.log('===== 测试完成 =====');
  
  return stats;
}

/**
 * 运行所有测试
 */
function runAllTests() {
  testOfflineDataSync();
  setTimeout(() => {
    testDataStats();
  }, 3000);
}

module.exports = {
  testOfflineDataSync,
  testDataStats,
  runAllTests
};
