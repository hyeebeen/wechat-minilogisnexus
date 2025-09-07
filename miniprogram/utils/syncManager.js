/**
 * 数据同步管理器
 * 用于处理数据的本地存储、同步和恢复
 */

// 同步状态枚举
const SyncStatus = {
  SYNCED: 'synced',       // 已同步
  PENDING: 'pending',     // 待同步
  SYNCING: 'syncing',     // 同步中
  FAILED: 'failed'        // 同步失败
};

// 数据类型枚举
const DataType = {
  VEHICLE: 'vehicle',           // 车辆数据
  DRIVER: 'driver',             // 司机数据
  MAINTENANCE: 'maintenance',   // 维修记录
  EXPENSE: 'expense',           // 其他支出
  CHARGING: 'charging'          // 充电记录
};

class SyncManager {
  constructor() {
    // 初始化同步队列
    this.syncQueue = [];
    // 初始化同步状态
    this.syncStatus = SyncStatus.SYNCED;
    // 网络状态
    this.isOnline = true;
    // 监听网络状态变化
    this._setupNetworkListener();
    // 加载同步队列
    this._loadSyncQueue();
  }

  /**
   * 设置网络状态监听器
   * @private
   */
  _setupNetworkListener() {
    wx.onNetworkStatusChange((res) => {
      console.log('网络状态变化:', res);
      this.isOnline = res.isConnected;
      
      // 如果网络恢复连接，尝试同步待同步的数据
      if (this.isOnline && this.syncQueue.length > 0) {
        this.syncData();
      }
    });
    
    // 获取当前网络状态
    wx.getNetworkType({
      success: (res) => {
        this.isOnline = res.networkType !== 'none';
        console.log('当前网络状态:', this.isOnline ? '在线' : '离线');
      }
    });
  }

  /**
   * 从本地存储加载同步队列
   * @private
   */
  _loadSyncQueue() {
    const queue = wx.getStorageSync('syncQueue') || [];
    this.syncQueue = queue;
    console.log('加载同步队列:', this.syncQueue);
  }

  /**
   * 保存同步队列到本地存储
   * @private
   */
  _saveSyncQueue() {
    wx.setStorageSync('syncQueue', this.syncQueue);
  }

  /**
   * 添加数据到本地存储
   * @param {string} key - 存储键名
   * @param {any} data - 要存储的数据
   * @private
   */
  _saveToStorage(key, data) {
    try {
      wx.setStorageSync(key, data);
      return true;
    } catch (e) {
      console.error('保存到本地存储失败:', e);
      return false;
    }
  }

  /**
   * 从本地存储获取数据
   * @param {string} key - 存储键名
   * @returns {any} 存储的数据
   * @private
   */
  _getFromStorage(key) {
    try {
      return wx.getStorageSync(key);
    } catch (e) {
      console.error('从本地存储获取数据失败:', e);
      return null;
    }
  }

  /**
   * 添加数据到同步队列
   * @param {string} type - 数据类型
   * @param {string} action - 操作类型 (add, update, delete)
   * @param {string} id - 数据ID
   * @param {any} data - 数据内容
   */
  addToSyncQueue(type, action, id, data) {
    const syncItem = {
      id: `${type}_${id}_${Date.now()}`,
      type,
      action,
      dataId: id,
      data,
      timestamp: Date.now(),
      status: SyncStatus.PENDING,
      retryCount: 0
    };
    
    this.syncQueue.push(syncItem);
    this._saveSyncQueue();
    
    // 如果在线，尝试立即同步
    if (this.isOnline) {
      this.syncData();
    }
    
    return syncItem.id;
  }

  /**
   * 同步数据到服务器
   */
  async syncData() {
    if (this.syncStatus === SyncStatus.SYNCING || this.syncQueue.length === 0) {
      return;
    }
    
    this.syncStatus = SyncStatus.SYNCING;
    
    try {
      // 获取待同步的项目
      const pendingItems = this.syncQueue.filter(item => 
        item.status === SyncStatus.PENDING || 
        (item.status === SyncStatus.FAILED && item.retryCount < 3)
      );
      
      if (pendingItems.length === 0) {
        this.syncStatus = SyncStatus.SYNCED;
        return;
      }
      
      console.log('开始同步数据, 待同步项:', pendingItems.length);
      
      // 逐个同步数据
      for (const item of pendingItems) {
        try {
          await this._syncItem(item);
          
          // 同步成功，从队列中移除
          const index = this.syncQueue.findIndex(i => i.id === item.id);
          if (index !== -1) {
            this.syncQueue.splice(index, 1);
          }
        } catch (error) {
          console.error('同步项目失败:', item, error);
          
          // 更新失败状态和重试次数
          const index = this.syncQueue.findIndex(i => i.id === item.id);
          if (index !== -1) {
            this.syncQueue[index].status = SyncStatus.FAILED;
            this.syncQueue[index].retryCount += 1;
            this.syncQueue[index].lastError = error.message;
          }
        }
      }
      
      // 保存更新后的同步队列
      this._saveSyncQueue();
      
      // 更新同步状态
      this.syncStatus = this.syncQueue.some(item => 
        item.status === SyncStatus.PENDING || 
        (item.status === SyncStatus.FAILED && item.retryCount < 3)
      ) ? SyncStatus.PENDING : SyncStatus.SYNCED;
      
      console.log('同步完成, 状态:', this.syncStatus);
    } catch (error) {
      console.error('同步过程发生错误:', error);
      this.syncStatus = SyncStatus.FAILED;
    }
  }

  /**
   * 同步单个数据项
   * @param {Object} item - 同步队列项
   * @private
   */
  async _syncItem(item) {
    return new Promise((resolve, reject) => {
      // 模拟API请求
      setTimeout(() => {
        // 模拟成功率80%
        if (Math.random() < 0.8) {
          console.log('同步成功:', item);
          resolve();
        } else {
          console.log('同步失败:', item);
          reject(new Error('网络请求失败'));
        }
      }, 500);
      
      // 实际项目中，这里应该是真实的API请求
      // wx.request({
      //   url: `https://api.example.com/${item.type}`,
      //   method: item.action === 'delete' ? 'DELETE' : (item.action === 'add' ? 'POST' : 'PUT'),
      //   data: item.data,
      //   success: (res) => {
      //     resolve(res);
      //   },
      //   fail: (error) => {
      //     reject(error);
      //   }
      // });
    });
  }

  /**
   * 保存数据到本地并添加到同步队列
   * @param {string} type - 数据类型
   * @param {string} action - 操作类型 (add, update, delete)
   * @param {string} id - 数据ID
   * @param {any} data - 数据内容
   * @returns {boolean} 是否保存成功
   */
  saveData(type, action, id, data) {
    // 保存到本地存储
    const storageKey = `${type}_${id}`;
    let success = false;
    
    if (action === 'delete') {
      try {
        wx.removeStorageSync(storageKey);
        success = true;
      } catch (e) {
        console.error('删除本地数据失败:', e);
      }
    } else {
      success = this._saveToStorage(storageKey, data);
      
      // 更新类型列表
      const listKey = `${type}_list`;
      const list = this._getFromStorage(listKey) || [];
      
      if (action === 'add' && !list.includes(id)) {
        list.push(id);
        this._saveToStorage(listKey, list);
      }
    }
    
    // 添加到同步队列
    if (success) {
      this.addToSyncQueue(type, action, id, data);
    }
    
    return success;
  }

  /**
   * 获取数据
   * @param {string} type - 数据类型
   * @param {string} id - 数据ID
   * @returns {any} 数据内容
   */
  getData(type, id) {
    const storageKey = `${type}_${id}`;
    return this._getFromStorage(storageKey);
  }

  /**
   * 获取指定类型的所有数据
   * @param {string} type - 数据类型
   * @returns {Array} 数据列表
   */
  getAllData(type) {
    const listKey = `${type}_list`;
    const idList = this._getFromStorage(listKey) || [];
    
    return idList.map(id => {
      return {
        id,
        ...this.getData(type, id)
      };
    }).filter(item => item);
  }

  /**
   * 获取同步状态
   * @returns {string} 同步状态
   */
  getSyncStatus() {
    return this.syncStatus;
  }

  /**
   * 获取待同步项数量
   * @returns {number} 待同步项数量
   */
  getPendingCount() {
    return this.syncQueue.filter(item => 
      item.status === SyncStatus.PENDING || 
      (item.status === SyncStatus.FAILED && item.retryCount < 3)
    ).length;
  }

  /**
   * 强制同步所有数据
   */
  forceSyncAll() {
    if (this.isOnline) {
      this.syncData();
    } else {
      wx.showToast({
        title: '网络离线，无法同步',
        icon: 'none'
      });
    }
  }

  /**
   * 清除所有本地数据
   * @warning 谨慎使用，会清除所有本地缓存的数据
   */
  clearAllData() {
    try {
      wx.clearStorageSync();
      this.syncQueue = [];
      this.syncStatus = SyncStatus.SYNCED;
      console.log('已清除所有本地数据');
      return true;
    } catch (e) {
      console.error('清除本地数据失败:', e);
      return false;
    }
  }
}

// 创建单例
const syncManager = new SyncManager();

// 导出数据类型枚举和单例
module.exports = {
  DataType,
  SyncStatus,
  default: syncManager
};

// 为了兼容直接解构引用
module.exports.syncManager = syncManager;
