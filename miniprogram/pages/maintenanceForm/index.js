// pages/maintenanceForm/index.js
const syncHelper = require('../../utils/syncHelper');
const syncManagerModule = require('../../utils/syncManager');
const { DataType } = syncManagerModule;

Page({
  data: {
    formData: {
      vehicleId: '',
      plateNumber: '',
      date: '',
      type: '',
      description: '',
      cost: '',
      garage: ''
    },
    vehicleOptions: [],
    typeOptions: [
      { label: '常规保养', value: '常规保养' },
      { label: '电池维护', value: '电池维护' },
      { label: '电机维修', value: '电机维修' },
      { label: '事故维修', value: '事故维修' },
      { label: '其他', value: '其他' }
    ],
    rules: {
      plateNumber: [{ required: true, message: '请选择车辆' }],
      date: [{ required: true, message: '请选择维修日期' }],
      type: [{ required: true, message: '请选择维修类型' }],
      cost: [{ required: true, message: '请输入维修费用' }]
    },
    syncStatus: {
      isOnline: true,
      pendingCount: 0,
      showSyncIcon: false
    }
  },

  onLoad() {
    this.loadVehicles();
    
    // 设置默认日期为今天
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    
    this.setData({
      'formData.date': `${year}-${month}-${day}`
    });
  },

  // 加载车辆列表
  loadVehicles() {
    // 模拟数据，实际项目中应该从API获取
    const vehicles = [
      { id: 'vehicle001', plateNumber: '粤B12345', model: '比亚迪汉EV' },
      { id: 'vehicle002', plateNumber: '粤B54321', model: '特斯拉Model 3' },
      { id: 'vehicle003', plateNumber: '粤B67890', model: '小鹏P7' },
      { id: 'vehicle004', plateNumber: '粤B09876', model: '蔚来ES6' },
      { id: 'vehicle005', plateNumber: '粤B13579', model: '理想ONE' }
    ];
    
    const vehicleOptions = vehicles.map(vehicle => ({
      label: `${vehicle.plateNumber} (${vehicle.model})`,
      value: vehicle.id
    }));
    
    this.setData({ vehicleOptions });
  },

  // 车辆选择变化
  onVehicleChange(e) {
    const vehicleId = e.detail.value;
    const selectedVehicle = this.data.vehicleOptions.find(v => v.value === vehicleId);
    
    if (selectedVehicle) {
      const plateNumber = selectedVehicle.label.split(' ')[0];
      
      this.setData({
        'formData.vehicleId': vehicleId,
        'formData.plateNumber': plateNumber
      });
    }
  },

  // 日期选择变化
  onDateChange(e) {
    this.setData({
      'formData.date': e.detail.value
    });
  },

  // 维修类型选择变化
  onTypeChange(e) {
    this.setData({
      'formData.type': e.detail.value
    });
  },

  // 描述输入变化
  onDescriptionInput(e) {
    this.setData({
      'formData.description': e.detail.value
    });
  },

  // 费用输入变化
  onCostInput(e) {
    this.setData({
      'formData.cost': e.detail.value
    });
  },

  // 维修厂输入变化
  onGarageInput(e) {
    this.setData({
      'formData.garage': e.detail.value
    });
  },

  // 提交表单
  submitForm() {
    const { formData, rules } = this.data;
    
    // 简单验证
    let isValid = true;
    let errorMessage = '';
    
    for (const key in rules) {
      const rule = rules[key][0];
      if (rule.required && !formData[key]) {
        isValid = false;
        errorMessage = rule.message;
        break;
      }
    }
    
    if (!isValid) {
      wx.showToast({
        title: errorMessage,
        icon: 'none'
      });
      return;
    }
    
    // 生成唯一ID
    const id = `maintenance_${Date.now()}`;
    
    // 构建完整的维修记录数据
    const maintenanceRecord = {
      id,
      vehicleId: formData.vehicleId,
      plateNumber: formData.plateNumber,
      date: formData.date,
      type: formData.type,
      description: formData.description || '',
      cost: parseFloat(formData.cost) || 0,
      garage: formData.garage || '',
      createTime: Date.now()
    };
    
    wx.showLoading({
      title: '提交中...'
    });
    
    // 保存到本地并添加到同步队列
    const success = this.saveDataToLocal('add', id, maintenanceRecord);
    
    if (success) {
      wx.hideLoading();
      
      wx.showToast({
        title: '提交成功',
        icon: 'success',
        duration: 2000
      });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 2000);
    } else {
      wx.hideLoading();
      
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      });
    }
  },

  // 取消
  cancel() {
    wx.navigateBack();
  },
  
  // 保存数据到本地
  saveDataToLocal(action, id, data) {
    const syncManager = syncManagerModule.default || syncManagerModule.syncManager;
    return syncManager.saveData(DataType.MAINTENANCE, action, id, data);
  },
  
  // 更新同步状态
  _updateSyncStatus() {
    const syncManager = syncManagerModule.default || syncManagerModule.syncManager;
    const pendingCount = syncManager.getPendingCount();
    
    this.setData({
      syncStatus: {
        isOnline: syncManager.isOnline(),
        pendingCount,
        showSyncIcon: pendingCount > 0
      }
    });
  }
});