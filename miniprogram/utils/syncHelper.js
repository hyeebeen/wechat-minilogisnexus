/**
 * 数据同步辅助工具
 * 用于在页面组件中集成数据同步功能
 */

const syncManagerModule = require('./syncManager');
const syncManager = syncManagerModule.default || syncManagerModule.syncManager;
const DataType = syncManagerModule.DataType;

/**
 * 为页面添加数据同步功能
 * @param {Object} pageObj - 页面对象
 * @param {string} dataType - 数据类型
 * @param {Function} loadDataFn - 加载数据的函数
 * @param {Function} saveDataFn - 保存数据的函数
 * @returns {Object} 增强后的页面对象
 */
function withSync(pageObj, dataType, loadDataFn, saveDataFn) {
  // 如果第一个参数是页面对象，而不是数据类型，则认为是直接包装页面对象
  if (typeof dataType === 'undefined' && typeof loadDataFn === 'undefined' && typeof saveDataFn === 'undefined') {
    return pageObj;
  }
  // 保存原始的onLoad方法
  const originalOnLoad = pageObj.onLoad;
  const originalOnShow = pageObj.onShow;
  const originalOnUnload = pageObj.onUnload;
  
  // 增强onLoad方法
  pageObj.onLoad = function(options) {
    // 初始化同步状态
    this.setData({
      syncStatus: {
        isOnline: true,
        pendingCount: 0,
        showSyncIcon: false
      }
    });
    
    // 检查网络状态
    this._checkNetworkStatus();
    
    // 设置网络状态监听
    this._setupNetworkListener();
    
    // 调用原始onLoad
    if (originalOnLoad) {
      originalOnLoad.call(this, options);
    }
    
    // 尝试从本地存储加载数据
    this._loadLocalData();
  };
  
  // 增强onShow方法
  pageObj.onShow = function() {
    // 更新同步状态
    this._updateSyncStatus();
    
    // 调用原始onShow
    if (originalOnShow) {
      originalOnShow.call(this);
    }
  };
  
  // 增强onUnload方法
  pageObj.onUnload = function() {
    // 清除网络状态监听
    if (this._networkStatusChangeCallback) {
      wx.offNetworkStatusChange(this._networkStatusChangeCallback);
    }
    
    // 调用原始onUnload
    if (originalOnUnload) {
      originalOnUnload.call(this);
    }
  };
  
  // 添加检查网络状态方法
  pageObj._checkNetworkStatus = function() {
    wx.getNetworkType({
      success: (res) => {
        const isOnline = res.networkType !== 'none';
        this.setData({
          'syncStatus.isOnline': isOnline
        });
      }
    });
  };
  
  // 添加设置网络状态监听方法
  pageObj._setupNetworkListener = function() {
    this._networkStatusChangeCallback = (res) => {
      this.setData({
        'syncStatus.isOnline': res.isConnected
      });
      
      // 如果网络恢复连接，尝试同步数据
      if (res.isConnected) {
        syncManager.syncData();
        this._updateSyncStatus();
      }
    };
    
    wx.onNetworkStatusChange(this._networkStatusChangeCallback);
  };
  
  // 添加更新同步状态方法
  pageObj._updateSyncStatus = function() {
    const pendingCount = syncManager.getPendingCount();
    
    this.setData({
      'syncStatus.pendingCount': pendingCount,
      'syncStatus.showSyncIcon': pendingCount > 0
    });
  };
  
  // 添加从本地存储加载数据方法
  pageObj._loadLocalData = function() {
    const localData = syncManager.getAllData(dataType);
    
    if (localData && localData.length > 0 && loadDataFn) {
      loadDataFn.call(this, localData);
    }
  };
  
  // 添加保存数据到本地方法
  pageObj.saveDataToLocal = function(action, id, data, type) {
    // 使用传入的数据类型或默认数据类型
    const actualType = type || dataType;
    
    if (saveDataFn) {
      const processedData = saveDataFn.call(this, data);
      return syncManager.saveData(actualType, action, id, processedData || data);
    }
    
    return syncManager.saveData(actualType, action, id, data);
  };
  
  // 添加获取数据方法
  pageObj.getDataFromLocal = function(id) {
    return syncManager.getData(dataType, id);
  };
  
  // 添加获取所有数据方法
  pageObj.getAllDataFromLocal = function() {
    return syncManager.getAllData(dataType);
  };
  
  // 添加显示同步状态方法
  pageObj.showSyncStatus = function() {
    wx.navigateTo({
      url: '/pages/dataSync/index'
    });
  };
  
  return pageObj;
}

/**
 * 创建同步状态组件
 * 用于在页面中显示同步状态图标
 */
function createSyncStatusComponent() {
  return {
    properties: {
      status: {
        type: Object,
        value: {
          isOnline: true,
          pendingCount: 0,
          showSyncIcon: false
        }
      }
    },
    
    data: {
      animationData: null
    },
    
    lifetimes: {
      attached() {
        if (this.properties.status.showSyncIcon) {
          this._startAnimation();
        }
      },
      
      detached() {
        if (this.animation) {
          this.animation.cancel();
        }
      }
    },
    
    observers: {
      'status.showSyncIcon': function(showSyncIcon) {
        if (showSyncIcon) {
          this._startAnimation();
        } else {
          if (this.animation) {
            this.animation.cancel();
          }
        }
      }
    },
    
    methods: {
      _startAnimation() {
        const animation = wx.createAnimation({
          duration: 1000,
          timingFunction: 'linear',
          delay: 0
        });
        
        const rotate = () => {
          animation.rotate(360).step();
          this.setData({
            animationData: animation.export()
          });
          
          setTimeout(() => {
            animation.rotate(0).step({ duration: 0 });
            this.setData({
              animationData: animation.export()
            });
            
            if (this.properties.status.showSyncIcon) {
              rotate();
            }
          }, 1000);
        };
        
        rotate();
        this.animation = { cancel: () => this.animation = null };
      },
      
      handleTap() {
        const myEventDetail = {};
        const myEventOption = {};
        this.triggerEvent('tap', myEventDetail, myEventOption);
      }
    }
  };
}

module.exports = {
  withSync,
  createSyncStatusComponent
};
