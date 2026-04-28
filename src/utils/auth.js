import store from '@/store'

/**
 * @description 检查用户是否拥有指定的角色权限
 * @param {Array|String} value 角色权限标识，如 ['admin'] 或 'admin'
 * @returns {boolean}
 */
export function hasRolePermission(value) {
  if (!value) return false
  const permissions = store.getters['user/permissions'] || []
  const checkValues = Array.isArray(value) ? value : [value]
  
  if (permissions.includes('admin')) {
    return true
  }
  
  return permissions.some((role) => checkValues.includes(role))
}

/**
 * @description 检查用户是否拥有指定的菜单权限
 * @param {Array|String} value 菜单权限标识
 * @returns {boolean}
 */
export function hasMenuPermission(value) {
  if (!value) return false
  const menuPermissions = store.getters['user/menuPermissions'] || []
  const checkValues = Array.isArray(value) ? value : [value]
  
  if (menuPermissions.length === 0) {
    const roles = store.getters['user/roles'] || []
    const isSuperAdmin = roles.some(r => r.code === 'super_admin')
    if (isSuperAdmin) return true
  }
  
  return checkValues.some((v) => menuPermissions.includes(v))
}

/**
 * @description 检查用户是否拥有指定的按钮权限
 * @param {Array|String} value 按钮权限标识，如 ['order:create'] 或 'order:create'
 * @returns {boolean}
 */
export function hasButtonPermission(value) {
  if (!value) return false
  const buttonPermissions = store.getters['user/buttonPermissions'] || []
  const checkValues = Array.isArray(value) ? value : [value]
  
  const roles = store.getters['user/roles'] || []
  const isSuperAdmin = roles.some(r => r.code === 'super_admin')
  if (isSuperAdmin) return true
  
  return checkValues.some((v) => buttonPermissions.includes(v))
}

/**
 * @description 获取用户的数据权限范围
 * @returns {String} 数据权限范围：all | department | departmentWithChildren | self | custom
 */
export function getDataScope() {
  return store.getters['user/dataScope'] || 'self'
}

/**
 * @description 获取用户的部门ID
 * @returns {String}
 */
export function getUserDepartmentId() {
  return store.getters['user/departmentId'] || ''
}

/**
 * @description 获取用户的部门名称
 * @returns {String}
 */
export function getUserDepartmentName() {
  return store.getters['user/departmentName'] || ''
}

/**
 * @description 获取用户ID
 * @returns {String}
 */
export function getUserId() {
  return store.getters['user/username'] || ''
}

/**
 * @description 检查数据是否在用户的数据权限范围内
 * @param {Object} data 数据对象
 * @param {String} dataDepartmentIdField 数据中的部门ID字段名，默认 'departmentId'
 * @param {String} dataUserIdField 数据中的用户ID字段名，默认 'createBy'
 * @returns {boolean}
 */
export function checkDataScope(data, dataDepartmentIdField = 'departmentId', dataUserIdField = 'createBy') {
  if (!data) return false
  
  const dataScope = getDataScope()
  const userDepartmentId = getUserDepartmentId()
  const userId = getUserId()
  
  if (dataScope === 'all') {
    return true
  }
  
  if (dataScope === 'department') {
    return data[dataDepartmentIdField] === userDepartmentId
  }
  
  if (dataScope === 'self') {
    return data[dataUserIdField] === userId
  }
  
  return false
}

/**
 * @description 过滤列表数据，只保留用户有权限查看的数据
 * @param {Array} list 数据列表
 * @param {String} dataDepartmentIdField 数据中的部门ID字段名
 * @param {String} dataUserIdField 数据中的用户ID字段名
 * @returns {Array} 过滤后的数据列表
 */
export function filterDataByScope(list, dataDepartmentIdField = 'departmentId', dataUserIdField = 'createBy') {
  if (!list || !Array.isArray(list)) return []
  
  const dataScope = getDataScope()
  
  if (dataScope === 'all') {
    return list
  }
  
  return list.filter((item) => checkDataScope(item, dataDepartmentIdField, dataUserIdField))
}

export default hasRolePermission
