const { mock } = require('mockjs')

const roomTypes = ['大床房', '双床房', '家庭套房', '豪华套房', '主题房']
const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']

const generateRevenueTrend = () => {
  const data = []
  const currentYear = new Date().getFullYear()
  
  for (let m = 0; m < 12; m++) {
    const month = months[m]
    const baseRevenue = 50000 + Math.random() * 50000
    const seasonMultiplier = [0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.5, 1.4, 1.3, 1.1, 0.9, 0.8][m]
    
    data.push({
      month: `${currentYear}-${month}`,
      monthName: `${m + 1}月`,
      revenue: Math.floor(baseRevenue * seasonMultiplier),
      orderCount: Math.floor(80 + Math.random() * 80),
    })
  }
  return data
}

const generateRoomTypeDistribution = () => {
  const data = []
  const baseValues = [35, 30, 15, 8, 12]
  
  roomTypes.forEach((name, index) => {
    data.push({
      name: name,
      value: baseValues[index] + Math.floor(Math.random() * 5),
      totalRooms: [15, 12, 8, 3, 6][index],
      basePrice: [388, 428, 688, 1288, 888][index],
    })
  })
  return data
}

const generateMonthlyStats = () => {
  const data = []
  const currentYear = new Date().getFullYear()
  
  for (let m = 0; m < 12; m++) {
    const month = months[m]
    const baseOccupancy = 60 + Math.random() * 30
    const seasonMultiplier = [0.7, 0.8, 0.9, 1.0, 1.2, 1.4, 1.5, 1.4, 1.3, 1.1, 0.9, 0.8][m]
    const occupancyRate = Math.min(95, Math.floor(baseOccupancy * seasonMultiplier))
    
    data.push({
      month: `${currentYear}-${month}`,
      monthName: `${m + 1}月`,
      occupancyRate: occupancyRate,
      avgPrice: Math.floor(400 + Math.random() * 200),
      totalNights: Math.floor(1000 + Math.random() * 500),
      revenue: Math.floor(80000 + Math.random() * 80000),
      newCustomers: Math.floor(50 + Math.random() * 50),
      repeatCustomers: Math.floor(30 + Math.random() * 40),
    })
  }
  return data
}

const generateOverview = (year, month) => {
  const totalRooms = 44
  const baseOccupancy = 65 + Math.random() * 25
  
  return {
    year: year,
    month: month,
    totalRooms: totalRooms,
    occupancyRate: Math.floor(baseOccupancy),
    avgDailyRate: Math.floor(450 + Math.random() * 150),
    revenuePerAvailableRoom: Math.floor(300 + Math.random() * 100),
    totalRevenue: Math.floor(120000 + Math.random() * 80000),
    totalOrders: Math.floor(150 + Math.random() * 100),
    totalNights: Math.floor(300 + Math.random() * 200),
    avgStayNights: (2 + Math.random() * 2).toFixed(1),
    newCustomers: Math.floor(80 + Math.random() * 60),
    repeatCustomers: Math.floor(50 + Math.random() * 50),
    vipCustomers: Math.floor(20 + Math.random() * 20),
  }
}

module.exports = [
  {
    url: '/statistics/overview',
    type: 'post',
    response(config) {
      const {
        year = new Date().getFullYear(),
        month = new Date().getMonth() + 1,
      } = config.body || {}

      return {
        code: 200,
        msg: 'success',
        data: generateOverview(year, month),
      }
    },
  },
  {
    url: '/statistics/revenueTrend',
    type: 'post',
    response(config) {
      const {
        year = new Date().getFullYear(),
        roomTypeId = '',
      } = config.body || {}

      let data = generateRevenueTrend()
      
      return {
        code: 200,
        msg: 'success',
        data: {
          year: year,
          roomTypeId: roomTypeId,
          list: data,
        },
      }
    },
  },
  {
    url: '/statistics/roomTypeDistribution',
    type: 'post',
    response(config) {
      const {
        year = new Date().getFullYear(),
        month = new Date().getMonth() + 1,
      } = config.body || {}

      return {
        code: 200,
        msg: 'success',
        data: {
          year: year,
          month: month,
          list: generateRoomTypeDistribution(),
        },
      }
    },
  },
  {
    url: '/statistics/monthlyStats',
    type: 'post',
    response(config) {
      const {
        year = new Date().getFullYear(),
        roomTypeId = '',
      } = config.body || {}

      let data = generateMonthlyStats()
      
      return {
        code: 200,
        msg: 'success',
        data: {
          year: year,
          roomTypeId: roomTypeId,
          list: data,
        },
      }
    },
  },
  {
    url: '/statistics/roomTypeList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: [
          { value: '', label: '全部房型' },
          { value: 1, label: '大床房' },
          { value: 2, label: '双床房' },
          { value: 3, label: '家庭套房' },
          { value: 4, label: '豪华套房' },
          { value: 5, label: '主题房' },
        ],
      }
    },
  },
  {
    url: '/statistics/comparePeriod',
    type: 'post',
    response(config) {
      const {
        startDate = '',
        endDate = '',
        compareStartDate = '',
        compareEndDate = '',
      } = config.body || {}

      const currentData = {
        revenue: Math.floor(150000 + Math.random() * 100000),
        occupancyRate: Math.floor(60 + Math.random() * 30),
        orderCount: Math.floor(200 + Math.random() * 150),
        avgPrice: Math.floor(400 + Math.random() * 200),
        newCustomers: Math.floor(100 + Math.random() * 80),
      }

      const compareData = {
        revenue: Math.floor(120000 + Math.random() * 80000),
        occupancyRate: Math.floor(55 + Math.random() * 25),
        orderCount: Math.floor(180 + Math.random() * 120),
        avgPrice: Math.floor(380 + Math.random() * 150),
        newCustomers: Math.floor(90 + Math.random() * 60),
      }

      return {
        code: 200,
        msg: 'success',
        data: {
          currentPeriod: {
            startDate: startDate,
            endDate: endDate,
            ...currentData,
          },
          comparePeriod: {
            startDate: compareStartDate,
            endDate: compareEndDate,
            ...compareData,
          },
          comparison: {
            revenueChange: ((currentData.revenue - compareData.revenue) / compareData.revenue * 100).toFixed(1),
            occupancyChange: (currentData.occupancyRate - compareData.occupancyRate).toFixed(1),
            orderChange: (((currentData.orderCount - compareData.orderCount) / compareData.orderCount) * 100).toFixed(1),
            priceChange: (((currentData.avgPrice - compareData.avgPrice) / compareData.avgPrice) * 100).toFixed(1),
          },
        },
      }
    },
  },
]
