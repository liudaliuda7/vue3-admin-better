const { mock } = require('mockjs')

const paymentMethods = ['微信支付', '支付宝', '现金', '银行卡']
const roomTypes = ['大床房', '双床房', '家庭套房', '豪华套房', '主题房']
const refundReasons = ['客户取消预订', '换房退款', '提前退房', '其他原因']
const refundStatuses = ['待审核', '已同意', '已拒绝', '已退款']

const generateDailyReport = (date) => {
  const baseRevenue = 5000 + Math.random() * 5000
  const seasonMultiplier = Math.random() > 0.5 ? 1 + Math.random() * 0.5 : 1 - Math.random() * 0.2
  const totalRevenue = Math.floor(baseRevenue * seasonMultiplier)
  
  const paymentMethodStats = {
    微信支付: Math.floor(totalRevenue * 0.4),
    支付宝: Math.floor(totalRevenue * 0.3),
    现金: Math.floor(totalRevenue * 0.2),
    银行卡: Math.floor(totalRevenue * 0.1),
  }
  
  const roomTypeStats = roomTypes.map(name => ({
    roomType: name,
    rooms: Math.floor(2 + Math.random() * 5),
    nights: Math.floor(5 + Math.random() * 15),
    revenue: Math.floor(totalRevenue * (0.1 + Math.random() * 0.15)),
    avgPrice: Math.floor(300 + Math.random() * 300),
  }))
  
  return {
    id: mock('@increment'),
    date: date,
    totalRevenue: totalRevenue,
    totalOrders: Math.floor(10 + Math.random() * 20),
    totalNights: Math.floor(30 + Math.random() * 30),
    checkIns: Math.floor(8 + Math.random() * 15),
    checkOuts: Math.floor(8 + Math.random() * 15),
    status: Math.random() > 0.7 ? '已确认' : '待确认',
    confirmedBy: Math.random() > 0.7 ? '管理员' : null,
    confirmedTime: Math.random() > 0.7 ? mock('@datetime("yyyy-MM-dd HH:mm:ss")') : null,
    paymentMethodStats: paymentMethodStats,
    roomTypeStats: roomTypeStats,
    createTime: mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
  }
}

const generateDailyReportList = () => {
  const list = []
  const today = new Date()
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    list.push(generateDailyReport(dateStr))
  }
  
  return list
}

const generateRefundList = () => {
  const list = []
  
  for (let i = 0; i < 20; i++) {
    const status = refundStatuses[Math.floor(Math.random() * refundStatuses.length)]
    const refundAmount = Math.floor(200 + Math.random() * 1000)
    const originalAmount = Math.floor(refundAmount * (1 + Math.random() * 0.5))
    
    list.push({
      id: mock('@increment'),
      refundNo: `RF${new Date().getFullYear()}${String(Math.floor(Math.random() * 10000)).padStart(5, '0')}`,
      orderNo: `DD${new Date().getFullYear()}${String(Math.floor(Math.random() * 10000)).padStart(5, '0')}`,
      customerName: mock('@cname'),
      roomType: roomTypes[Math.floor(Math.random() * roomTypes.length)],
      roomNumber: `${Math.floor(1 + Math.random() * 10)}${String(Math.floor(1 + Math.random() * 20)).padStart(2, '0')}`,
      originalAmount: originalAmount,
      refundAmount: refundAmount,
      refundPercent: Math.floor((refundAmount / originalAmount) * 100),
      refundReason: refundReasons[Math.floor(Math.random() * refundReasons.length)],
      status: status,
      applyTime: mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
      auditTime: status !== '待审核' ? mock('@datetime("yyyy-MM-dd HH:mm:ss")') : null,
      auditBy: status !== '待审核' ? '管理员' : null,
      auditRemark: status !== '待审核' ? mock('@csentence(5, 15)') : null,
    })
  }
  
  return list
}

const generateRevenueStats = (type = 'month') => {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const weeks = ['第1周', '第2周', '第3周', '第4周']
  const days = []
  for (let i = 0; i < 30; i++) {
    days.push(`${i + 1}日`)
  }
  
  let labels
  if (type === 'month') {
    labels = months
  } else if (type === 'week') {
    labels = weeks
  } else {
    labels = days
  }
  
  return labels.map((label, index) => {
    const baseRevenue = 50000 + Math.random() * 50000
    const seasonMultiplier = [0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.5, 1.4, 1.3, 1.1, 0.9, 0.8][index % 12]
    
    return {
      period: label,
      revenue: Math.floor(baseRevenue * seasonMultiplier),
      orders: Math.floor(50 + Math.random() * 100),
      nights: Math.floor(100 + Math.random() * 200),
      avgPrice: Math.floor(350 + Math.random() * 200),
    }
  })
}

const generatePaymentMethodDistribution = () => {
  return paymentMethods.map(method => ({
    name: method,
    value: Math.floor(20000 + Math.random() * 30000),
    count: Math.floor(50 + Math.random() * 100),
    percent: Math.floor(15 + Math.random() * 20),
  }))
}

const dailyReportList = generateDailyReportList()
const refundList = generateRefundList()

module.exports = [
  {
    url: '/finance/dailyReportList',
    type: 'post',
    response(config) {
      const {
        pageNo = 1,
        pageSize = 10,
        startDate = '',
        endDate = '',
        status = '',
      } = config.body || {}

      let list = dailyReportList.filter(item => {
        let match = true
        if (startDate && item.date < startDate) match = false
        if (endDate && item.date > endDate) match = false
        if (status && item.status !== status) match = false
        return match
      })

      const start = (pageNo - 1) * pageSize
      const end = start + pageSize
      const pageList = list.slice(start, end)

      return {
        code: 200,
        msg: 'success',
        totalCount: list.length,
        data: pageList,
      }
    },
  },
  {
    url: '/finance/dailyReportDetail',
    type: 'post',
    response(config) {
      const { id, date } = config.body || {}
      let report = null
      
      if (id) {
        report = dailyReportList.find(item => item.id === id)
      } else if (date) {
        report = dailyReportList.find(item => item.date === date)
      }
      
      if (!report) {
        return {
          code: 404,
          msg: '日结报表不存在',
          data: null,
        }
      }

      return {
        code: 200,
        msg: 'success',
        data: report,
      }
    },
  },
  {
    url: '/finance/confirmDailyReport',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const index = dailyReportList.findIndex(item => item.id === id)
      
      if (index === -1) {
        return {
          code: 404,
          msg: '日结报表不存在',
        }
      }
      
      dailyReportList[index].status = '已确认'
      dailyReportList[index].confirmedBy = '管理员'
      dailyReportList[index].confirmedTime = mock('@datetime("yyyy-MM-dd HH:mm:ss")')

      return {
        code: 200,
        msg: '确认成功',
        data: dailyReportList[index],
      }
    },
  },
  {
    url: '/finance/refundList',
    type: 'post',
    response(config) {
      const {
        pageNo = 1,
        pageSize = 10,
        refundNo = '',
        orderNo = '',
        customerName = '',
        status = '',
      } = config.body || {}

      let list = refundList.filter(item => {
        let match = true
        if (refundNo && item.refundNo.indexOf(refundNo) < 0) match = false
        if (orderNo && item.orderNo.indexOf(orderNo) < 0) match = false
        if (customerName && item.customerName.indexOf(customerName) < 0) match = false
        if (status && item.status !== status) match = false
        return match
      })

      const start = (pageNo - 1) * pageSize
      const end = start + pageSize
      const pageList = list.slice(start, end)

      return {
               code: 200,
        msg: 'success',
        totalCount: list.length,
        data: pageList,
      }
    },
  },
  {
    url: '/finance/refundDetail',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const refund = refundList.find(item => item.id === id)
      
      if (!refund) {
        return {
          code: 404,
          msg: '退款记录不存在',
          data: null,
        }
      }

      return {
        code: 200,
        msg: 'success',
        data: refund,
      }
    },
  },
  {
    url: '/finance/auditRefund',
    type: 'post',
    response(config) {
      const { id, status, auditRemark } = config.body || {}
      const index = refundList.findIndex(item => item.id === id)
      
      if (index === -1) {
        return {
          code: 404,
          msg: '退款记录不存在',
        }
      }
      
      refundList[index].status = status
      refundList[index].auditTime = mock('@datetime("yyyy-MM-dd HH:mm:ss")')
      refundList[index].auditBy = '管理员'
      refundList[index].auditRemark = auditRemark

      return {
        code: 200,
        msg: '审核成功',
        data: refundList[index],
      }
    },
  },
  {
    url: '/finance/revenueStats',
    type: 'post',
    response(config) {
      const { type = 'month' } = config.body || {}

      return {
        code: 200,
        msg: 'success',
        data: {
          type: type,
          list: generateRevenueStats(type),
        },
      }
    },
  },
  {
    url: '/finance/paymentMethodDistribution',
    type: 'post',
    response(config) {
      const { startDate = '', endDate = '' } = config.body || {}

      return {
        code: 200,
        msg: 'success',
        data: generatePaymentMethodDistribution(),
      }
    },
  },
  {
    url: '/finance/financeOverview',
    type: 'post',
    response(config) {
      const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = config.body || {}
      
      const todayRevenue = Math.floor(5000 + Math.random() * 5000)
      const monthRevenue = Math.floor(todayRevenue * 30 * (0.8 + Math.random() * 0.4))
      const totalRevenue = Math.floor(monthRevenue * 12 * (0.8 + Math.random() * 0.4))
      
      return {
        code: 200,
        msg: 'success',
        data: {
          year: year,
          month: month,
          todayRevenue: todayRevenue,
          todayOrders: Math.floor(10 + Math.random() * 20),
          todayCheckIns: Math.floor(8 + Math.random() * 15),
          todayCheckOuts: Math.floor(8 + Math.random() * 15),
          monthRevenue: monthRevenue,
          monthOrders: Math.floor(300 + Math.random() * 300),
          totalRevenue: totalRevenue,
          totalOrders: Math.floor(3000 + Math.random() * 2000),
          totalRefunds: Math.floor(20000 + Math.random() * 30000),
          refundCount: Math.floor(20 + Math.random() * 30),
          pendingAuditCount: Math.floor(2 + Math.random() * 8),
        },
      }
    },
  },
  {
    url: '/finance/roomTypeRevenue',
    type: 'post',
    response(config) {
      const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = config.body || {}
      
      return {
        code: 200,
        msg: 'success',
        data: roomTypes.map((name, index) => ({
          roomType: name,
          rooms: [15, 12, 8, 3, 6][index],
          nights: Math.floor(200 + Math.random() * 300),
          revenue: Math.floor(80000 + Math.random() * 80000),
          avgPrice: [388, 428, 688, 1288, 888][index],
          occupancyRate: Math.floor(60 + Math.random() * 30),
        })),
      }
    },
  },
]
