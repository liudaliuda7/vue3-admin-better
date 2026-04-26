const { mock } = require('mockjs')

const getRandomPhone = () => {
  return '1' + ['3', '5', '7', '8', '9'][Math.floor(Math.random() * 5)] + Math.random().toString().slice(2, 11)
}

const getRandomDateTime = (startYear = 2024, endYear = 2026) => {
  const year = startYear + Math.floor(Math.random() * (endYear - startYear + 1))
  const month = Math.floor(Math.random() * 12) + 1
  const day = Math.floor(Math.random() * 28) + 1
  const hour = Math.floor(Math.random() * 24)
  const minute = Math.floor(Math.random() * 60)
  const second = Math.floor(Math.random() * 60)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
}

const getRandomDate = (startDays = 0, endDays = 30) => {
  const today = new Date()
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() + startDays)
  const randomDays = startDays + Math.floor(Math.random() * (endDays - startDays + 1))
  const resultDate = new Date(today)
  resultDate.setDate(resultDate.getDate() + randomDays)
  return `${resultDate.getFullYear()}-${String(resultDate.getMonth() + 1).padStart(2, '0')}-${String(resultDate.getDate()).padStart(2, '0')}`
}

const firstNames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '胡', '朱', '郭', '何', '高', '林', '罗']
const lastNames = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀兰', '霞', '平']

const getRandomName = () => {
  return firstNames[Math.floor(Math.random() * firstNames.length)] + lastNames[Math.floor(Math.random() * lastNames.length)]
}

const roomNumbers = ['101', '102', '103', '105', '106', '201', '202', '203', '205', '206', '301', '302', '303', '305', '306']
const roomTypes = ['大床房', '双床房', '家庭套房', '豪华套房', '主题房']
const statuses = ['待入住', '已入住', '已退房', '已取消']

const checkInList = []

for (let i = 1; i <= 30; i++) {
  const status = statuses[Math.floor(Math.random() * statuses.length)]
  const checkInDate = getRandomDate(-30, 5)
  const checkOutDate = getRandomDate(1, 10)
  const nights = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24))
  const basePrice = [388, 428, 688, 1288, 888][Math.floor(Math.random() * 5)]
  const actualAmount = basePrice * nights + Math.floor(Math.random() * 500)
  const deposit = Math.floor(actualAmount * 0.3 + 100)

  checkInList.push({
    id: i,
    orderNo: `ORD${String(2026040000 + i).padStart(10, '0')}`,
    roomNumber: roomNumbers[Math.floor(Math.random() * roomNumbers.length)],
    roomType: roomTypes[Math.floor(Math.random() * roomTypes.length)],
    customerName: getRandomName(),
    phone: getRandomPhone(),
    idCard: '',
    checkInDate: checkInDate,
    checkOutDate: checkOutDate,
    nights: nights > 0 ? nights : 1,
    status: status,
    basePrice: basePrice,
    deposit: deposit,
    actualAmount: actualAmount,
    checkInTime: status === '已入住' || status === '已退房' ? getRandomDateTime() : '',
    checkOutTime: status === '已退房' ? getRandomDateTime() : '',
    source: ['线上', '线下', '会员预订'][Math.floor(Math.random() * 3)],
    adultCount: Math.floor(Math.random() * 3) + 1,
    childCount: Math.floor(Math.random() * 2),
    remark: Math.random() > 0.7 ? '客户偏好安静房间，提供免费矿泉水' : '',
    createTime: getRandomDateTime(2024, 2026),
  })
}

checkInList[0].customerName = '张三'
checkInList[0].phone = '13800138001'
checkInList[0].status = '已入住'
checkInList[0].roomNumber = '101'
checkInList[0].roomType = '大床房'
checkInList[0].checkInDate = getRandomDate(-2, -2)
checkInList[0].checkOutDate = getRandomDate(2, 2)
checkInList[0].nights = 4
checkInList[0].basePrice = 388
checkInList[0].actualAmount = 1552
checkInList[0].deposit = 500
checkInList[0].checkInTime = getRandomDateTime()
checkInList[0].source = '线上'
checkInList[0].adultCount = 2
checkInList[0].childCount = 0

checkInList[1].customerName = '李四'
checkInList[1].phone = '13900139002'
checkInList[1].status = '待入住'
checkInList[1].roomNumber = '202'
checkInList[1].roomType = '双床房'
checkInList[1].checkInDate = getRandomDate(1, 1)
checkInList[1].checkOutDate = getRandomDate(3, 3)
checkInList[1].nights = 2
checkInList[1].basePrice = 428
checkInList[1].actualAmount = 856
checkInList[1].deposit = 300
checkInList[1].source = '线下'
checkInList[1].adultCount = 2
checkInList[1].childCount = 1

checkInList[2].customerName = '王五'
checkInList[2].phone = '13700137003'
checkInList[2].status = '已退房'
checkInList[2].roomNumber = '301'
checkInList[2].roomType = '家庭套房'
checkInList[2].checkInDate = getRandomDate(-5, -5)
checkInList[2].checkOutDate = getRandomDate(-2, -2)
checkInList[2].nights = 3
checkInList[2].basePrice = 688
checkInList[2].actualAmount = 2064
checkInList[2].deposit = 700
checkInList[2].checkInTime = getRandomDateTime()
checkInList[2].checkOutTime = getRandomDateTime()
checkInList[2].source = '会员预订'
checkInList[2].adultCount = 2
checkInList[2].childCount = 2

module.exports = [
  {
    url: '/checkIn/list',
    type: 'post',
    response(config) {
      const {
        pageNo = 1,
        pageSize = 10,
        orderNo = '',
        customerName = '',
        phone = '',
        roomNumber = '',
        status = '',
        startDate = '',
        endDate = '',
      } = config.body || {}

      let mockList = checkInList.filter((item) => {
        let match = true
        if (orderNo && item.orderNo.indexOf(orderNo) < 0) match = false
        if (customerName && item.customerName.indexOf(customerName) < 0) match = false
        if (phone && item.phone.indexOf(phone) < 0) match = false
        if (roomNumber && item.roomNumber.indexOf(roomNumber) < 0) match = false
        if (status && item.status !== status) match = false
        
        if (startDate && item.checkInDate < startDate) match = false
        if (endDate && item.checkInDate > endDate) match = false
        
        return match
      })

      mockList.sort((a, b) => b.id - a.id)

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
    url: '/checkIn/detail',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const checkIn = checkInList.find(item => item.id === id)
      if (!checkIn) {
        return {
          code: 404,
          msg: '入住记录不存在',
          data: null,
        }
      }
      return {
        code: 200,
        msg: 'success',
        data: checkIn,
      }
    },
  },
  {
    url: '/checkIn/checkIn',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const index = checkInList.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '入住记录不存在',
        }
      }
      if (checkInList[index].status !== '待入住') {
        return {
          code: 500,
          msg: '当前状态不允许办理入住',
        }
      }
      checkInList[index].status = '已入住'
      checkInList[index].checkInTime = mock('@datetime("yyyy-MM-dd HH:mm:ss")')
      return {
        code: 200,
        msg: '办理入住成功',
        data: checkInList[index],
      }
    },
  },
  {
    url: '/checkIn/checkOut',
    type: 'post',
    response(config) {
      const { id, actualAmount } = config.body || {}
      const index = checkInList.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '入住记录不存在',
        }
      }
      if (checkInList[index].status !== '已入住') {
        return {
          code: 500,
          msg: '当前状态不允许办理退房',
        }
      }
      checkInList[index].status = '已退房'
      checkInList[index].checkOutTime = mock('@datetime("yyyy-MM-dd HH:mm:ss")')
      if (actualAmount) {
        checkInList[index].actualAmount = actualAmount
      }
      return {
        code: 200,
        msg: '办理退房成功',
        data: checkInList[index],
      }
    },
  },
  {
    url: '/checkIn/cancel',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const index = checkInList.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '入住记录不存在',
        }
      }
      if (checkInList[index].status !== '待入住') {
        return {
          code: 500,
          msg: '当前状态不允许取消',
        }
      }
      checkInList[index].status = '已取消'
      return {
        code: 200,
        msg: '取消成功',
        data: checkInList[index],
      }
    },
  },
  {
    url: '/checkIn/delete',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const index = checkInList.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '入住记录不存在',
        }
      }
      checkInList.splice(index, 1)
      return {
        code: 200,
        msg: '删除成功',
      }
    },
  },
  {
    url: '/checkIn/statusList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: [
          { value: '待入住', label: '待入住' },
          { value: '已入住', label: '已入住' },
          { value: '已退房', label: '已退房' },
          { value: '已取消', label: '已取消' },
        ],
      }
    },
  },
  {
    url: '/checkIn/sourceList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: [
          { value: '线上', label: '线上' },
          { value: '线下', label: '线下' },
          { value: '会员预订', label: '会员预订' },
        ],
      }
    },
  },
  {
    url: '/checkIn/statistics',
    type: 'post',
    response() {
      const todayCount = checkInList.filter(c => c.status === '已入住').length
      const checkInToday = checkInList.filter(c => c.status === '待入住').length
      const checkOutToday = checkInList.filter(c => c.status === '已退房').length
      const totalAmount = checkInList
        .filter(c => c.status === '已退房')
        .reduce((sum, c) => sum + c.actualAmount, 0)

      return {
        code: 200,
        msg: 'success',
        data: {
          todayCount,
          checkInToday,
          checkOutToday,
          totalAmount,
        },
      }
    },
  },
]
