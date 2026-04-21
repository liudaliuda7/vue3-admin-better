const { mock } = require('mockjs')

const getRandomPhone = () => {
  return '1' + ['3', '5', '7', '8', '9'][Math.floor(Math.random() * 5)] + Math.random().toString().slice(2, 11)
}

const getRandomIdCard = () => {
  const areas = [110101, 310101, 440103, 320102, 330103]
  const area = areas[Math.floor(Math.random() * areas.length)]
  const year = 1980 + Math.floor(Math.random() * 30)
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')
  const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')
  const random = String(Math.floor(Math.random() * 9000) + 1000)
  return `${area}${year}${month}${day}${random}`
}

const firstNames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '胡', '朱', '郭', '何', '高', '林', '罗']
const lastNames = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀兰', '霞', '平']

const getRandomName = () => {
  return firstNames[Math.floor(Math.random() * firstNames.length)] + lastNames[Math.floor(Math.random() * lastNames.length)]
}

const getRandomDateTime = (startYear = 2023, endYear = 2026) => {
  const year = startYear + Math.floor(Math.random() * (endYear - startYear + 1))
  const month = Math.floor(Math.random() * 12) + 1
  const day = Math.floor(Math.random() * 28) + 1
  const hour = Math.floor(Math.random() * 24)
  const minute = Math.floor(Math.random() * 60)
  const second = Math.floor(Math.random() * 60)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
}

const customerList = []

for (let i = 1; i <= 50; i++) {
  const gender = Math.random() > 0.5 ? '男' : '女'
  const stayCount = Math.floor(Math.random() * 20) + 1
  const totalSpent = Math.floor(Math.random() * 50000) + 1000
  const firstStayDate = getRandomDateTime(2023, 2024)
  const lastStayDate = getRandomDateTime(2024, 2026)

  customerList.push({
    id: i,
    name: getRandomName(),
    phone: getRandomPhone(),
    idCard: getRandomIdCard(),
    gender: gender,
    stayCount: stayCount,
    totalSpent: totalSpent,
    firstStayTime: firstStayDate,
    lastStayTime: lastStayDate,
    remark: stayCount > 10 ? 'VIP客户，多次入住，对服务满意' : '',
    createTime: getRandomDateTime(2023, 2024),
  })
}

customerList[0].name = '张三'
customerList[0].phone = '13800138001'
customerList[0].stayCount = 15
customerList[0].totalSpent = 28500
customerList[0].remark = 'VIP客户，常客，偏好大床房'

customerList[1].name = '李四'
customerList[1].phone = '13900139002'
customerList[1].stayCount = 8
customerList[1].totalSpent = 15800
customerList[1].remark = '家庭客户，经常周末入住'

customerList[2].name = '王五'
customerList[2].phone = '13700137003'
customerList[2].gender = '男'
customerList[2].stayCount = 3
customerList[2].totalSpent = 4500
customerList[2].remark = ''

module.exports = [
  {
    url: '/customer/list',
    type: 'post',
    response(config) {
      const {
        pageNo = 1,
        pageSize = 10,
        name = '',
        phone = '',
        gender = '',
      } = config.body || {}

      let mockList = customerList.filter((item) => {
        let match = true
        if (name && item.name.indexOf(name) < 0) match = false
        if (phone && item.phone.indexOf(phone) < 0) match = false
        if (gender && item.gender !== gender) match = false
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
    url: '/customer/detail',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const customer = customerList.find(item => item.id === id)
      if (!customer) {
        return {
          code: 404,
          msg: '客户不存在',
          data: null,
        }
      }
      return {
        code: 200,
        msg: 'success',
        data: customer,
      }
    },
  },
  {
    url: '/customer/add',
    type: 'post',
    response(config) {
      const data = config.body || {}
      const newCustomer = {
        id: customerList.length + 1,
        ...data,
        stayCount: 0,
        totalSpent: 0,
        firstStayTime: '',
        lastStayTime: '',
        createTime: mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
      }
      customerList.unshift(newCustomer)
      return {
        code: 200,
        msg: '添加成功',
        data: newCustomer,
      }
    },
  },
  {
    url: '/customer/update',
    type: 'post',
    response(config) {
      const { id, ...data } = config.body || {}
      const index = customerList.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '客户不存在',
        }
      }
      customerList[index] = { ...customerList[index], ...data }
      return {
        code: 200,
        msg: '更新成功',
        data: customerList[index],
      }
    },
  },
  {
    url: '/customer/delete',
    type: 'post',
    response(config) {
      const { id } = config.body || {}
      const index = customerList.findIndex(item => item.id === id)
      if (index === -1) {
        return {
          code: 404,
          msg: '客户不存在',
        }
      }
      const customer = customerList[index]
      if (customer.stayCount > 0) {
        return {
          code: 500,
          msg: '该客户有入住记录，无法删除',
        }
      }
      customerList.splice(index, 1)
      return {
        code: 200,
        msg: '删除成功',
      }
    },
  },
  {
    url: '/customer/genderList',
    type: 'post',
    response() {
      return {
        code: 200,
        msg: 'success',
        data: [
          { value: '男', label: '男' },
          { value: '女', label: '女' },
        ],
      }
    },
  },
  {
    url: '/customer/statistics',
    type: 'post',
    response() {
      const totalCount = customerList.length
      const vipCount = customerList.filter(c => c.stayCount >= 10).length
      const totalStayCount = customerList.reduce((sum, c) => sum + c.stayCount, 0)
      const totalSpent = customerList.reduce((sum, c) => sum + c.totalSpent, 0)

      return {
        code: 200,
        msg: 'success',
        data: {
          totalCount,
          vipCount,
          totalStayCount,
          totalSpent,
        },
      }
    },
  },
]
