// utils/batchAuthIntegration.js - 批量权限集成工具
// 此文件用于记录需要集成权限验证的页面列表和状态

/**
 * 需要集成权限验证的司机功能页面列表
 */
const DRIVER_PAGES_TO_INTEGRATE = [
  // 已完成集成的页面
  {
    path: 'miniprogram/pages/vehicle/index.js',
    status: 'completed',
    description: '车辆管理页面'
  },
  {
    path: 'miniprogram/pages/orderCenter/index.js',
    status: 'completed',
    description: '订单中心页面'
  },
  {
    path: 'miniprogram/pages/costManagement/index.js',
    status: 'completed',
    description: '成本管理页面'
  },
  
  // 待集成的页面
  {
    path: 'miniprogram/pages/costRecord/index.js',
    status: 'pending',
    description: '成本记录页面'
  },
  {
    path: 'miniprogram/pages/expenseForm/index.js',
    status: 'pending',
    description: '费用表单页面'
  },
  {
    path: 'miniprogram/pages/expenseApproval/index.js',
    status: 'pending',
    description: '费用审批页面'
  },
  {
    path: 'miniprogram/pages/maintenanceForm/index.js',
    status: 'pending',
    description: '维修申报页面'
  },
  {
    path: 'miniprogram/pages/vehicleHistory/index.js',
    status: 'pending',
    description: '车辆历史页面'
  },
  {
    path: 'miniprogram/pages/driverDetail/index.js',
    status: 'pending',
    description: '司机详情页面'
  },
  {
    path: 'miniprogram/pages/dataSync/index.js',
    status: 'pending',
    description: '数据同步页面'
  },
  {
    path: 'miniprogram/pages/syncTest/index.js',
    status: 'pending',
    description: '同步测试页面'
  },
  {
    path: 'miniprogram/pages/deviceManagement/index.js',
    status: 'pending',
    description: '设备管理页面'
  },
  {
    path: 'miniprogram/pages/devicePurchase/index.js',
    status: 'pending',
    description: '设备采购页面'
  },
  {
    path: 'miniprogram/pages/etcService/index.js',
    status: 'pending',
    description: 'ETC服务页面'
  },
  {
    path: 'miniprogram/pages/chargingStation/index.js',
    status: 'pending',
    description: '充电站页面'
  },
  {
    path: 'miniprogram/pages/gasStation/index.js',
    status: 'pending',
    description: '加油站页面'
  }
]

/**
 * 权限集成模板
 */
const AUTH_INTEGRATION_TEMPLATE = {
  imports: `const roleAuth = require('../../utils/roleAuth')
const authMixin = require('../../mixins/authMixin')`,
  
  pageWrapper: {
    start: 'Page(roleAuth.withAuth({',
    mixins: '  mixins: [authMixin],',
    end: '}));'
  }
}

/**
 * 获取待集成的页面列表
 */
function getPendingPages() {
  return DRIVER_PAGES_TO_INTEGRATE.filter(page => page.status === 'pending')
}

/**
 * 获取已完成的页面列表
 */
function getCompletedPages() {
  return DRIVER_PAGES_TO_INTEGRATE.filter(page => page.status === 'completed')
}

/**
 * 更新页面状态
 */
function updatePageStatus(path, status) {
  const page = DRIVER_PAGES_TO_INTEGRATE.find(p => p.path === path)
  if (page) {
    page.status = status
    page.updatedAt = new Date().toISOString()
  }
}

/**
 * 生成集成报告
 */
function generateIntegrationReport() {
  const total = DRIVER_PAGES_TO_INTEGRATE.length
  const completed = getCompletedPages().length
  const pending = getPendingPages().length
  
  return {
    total,
    completed,
    pending,
    progress: ((completed / total) * 100).toFixed(1) + '%',
    completedPages: getCompletedPages(),
    pendingPages: getPendingPages()
  }
}

module.exports = {
  DRIVER_PAGES_TO_INTEGRATE,
  AUTH_INTEGRATION_TEMPLATE,
  getPendingPages,
  getCompletedPages,
  updatePageStatus,
  generateIntegrationReport
}