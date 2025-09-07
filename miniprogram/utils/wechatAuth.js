// 微信授权登录工具

const { authAPI } = require('./api');

// 微信登录主函数
function wechatLogin() {
  return new Promise((resolve, reject) => {
    // 检查登录状态
    wx.checkSession({
      success: () => {
        // session_key 未过期，可以直接使用缓存的用户信息
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo && userInfo.token) {
          resolve(userInfo);
          return;
        }
        // 没有缓存信息，需要重新登录
        performWechatLogin().then(resolve).catch(reject);
      },
      fail: () => {
        // session_key 已过期，需要重新登录
        performWechatLogin().then(resolve).catch(reject);
      }
    });
  });
}

// 执行微信登录流程
function performWechatLogin() {
  return new Promise((resolve, reject) => {
    // 第一步：获取微信登录code
    wx.login({
      success: (loginRes) => {
        if (!loginRes.code) {
          reject(new Error('获取微信登录code失败'));
          return;
        }

        // 第二步：获取用户信息
        getUserProfile(loginRes.code).then(resolve).catch(reject);
      },
      fail: (error) => {
        console.error('微信登录失败', error);
        reject(new Error('微信登录失败'));
      }
    });
  });
}

// 获取用户信息
function getUserProfile(code) {
  return new Promise((resolve, reject) => {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (profileRes) => {
        // 构造用户信息对象
        const userInfo = {
          nickName: profileRes.userInfo.nickName,
          avatarUrl: profileRes.userInfo.avatarUrl,
          gender: profileRes.userInfo.gender,
          country: profileRes.userInfo.country,
          province: profileRes.userInfo.province,
          city: profileRes.userInfo.city,
          language: profileRes.userInfo.language
        };

        // 第三步：发送到后端验证
        sendToBackend(code, userInfo).then(resolve).catch(reject);
      },
      fail: (error) => {
        console.error('获取用户信息失败', error);
        
        // 如果用户拒绝授权，尝试使用静默登录
        if (error.errMsg && error.errMsg.includes('deny')) {
          // 用户拒绝授权，使用基础信息登录
          sendToBackend(code, {}).then(resolve).catch(reject);
        } else {
          reject(new Error('获取用户信息失败'));
        }
      }
    });
  });
}

// 发送到后端验证
function sendToBackend(code, userInfo) {
  return new Promise((resolve, reject) => {
    wx.showLoading({ title: '登录中...' });

    authAPI.wechatLogin(code, userInfo).then((apiRes) => {
      wx.hideLoading();
      
      // 保存登录信息
      wx.setStorageSync('token', apiRes.data.token);
      wx.setStorageSync('userInfo', apiRes.data.userInfo);
      
      resolve(apiRes.data.userInfo);
    }).catch((error) => {
      wx.hideLoading();
      console.error('后端登录验证失败', error);
      reject(new Error('登录验证失败'));
    });
  });
}

// 检查微信授权状态
function checkWechatAuthScope() {
  return new Promise((resolve) => {
    wx.getSetting({
      success: (res) => {
        const hasUserInfo = res.authSetting['scope.userInfo'];
        resolve({
          hasUserInfo: hasUserInfo === true,
          needAuth: hasUserInfo === false
        });
      },
      fail: () => {
        resolve({
          hasUserInfo: false,
          needAuth: true
        });
      }
    });
  });
}

// 引导用户授权
function guideUserAuth() {
  return new Promise((resolve, reject) => {
    wx.showModal({
      title: '授权提示',
      content: '为了更好地为您提供服务，需要获取您的基本信息',
      confirmText: '去授权',
      cancelText: '暂不授权',
      success: (res) => {
        if (res.confirm) {
          // 用户同意，打开设置页面
          wx.openSetting({
            success: (settingRes) => {
              if (settingRes.authSetting['scope.userInfo']) {
                resolve(true);
              } else {
                reject(new Error('用户未授权'));
              }
            },
            fail: () => {
              reject(new Error('打开设置页面失败'));
            }
          });
        } else {
          reject(new Error('用户拒绝授权'));
        }
      }
    });
  });
}

// 微信登录按钮点击处理
function handleWechatLoginButton() {
  return new Promise((resolve, reject) => {
    // 先检查授权状态
    checkWechatAuthScope().then((authStatus) => {
      if (authStatus.needAuth) {
        // 需要引导用户授权
        guideUserAuth().then(() => {
          // 授权成功后执行登录
          wechatLogin().then(resolve).catch(reject);
        }).catch(reject);
      } else {
        // 直接执行登录
        wechatLogin().then(resolve).catch(reject);
      }
    });
  });
}

// 获取微信运动步数（可选功能）
function getWechatRunData() {
  return new Promise((resolve, reject) => {
    wx.getWeRunData({
      success: (res) => {
        resolve(res.encryptedData);
      },
      fail: (error) => {
        console.log('获取微信运动数据失败', error);
        reject(error);
      }
    });
  });
}

// 微信支付（可选功能）
function wechatPay(paymentData) {
  return new Promise((resolve, reject) => {
    wx.requestPayment({
      timeStamp: paymentData.timeStamp,
      nonceStr: paymentData.nonceStr,
      package: paymentData.package,
      signType: paymentData.signType,
      paySign: paymentData.paySign,
      success: (res) => {
        resolve(res);
      },
      fail: (error) => {
        reject(error);
      }
    });
  });
}

// 分享到微信
function shareToWechat(shareData) {
  return new Promise((resolve, reject) => {
    wx.updateShareAppMessage({
      title: shareData.title,
      desc: shareData.desc,
      path: shareData.path,
      imageUrl: shareData.imageUrl,
      success: resolve,
      fail: reject
    });
  });
}

// 检查微信版本
function checkWechatVersion() {
  const systemInfo = wx.getSystemInfoSync();
  const wechatVersion = systemInfo.version;
  
  // 检查是否支持某些新特性
  const canIUse = {
    getUserProfile: wx.canIUse('getUserProfile'),
    getPrivacySetting: wx.canIUse('getPrivacySetting'),
    requirePrivacyAuthorize: wx.canIUse('requirePrivacyAuthorize')
  };
  
  return {
    version: wechatVersion,
    canIUse
  };
}

// 处理隐私协议（微信新规）
function handlePrivacyAgreement() {
  return new Promise((resolve, reject) => {
    if (wx.getPrivacySetting) {
      wx.getPrivacySetting({
        success: (res) => {
          if (res.needAuthorization) {
            // 需要用户同意隐私协议
            wx.requirePrivacyAuthorize({
              success: () => {
                resolve(true);
              },
              fail: () => {
                reject(new Error('用户拒绝隐私协议'));
              }
            });
          } else {
            resolve(true);
          }
        },
        fail: () => {
          // 不支持隐私设置，直接通过
          resolve(true);
        }
      });
    } else {
      // 旧版本微信，直接通过
      resolve(true);
    }
  });
}

module.exports = {
  wechatLogin,
  performWechatLogin,
  getUserProfile,
  sendToBackend,
  checkWechatAuthScope,
  guideUserAuth,
  handleWechatLoginButton,
  getWechatRunData,
  wechatPay,
  shareToWechat,
  checkWechatVersion,
  handlePrivacyAgreement
};