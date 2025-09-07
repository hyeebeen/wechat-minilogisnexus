const superAdmin = require('../../utils/superAdmin')

Page({
  data: {
    role: '',
    roleInfo: {},
    authStep: 1, // 1: 填写资料, 2: 上传证件, 3: 等待审核
    formData: {},
    uploadedFiles: [],
    loading: false,
    roleConfigs: {
      shipper: {
        name: '货主',
        icon: 'shop',
        color: '#0052D9',
        fields: [
          { key: 'companyName', label: '公司名称', type: 'text', required: true },
          { key: 'contactPerson', label: '联系人', type: 'text', required: true },
          { key: 'businessLicense', label: '营业执照号', type: 'text', required: true },
          { key: 'address', label: '公司地址', type: 'text', required: true }
        ],
        documents: [
          { key: 'businessLicense', label: '营业执照', required: true },
          { key: 'taxCertificate', label: '税务登记证', required: false }
        ]
      },
      carrier: {
        name: '承运商',
        icon: 'vehicle',
        color: '#00A870',
        fields: [
          { key: 'companyName', label: '公司名称', type: 'text', required: true },
          { key: 'contactPerson', label: '联系人', type: 'text', required: true },
          { key: 'businessLicense', label: '营业执照号', type: 'text', required: true },
          { key: 'transportLicense', label: '道路运输许可证号', type: 'text', required: true }
        ],
        documents: [
          { key: 'businessLicense', label: '营业执照', required: true },
          { key: 'transportLicense', label: '道路运输许可证', required: true },
          { key: 'vehicleRegistration', label: '车辆行驶证', required: false }
        ]
      },
      driver: {
        name: '司机',
        icon: 'user-circle',
        color: '#ED7B2F',
        fields: [
          { key: 'realName', label: '真实姓名', type: 'text', required: true },
          { key: 'idCard', label: '身份证号', type: 'text', required: true },
          { key: 'driverLicense', label: '驾驶证号', type: 'text', required: true },
          { key: 'vehicleNumber', label: '车牌号', type: 'text', required: false }
        ],
        documents: [
          { key: 'idCard', label: '身份证', required: true },
          { key: 'driverLicense', label: '驾驶证', required: true },
          { key: 'vehicleRegistration', label: '行驶证', required: false }
        ]
      },
      admin: {
        name: '平台管理员',
        icon: 'setting',
        color: '#E34D59',
        fields: [
          { key: 'realName', label: '真实姓名', type: 'text', required: true },
          { key: 'employeeId', label: '员工编号', type: 'text', required: true },
          { key: 'department', label: '所属部门', type: 'text', required: true },
          { key: 'position', label: '职位', type: 'text', required: true }
        ],
        documents: [
          { key: 'workCard', label: '工作证', required: true },
          { key: 'authorization', label: '授权书', required: true }
        ]
      }
    }
  },

  onLoad(options) {
    // 检查超级管理员模式
    if (superAdmin.isSuperAdminMode()) {
      const currentRole = superAdmin.getCurrentTestRole()
      
      // 平台管理员直接跳过认证
      if (currentRole === 'admin') {
        wx.showToast({
          title: '管理员免认证',
          icon: 'success'
        })
        
        setTimeout(() => {
          wx.reLaunch({
            url: '/pages/admin/index'
          })
        }, 1500)
        return
      }
    }

    const role = options.role;
    if (!role || !this.data.roleConfigs[role]) {
      wx.showToast({
        title: '角色参数错误',
        icon: 'none'
      });
      wx.navigateBack();
      return;
    }

    // 初始化角色信息，为documents添加上传状态
    const roleInfo = { ...this.data.roleConfigs[role] };
    roleInfo.documents = roleInfo.documents.map(doc => ({
      ...doc,
      uploaded: false,
      uploadedUrl: ''
    }));

    this.setData({
      role,
      roleInfo
    });

    // 初始化表单数据
    const formData = {};
    this.data.roleConfigs[role].fields.forEach(field => {
      formData[field.key] = '';
    });
    this.setData({ formData });
  },

  // 表单输入处理
  onFormInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 验证表单
  validateForm() {
    const { formData, roleInfo } = this.data;
    
    for (let field of roleInfo.fields) {
      if (field.required && !formData[field.key]) {
        wx.showToast({
          title: `请填写${field.label}`,
          icon: 'none'
        });
        return false;
      }
    }
    return true;
  },

  // 下一步
  nextStep() {
    if (this.data.authStep === 1) {
      if (!this.validateForm()) return;
      this.setData({ authStep: 2 });
    } else if (this.data.authStep === 2) {
      this.submitAuth();
    }
  },

  // 上一步
  prevStep() {
    if (this.data.authStep > 1) {
      this.setData({ authStep: this.data.authStep - 1 });
    }
  },

  // 选择图片
  chooseImage(e) {
    const { docType } = e.currentTarget.dataset;
    
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        
        // 上传图片
        this.uploadImage(tempFilePath, docType);
      }
    });
  },

  // 上传图片
  uploadImage(filePath, docType) {
    wx.showLoading({ title: '上传中...' });
    
    // 模拟上传过程
    setTimeout(() => {
      wx.hideLoading();
      
      // 更新roleInfo.documents中对应项目的上传状态
      const roleInfo = { ...this.data.roleInfo };
      roleInfo.documents = roleInfo.documents.map(doc => {
        if (doc.key === docType) {
          return {
            ...doc,
            uploaded: true,
            uploadedUrl: filePath
          };
        }
        return doc;
      });
      
      this.setData({ roleInfo });
      
      wx.showToast({
        title: '上传成功',
        icon: 'success'
      });
    }, 1000);
  },

  // 预览图片
  previewImage(e) {
    const { url } = e.currentTarget.dataset;
    wx.previewImage({
      urls: [url],
      current: url
    });
  },

  // 删除图片
  deleteImage(e) {
    const { docType } = e.currentTarget.dataset;
    
    // 更新roleInfo.documents中对应项目的上传状态
    const roleInfo = { ...this.data.roleInfo };
    roleInfo.documents = roleInfo.documents.map(doc => {
      if (doc.key === docType) {
        return {
          ...doc,
          uploaded: false,
          uploadedUrl: ''
        };
      }
      return doc;
    });
    
    this.setData({ roleInfo });
  },

  // 提交认证
  submitAuth() {
    const { roleInfo } = this.data;
    
    // 检查必需文件是否已上传
    for (let doc of roleInfo.documents) {
      if (doc.required && !doc.uploaded) {
        wx.showToast({
          title: `请上传${doc.label}`,
          icon: 'none'
        });
        return;
      }
    }

    this.setData({ loading: true });
    wx.showLoading({ title: '提交中...' });

    // 模拟提交过程
    setTimeout(() => {
      wx.hideLoading();
      this.setData({ 
        loading: false,
        authStep: 3 
      });
      
      wx.showToast({
        title: '提交成功',
        icon: 'success'
      });
    }, 2000);
  },

  // 完成认证，跳转到主页
  completeAuth() {
    // 保存认证状态
    const userInfo = wx.getStorageSync('userInfo') || {};
    userInfo.authStatus = 'pending'; // pending, approved, rejected
    wx.setStorageSync('userInfo', userInfo);

    // 跳转到对应角色的主页
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});