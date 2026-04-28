/**
 * @author https://github.com/zxwk1998/vue-admin-better （不想保留author可删除）
 * @description 所有全局配置的状态管理，如无必要请勿修改
 */

import defaultSettings from '@/config'

const { tabsBar, logo, layout, header, themeBar } = defaultSettings
const theme = JSON.parse(localStorage.getItem('vue-admin-better-theme')) || {}
const darkMode = localStorage.getItem('vue-admin-better-dark-mode') === 'true'
const customColors = JSON.parse(localStorage.getItem('vue-admin-better-custom-colors')) || {}
const savedThemes = JSON.parse(localStorage.getItem('vue-admin-better-saved-themes')) || []

const state = () => ({
  tabsBar: theme.tabsBar || tabsBar,
  logo,
  collapse: false,
  layout: theme.layout || layout,
  header: theme.header || header,
  device: 'desktop',
  themeBar,
  themeName: theme.name || 'default',
  darkMode: darkMode,
  savedThemes: savedThemes,
  customColors: {
    primary: customColors.primary || '#409eff',
    success: customColors.success || '#67c23a',
    warning: customColors.warning || '#e6a23c',
    danger: customColors.danger || '#f56c6c',
    info: customColors.info || '#909399',
    menuBackground: customColors.menuBackground || '#3d352e',
    menuColor: customColors.menuColor || 'hsla(0, 0%, 100%, 0.95)',
    menuActiveColor: customColors.menuActiveColor || '#ffffff',
    menuActiveBackground: customColors.menuActiveBackground || '#409eff',
    menuHoverBackground: customColors.menuHoverBackground || 'rgba(64, 158, 255, 0.2)',
    headerBackground: customColors.headerBackground || '#409eff',
    pageBackground: customColors.pageBackground || '#f0f2f5',
    textPrimary: customColors.textPrimary || '#303133',
    textRegular: customColors.textRegular || '#606266',
    textSecondary: customColors.textSecondary || '#909399',
    textPlaceholder: customColors.textPlaceholder || '#c0c4cc',
    borderColor: customColors.borderColor || '#dcdfe6',
    ...customColors,
  },
})
const getters = {
  collapse: (state) => state.collapse,
  device: (state) => state.device,
  header: (state) => state.header,
  layout: (state) => state.layout,
  logo: (state) => state.logo,
  tabsBar: (state) => state.tabsBar,
  themeBar: (state) => state.themeBar,
  themeName: (state) => state.themeName,
  darkMode: (state) => state.darkMode,
  savedThemes: (state) => state.savedThemes,
  customColors: (state) => state.customColors,
}
const mutations = {
  changeLayout: (state, layout) => {
    if (layout) state.layout = layout
  },
  changeHeader: (state, header) => {
    if (header) state.header = header
  },
  changeTabsBar: (state, tabsBar) => {
    if (tabsBar) state.tabsBar = tabsBar
  },
  changeCollapse: (state) => {
    state.collapse = !state.collapse
  },
  foldSideBar: (state) => {
    state.collapse = true
  },
  openSideBar: (state) => {
    state.collapse = false
  },
  toggleDevice: (state, device) => {
    state.device = device
  },
  setThemeName: (state, themeName) => {
    state.themeName = themeName
  },
  toggleDarkMode: (state) => {
    state.darkMode = !state.darkMode
    localStorage.setItem('vue-admin-better-dark-mode', state.darkMode)
  },
  setDarkMode: (state, darkMode) => {
    state.darkMode = darkMode
    localStorage.setItem('vue-admin-better-dark-mode', state.darkMode)
  },
  setCustomColors: (state, customColors) => {
    state.customColors = { ...state.customColors, ...customColors }
    localStorage.setItem('vue-admin-better-custom-colors', JSON.stringify(state.customColors))
  },
  resetCustomColors: (state) => {
    state.customColors = {
      primary: '#409eff',
      success: '#67c23a',
      warning: '#e6a23c',
      danger: '#f56c6c',
      info: '#909399',
      menuBackground: '#3d352e',
      menuColor: 'hsla(0, 0%, 100%, 0.95)',
      menuActiveColor: '#ffffff',
      menuActiveBackground: '#409eff',
      menuHoverBackground: 'rgba(64, 158, 255, 0.2)',
      headerBackground: '#409eff',
      pageBackground: '#f0f2f5',
      textPrimary: '#303133',
      textRegular: '#606266',
      textSecondary: '#909399',
      textPlaceholder: '#c0c4cc',
      borderColor: '#dcdfe6',
    }
    localStorage.removeItem('vue-admin-better-custom-colors')
  },
  saveTheme: (state, theme) => {
    const existingIndex = state.savedThemes.findIndex((t) => t.id === theme.id)
    if (existingIndex >= 0) {
      state.savedThemes[existingIndex] = theme
    } else {
      state.savedThemes.push(theme)
    }
    localStorage.setItem('vue-admin-better-saved-themes', JSON.stringify(state.savedThemes))
  },
  deleteTheme: (state, themeId) => {
    state.savedThemes = state.savedThemes.filter((t) => t.id !== themeId)
    localStorage.setItem('vue-admin-better-saved-themes', JSON.stringify(state.savedThemes))
  },
}
const actions = {
  changeLayout({ commit }, layout) {
    commit('changeLayout', layout)
  },
  changeHeader({ commit }, header) {
    commit('changeHeader', header)
  },
  changeTabsBar({ commit }, tabsBar) {
    commit('changeTabsBar', tabsBar)
  },
  changeCollapse({ commit }) {
    commit('changeCollapse')
  },
  foldSideBar({ commit }) {
    commit('foldSideBar')
  },
  openSideBar({ commit }) {
    commit('openSideBar')
  },
  toggleDevice({ commit }, device) {
    commit('toggleDevice', device)
  },
  setThemeName({ commit }, themeName) {
    commit('setThemeName', themeName)
  },
  toggleDarkMode({ commit }) {
    commit('toggleDarkMode')
  },
  setDarkMode({ commit }, darkMode) {
    commit('setDarkMode', darkMode)
  },
  setCustomColors({ commit }, customColors) {
    commit('setCustomColors', customColors)
  },
  resetCustomColors({ commit }) {
    commit('resetCustomColors')
  },
  saveTheme({ commit }, theme) {
    commit('saveTheme', theme)
  },
  deleteTheme({ commit }, themeId) {
    commit('deleteTheme', themeId)
  },
}
export default { state, getters, mutations, actions }
