const { mock } = require('mockjs')

const roomTypes = [
  { id: 1, name: '大床房', totalCount: 15, basePrice: 388 },
  { id: 2, name: '双床房', totalCount: 12, basePrice: 428 },
  { id: 3, name: '家庭套房', totalCount: 8, basePrice: 688 },
  { id: 4, name: '豪华套房', totalCount: 3, basePrice: 1288 },
  { id: 5, name: '主题房', totalCount: 6, basePrice: 888 },
]

const priceStrategies = [
  {
    id: 1,
    roomTypeId: 1,
    roomTypeName: '大床房',
    basePrice: 388,
    weekendAdd: 50,
    holidayAdd: 100,
    specialDates: [
      { date: '2026-05-01', price: 488, remark: '五一假期' },
      { date: '2026-10-01', price: 528, remark: '国庆假期' },
    ],
    seasonalAdjustments: [
      { season: '旺季', startDate: '2026-07-01', endDate: '2026-08-31', addPercent: 20 },
      { season: '淡季', startDate: '2026-01-01', endDate: '2026-02-28', addPercent: -10 },
    ],
    status: '启用',
    createTime: '2026-01-01 10:00:00',
  },
  {
    id: 2,
    roomTypeId: 2,
    roomTypeName: '双床房',
    basePrice: 428,
    weekendAdd: 60,
    holidayAdd: 120,
    specialDates: [
      { date: '2026-05-01', price: 548, remark: '五一假期' },
    ],
    seasonalAdjustments: [
      { season: '旺季', startDate: '2026-07-01', endDate: '2026-08-31', addPercent: 25 },
    ],
    status: '启用',
    createTime: '2026-01-01 10:00:00',
  },
  {
    id: 3,
    roomTypeId: 3,
    roomTypeName: '家庭套房',
    basePrice: 688,
    weekendAdd: 100,
    holidayAdd: 200,
    specialDates: [],
    seasonalAdjustments: [],
    status: '启用',
    createTime: '2026-01-01 10:00:00',
  },
  {
    id: 4,
    roomTypeId: 4,
    roomTypeName: '豪华套房',
    basePrice: 1288,
    weekendAdd: 200,
    holidayAdd: 400,
    specialDates: [],
    seasonalAdjustments: [],
    status: '启用',
    createTime: '2026-01-01 10:00:00',
  },
  {
    id: 5,
    roomTypeId: 5,
    roomTypeName: '主题房',
    basePrice: 888,
    weekendAdd: 150,
    holidayAdd: 300,
    specialDates: [],
    seasonalAdjustments: [],
    status: '启用',
    createTime: '2026-01-01 10:00:00',
  },
]

module.exports = [
  {
    url: '/priceStrategy/list',
    type: 'post',
    response(config) {
      const {
        pageNo = 1,
        pageSize = 10,
        roomTypeName = '',
        status = '',
      } = config.body || {}

      let mockList = priceStrategies.filter((item) => {
        let match = true
        if (roomTypeName && item.roomTypeName.indexOf(roomTypeName) < 0) match = false
        if (status && item.status !== status) match = false
        return match
      })

      mockList.sort((a, b) => a.roomTypeId - b.roomTypeId)

      const start = (pageNo - 1) * pageSize
      const end = start + pageSize
      const pageList = mockList.slice(start, end)

      return {
        code: 200,
        msg: 'success',
        totalCount: mockList.length,
        data: pageList,
      }
    },
  },
  {
    url: '/priceStrategy/detail',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const strategy = priceStrategies.find(item => item.id === id)
      if (!strategy) {
        return {
          code: 404,
          msg: '价格策略不存在',
          data: null,
        }
      }
      return {
        code: 200,
        msg: 'success',
        data: strategy,
      }
    },
  },
  {
    url: '/priceStrategy/update',
    type: 'post',
    response(config) {
      const { id, ...data } = config.body || {}
      const index = priceStrategies.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '价格策略不存在',
        }
      }
      priceStrategies[index] = { ...priceStrategies[index], ...data }
      return {
        code: 200,
        msg: '更新成功',
        data: priceStrategies[index],
      }
    },
  },
  {
    url: '/priceStrategy/updateSpecialDate',
    type: 'post',
    response(config) {
      const { id, specialDates } = config.body || {}
      const index = priceStrategies.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '价格策略不存在',
        }
      }
      priceStrategies[index].specialDates = specialDates
      return {
        code: 200,
        msg: '更新成功',
        data: priceStrategies[index],
      }
    },
  },
  {
    url: '/priceStrategy/updateSeasonal',
    type: 'post',
    response(config) {
      const { id, seasonalAdjustments } = config.body || {}
      const index = priceStrategies.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '价格策略不存在',
        }
      }
      priceStrategies[index].seasonalAdjustments = seasonalAdjustments
      return {
        code: 200,
        msg: '更新成功',
        data: priceStrategies[index],
      }
    },
  },
  {
    url: '/priceStrategy/roomTypeList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: roomTypes.map(rt => ({
          value: rt.id,
          label: rt.name,
          basePrice: rt.basePrice,
        })),
      }
    },
  },
  {
    url: '/priceStrategy/statusList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: [
          { value: '启用', label: '启用' },
          { value: '禁用', label: '禁用' },
        ],
      }
    },
  },
  {
    url: '/priceStrategy/batchUpdate',
    type: 'post',
    response(config) {
      const {
        roomTypeIds,
        basePriceAdjust,
        weekendAddAdjust,
        holidayAddAdjust,
        adjustType,
      } = config.body || {}

      roomTypeIds.forEach(roomTypeId => {
        const index = priceStrategies.findIndex(item => item.roomTypeId === roomTypeId)
        if (index !== -1) {
          if (adjustType === 'percent') {
            if (basePriceAdjust !== undefined) {
              priceStrategies[index].basePrice = Math.floor(
                priceStrategies[index].basePrice * (1 + basePriceAdjust / 100)
              )
            }
            if (weekendAddAdjust !== undefined) {
              priceStrategies[index].weekendAdd = Math.floor(
                priceStrategies[index].weekendAdd * (1 + weekendAddAdjust / 100)
              )
            }
            if (holidayAddAdjust !== undefined) {
              priceStrategies[index].holidayAdd = Math.floor(
                priceStrategies[index].holidayAdd * (1 + holidayAddAdjust / 100)
              )
            }
          } else {
            if (basePriceAdjust !== undefined) {
              priceStrategies[index].basePrice = Math.max(0, priceStrategies[index].basePrice + basePriceAdjust)
            }
            if (weekendAddAdjust !== undefined) {
              priceStrategies[index].weekendAdd = Math.max(0, priceStrategies[index].weekendAdd + weekendAddAdjust)
            }
            if (holidayAddAdjust !== undefined) {
              priceStrategies[index].holidayAdd = Math.max(0, priceStrategies[index].holidayAdd + holidayAddAdjust)
            }
          }
        }
      })

      return {
        code: 200,
        msg: '批量更新成功',
      }
    },
  },
]
