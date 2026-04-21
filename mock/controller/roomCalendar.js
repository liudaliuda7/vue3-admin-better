const { mock } = require('mockjs')

const roomTypes = [
  { id: 1, name: '大床房', totalCount: 15, basePrice: 388 },
  { id: 2, name: '双床房', totalCount: 12, basePrice: 428 },
  { id: 3, name: '家庭套房', totalCount: 8, basePrice: 688 },
  { id: 4, name: '豪华套房', totalCount: 3, basePrice: 1288 },
  { id: 5, name: '主题房', totalCount: 6, basePrice: 888 },
]

const generateRoomStatusData = (startDate, days = 30) => {
  const result = []
  const today = new Date()

  for (let i = 0; i < days; i++) {
    const currentDate = new Date(startDate)
    currentDate.setDate(startDate.getDate() + i)
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`

    const dayData = {
      date: dateStr,
      weekDay: ['日', '一', '二', '三', '四', '五', '六'][currentDate.getDay()],
      isToday: dateStr === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
      roomTypes: [],
    }

    roomTypes.forEach(rt => {
      const bookedCount = Math.floor(Math.random() * (rt.totalCount * 0.8))
      const maintenanceCount = Math.random() > 0.9 ? Math.floor(Math.random() * 2) : 0
      const availableCount = rt.totalCount - bookedCount - maintenanceCount

      let status = 'available'
      if (availableCount <= 0) {
        status = 'booked'
      } else if (availableCount < rt.totalCount * 0.3) {
        status = 'tight'
      }

      const isWeekend = [0, 6].includes(currentDate.getDay())
      const priceMultiplier = isWeekend ? 1.2 : 1
      const currentPrice = Math.floor(rt.basePrice * priceMultiplier)

      dayData.roomTypes.push({
        roomTypeId: rt.id,
        roomTypeName: rt.name,
        totalCount: rt.totalCount,
        availableCount: Math.max(0, availableCount),
        bookedCount,
        maintenanceCount,
        basePrice: rt.basePrice,
        currentPrice,
        status,
        isWeekend,
      })
    })

    result.push(dayData)
  }

  return result
}

const roomCalendarData = {}

module.exports = [
  {
    url: '/roomCalendar/list',
    type: 'post',
    response(config) {
      const {
        year = new Date().getFullYear(),
        month = new Date().getMonth() + 1,
      } = config.body || {}

      const startDate = new Date(year, month - 1, 1)
      const daysInMonth = new Date(year, month, 0).getDate()

      const calendarData = generateRoomStatusData(startDate, daysInMonth)

      const cacheKey = `${year}-${month}`
      roomCalendarData[cacheKey] = calendarData

      return {
        code: 200,
        msg: 'success',
        data: {
          year,
          month,
          daysInMonth,
          roomTypes: roomTypes.map(rt => ({
            id: rt.id,
            name: rt.name,
            totalCount: rt.totalCount,
            basePrice: rt.basePrice,
          })),
          calendarData,
        },
      }
    },
  },
  {
    url: '/roomCalendar/dayDetail',
    type: 'post',
    response(config) {
      const { date } = config.body || {}

      if (!date) {
        return {
          code: 400,
          msg: '请传入日期',
          data: null,
        }
      }

      const [year, month] = date.split('-')
      const cacheKey = `${year}-${parseInt(month)}`

      let dayData = null
      if (roomCalendarData[cacheKey]) {
        dayData = roomCalendarData[cacheKey].find(d => d.date === date)
      }

      if (!dayData) {
        const targetDate = new Date(date)
        const generatedData = generateRoomStatusData(targetDate, 1)
        dayData = generatedData[0]
      }

      const roomDetails = dayData.roomTypes.map(rt => {
        const rooms = []
        for (let i = 1; i <= rt.totalCount; i++) {
          const roomNumber = `${['1', '2', '3', '4', '5'][rt.roomTypeId - 1]}${String(i).padStart(2, '0')}`
          let status = 'available'

          if (i <= rt.bookedCount) {
            status = 'booked'
          } else if (i > rt.totalCount - rt.maintenanceCount) {
            status = 'maintenance'
          }

          rooms.push({
            roomNumber,
            status,
            price: rt.currentPrice,
          })
        }
        return {
          ...rt,
          rooms,
        }
      })

      return {
        code: 200,
        msg: 'success',
        data: {
          date: dayData.date,
          weekDay: dayData.weekDay,
          isToday: dayData.isToday,
          isWeekend: dayData.roomTypes[0]?.isWeekend,
          roomDetails,
        },
      }
    },
  },
  {
    url: '/roomCalendar/statistics',
    type: 'post',
    response() {
      const today = new Date()
      const calendarData = generateRoomStatusData(today, 1)
      const todayData = calendarData[0]

      let totalAvailable = 0
      let totalBooked = 0
      let totalMaintenance = 0

      todayData.roomTypes.forEach(rt => {
        totalAvailable += rt.availableCount
        totalBooked += rt.bookedCount
        totalMaintenance += rt.maintenanceCount
      })

      const totalRooms = totalAvailable + totalBooked + totalMaintenance
      const occupancyRate = totalRooms > 0 ? ((totalBooked / totalRooms) * 100).toFixed(1) : 0

      return {
        code: 200,
        msg: 'success',
        data: {
          date: todayData.date,
          totalRooms,
          totalAvailable,
          totalBooked,
          totalMaintenance,
          occupancyRate: `${occupancyRate}%`,
        },
      }
    },
  },
  {
    url: '/roomCalendar/statusList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: [
          { value: 'available', label: '可订', color: '#67c23a' },
          { value: 'tight', label: '紧张', color: '#e6a23c' },
          { value: 'booked', label: '已订', color: '#f56c6c' },
          { value: 'maintenance', label: '维修', color: '#909399' },
        ],
      }
    },
  },
]
