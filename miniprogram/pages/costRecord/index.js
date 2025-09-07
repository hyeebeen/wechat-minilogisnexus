// pages/costRecord/index.js
const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')

Page(roleAuth.withAuth({
  mixins: [authMixin],
  data: {
    imageList: [],
    costType: '',
    costTypes: ['燃油费', '维修费', '保养费', '停车费', '过路费', '其他'],
    costAmount: '',
    description: '',
    vehicleId: '',
    selectedVehiclePlate: '',
    vehicleList: [],
    showVehicleSelect: false,
    showTypeSelect: false,
    currentDate: '',
    showSuccess: false
  },

  onLoad(options) {
    // 设置当前日期
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    this.setData({
      currentDate: `${year}-${month}-${day}`
    });
    
    // 获取车辆列表
    this.getVehicleList();
  },
  
  // 获取车辆列表
  getVehicleList() {
    // 模拟数据，实际项目中应该从API获取
    const vehicleList = [
      { id: 'vehicle001', plateNumber: '粤B12345', model: '比亚迪汉EV' },
      { id: 'vehicle002', plateNumber: '粤B54321', model: '特斯拉Model 3' },
      { id: 'vehicle003', plateNumber: '粤B67890', model: '小鹏P7' },
      { id: 'vehicle004', plateNumber: '粤B09876', model: '蔚来ES6' },
      { id: 'vehicle005', plateNumber: '粤B13579', model: '理想ONE' }
    ];
    
    this.setData({ vehicleList });
  },
  
  // 选择车辆
  onVehicleSelect(e) {
    const { id } = e.currentTarget.dataset;
    const selectedVehicle = this.data.vehicleList.find(function(v) {
      return v.id === id;
    });
    
    this.setData({
      vehicleId: id,
      selectedVehiclePlate: selectedVehicle ? selectedVehicle.plateNumber : '',
      showVehicleSelect: false
    });
  },
  
  // 打开车辆选择器
  openVehicleSelect() {
    this.setData({
      showVehicleSelect: true
    });
  },
  
  // 关闭车辆选择器
  closeVehicleSelect() {
    this.setData({
      showVehicleSelect: false
    });
  },
  
  // 选择成本类型
  onTypeSelect(e) {
    const { value } = e.detail;
    
    this.setData({
      costType: this.data.costTypes[value],
      showTypeSelect: false
    });
  },
  
  // 打开类型选择器
  openTypeSelect() {
    this.setData({
      showTypeSelect: true
    });
  },
  
  // 关闭类型选择器
  closeTypeSelect() {
    this.setData({
      showTypeSelect: false
    });
  },
  
  // 拍照或从相册选择
  chooseImage() {
    const that = this;
    wx.chooseMedia({
      count: 9,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      camera: 'back',
      success: function(res) {
        const tempFiles = res.tempFiles;
        const imageList = that.data.imageList.concat(tempFiles.map(function(file) {
          return file.tempFilePath;
        }));
        
        that.setData({
          imageList: imageList.slice(0, 9) // 最多9张图片
        });
        
        // 如果是拍照，尝试识别图片内容
        if (res.sourceType.includes('camera')) {
          that.recognizeImage(tempFiles[0].tempFilePath);
        }
      }
    });
  },
  
  // 识别图片内容（模拟）
  recognizeImage(imagePath) {
    // 实际项目中应该调用OCR API进行识别
    // 这里仅做模拟
    const that = this;
    wx.showLoading({
      title: '正在识别...',
    });
    
    setTimeout(function() {
      wx.hideLoading();
      
      // 模拟识别结果
      const mockResult = {
        type: '燃油费',
        amount: '358.50',
        date: that.data.currentDate
      };
      
      that.setData({
        costType: mockResult.type,
        costAmount: mockResult.amount
      });
      
      wx.showToast({
        title: '识别成功',
        icon: 'success'
      });
    }, 1500);
  },
  
  // 预览图片
  previewImage(e) {
    const { index } = e.currentTarget.dataset;
    const { imageList } = this.data;
    
    wx.previewImage({
      current: imageList[index],
      urls: imageList
    });
  },
  
  // 删除图片
  deleteImage(e) {
    const { index } = e.currentTarget.dataset;
    const { imageList } = this.data;
    
    imageList.splice(index, 1);
    this.setData({ imageList });
  },
  
  // 输入金额
  onAmountInput(e) {
    this.setData({
      costAmount: e.detail.value
    });
  },
  
  // 输入描述
  onDescriptionInput(e) {
    this.setData({
      description: e.detail.value
    });
  },
  
  // 提交表单
  submitForm() {
    const { vehicleId, costType, costAmount, description, imageList, currentDate } = this.data;
    
    // 表单验证
    if (!vehicleId) {
      wx.showToast({
        title: '请选择车辆',
        icon: 'none'
      });
      return;
    }
    
    if (!costType) {
      wx.showToast({
        title: '请选择成本类型',
        icon: 'none'
      });
      return;
    }
    
    if (!costAmount) {
      wx.showToast({
        title: '请输入金额',
        icon: 'none'
      });
      return;
    }
    
    if (imageList.length === 0) {
      wx.showToast({
        title: '请至少上传一张图片',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '正在提交...',
    });
    
    const that = this;
    // 模拟上传过程
    setTimeout(function() {
      wx.hideLoading();
      
      // 显示成功提示
      that.setData({
        showSuccess: true
      });
      
      // 3秒后返回上一页
      setTimeout(function() {
        wx.navigateBack();
      }, 3000);
    }, 1500);
  },
  
  // 返回上一页
  goBack() {
    wx.navigateBack();
  }
}));
