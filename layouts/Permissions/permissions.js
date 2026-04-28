import store from '@/store'

export default {
  inserted(element, binding) {
    const { value } = binding
    const permissions = store.getters['user/permissions']
    const buttonPermissions = store.getters['user/buttonPermissions'] || []
    const roles = store.getters['user/roles'] || []
    
    const isSuperAdmin = roles.some(r => r.code === 'super_admin')
    if (isSuperAdmin) return
    
    if (value && value.length > 0) {
      let hasPermission = false
      
      if (value.includes('admin') || value.includes('editor')) {
        hasPermission = permissions.some((role) => value.includes(role))
      } else {
        hasPermission = value.some((v) => buttonPermissions.includes(v))
      }
      
      if (!hasPermission) {
        element.parentNode && element.parentNode.removeChild(element)
      }
    }
  },
}
