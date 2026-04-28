<template>
  <span v-if="themeBar">
    <Brush class="nav-icon" title="主题配置" @click="handleOpenTheme" />

    <el-drawer
      v-model="drawerVisible"
      append-to-body
      direction="rtl"
      size="380px"
      title="主题配置"
    >
      <el-scrollbar style="height: 85vh; overflow: hidden">
        <div class="el-drawer__body">
          <div class="theme-config-container">
            <div class="config-section">
              <div class="section-header">
                <el-icon><Sunny /></el-icon>
                <span>显示模式</span>
              </div>
              <div class="mode-options">
                <div
                  class="mode-option"
                  :class="{ active: !darkMode }"
                  @click="handleToggleDarkMode(false)"
                >
                  <div class="mode-icon light-icon">
                    <Sunny />
                  </div>
                  <span class="mode-name">浅色模式</span>
                </div>
                <div
                  class="mode-option"
                  :class="{ active: darkMode }"
                  @click="handleToggleDarkMode(true)"
                >
                  <div class="mode-icon dark-icon">
                    <Moon />
                  </div>
                  <span class="mode-name">深色模式</span>
                </div>
              </div>
            </div>

            <div class="config-section">
              <div class="section-header">
                <el-icon><Picture /></el-icon>
                <span>主题风格</span>
              </div>
              <div class="theme-options">
                <div
                  v-for="themeItem in allThemes"
                  :key="themeItem.id"
                  class="theme-option"
                  :class="{ 
                    active: theme.name === themeItem.id,
                    'saved-theme': themeItem.isSaved
                  }"
                  @click="handleSelectTheme(themeItem.id, themeItem)"
                >
                  <div class="theme-preview" :style="getThemePreviewStyle(themeItem.colors)">
                    <div class="preview-header" :style="{ background: themeItem.colors.headerBackground }"></div>
                    <div class="preview-sidebar" :style="{ background: themeItem.colors.menuBackground }"></div>
                    <div class="preview-content" :style="{ background: themeItem.colors.pageBackground }"></div>
                  </div>
                  <div class="theme-info">
                    <span class="theme-name">{{ themeItem.name }}</span>
                    <el-icon
                      v-if="themeItem.isSaved"
                      class="delete-theme-icon"
                      @click.stop="handleDeleteSavedTheme(themeItem.id)"
                    >
                      <Close />
                    </el-icon>
                  </div>
                </div>
              </div>
            </div>

            <div
              v-if="showCustomConfig"
              class="config-section color-config-section"
            >
              <div class="section-header">
                <el-icon><ColorPicker /></el-icon>
                <span>主题色彩配置</span>
              </div>

              <div v-if="showCustomConfig" class="theme-name-input">
                <el-input
                  v-model="customThemeName"
                  :placeholder="isSavedTheme(theme.name) ? '主题名称' : '请输入主题名称'"
                  prefix-icon="Edit"
                  @keyup.enter="handleSaveCurrentTheme"
                >
                  <template #append>
                    <el-button type="primary" @click="handleSaveCurrentTheme">
                      {{ isSavedTheme(theme.name) ? '更新' : '保存' }}
                    </el-button>
                  </template>
                </el-input>
              </div>

              <el-tabs v-model="colorConfigTab">
                <el-tab-pane label="主题色" name="theme">
                  <div class="color-options">
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">主题色</span>
                        <span class="color-value">{{ localCustomColors.primary }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.primary"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">成功色</span>
                        <span class="color-value">{{ localCustomColors.success }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.success"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">警告色</span>
                        <span class="color-value">{{ localCustomColors.warning }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.warning"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">危险色</span>
                        <span class="color-value">{{ localCustomColors.danger }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.danger"
                        @change="handleColorChange"
                      />
                    </div>
                  </div>
                </el-tab-pane>

                <el-tab-pane label="菜单样式" name="menu">
                  <div class="color-options">
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">菜单背景</span>
                        <span class="color-value">{{ localCustomColors.menuBackground }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.menuBackground"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">菜单文字</span>
                        <span class="color-value">{{ localCustomColors.menuColor }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.menuColor"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">激活文字</span>
                        <span class="color-value">{{ localCustomColors.menuActiveColor }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.menuActiveColor"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">激活背景</span>
                        <span class="color-value">{{ localCustomColors.menuActiveBackground }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.menuActiveBackground"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">悬停背景</span>
                        <span class="color-value">{{ localCustomColors.menuHoverBackground }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.menuHoverBackground"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">头部背景</span>
                        <span class="color-value">{{ localCustomColors.headerBackground }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.headerBackground"
                        @change="handleColorChange"
                      />
                    </div>
                  </div>
                </el-tab-pane>

                <el-tab-pane label="页面&文字" name="page">
                  <div class="color-options">
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">页面背景</span>
                        <span class="color-value">{{ localCustomColors.pageBackground }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.pageBackground"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">主要文字</span>
                        <span class="color-value">{{ localCustomColors.textPrimary }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.textPrimary"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">常规文字</span>
                        <span class="color-value">{{ localCustomColors.textRegular }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.textRegular"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">次要文字</span>
                        <span class="color-value">{{ localCustomColors.textSecondary }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.textSecondary"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">占位文字</span>
                        <span class="color-value">{{ localCustomColors.textPlaceholder }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.textPlaceholder"
                        @change="handleColorChange"
                      />
                    </div>
                    <div class="color-item">
                      <div class="color-info">
                        <span class="color-name">边框颜色</span>
                        <span class="color-value">{{ localCustomColors.borderColor }}</span>
                      </div>
                      <el-color-picker
                        v-model="localCustomColors.borderColor"
                        @change="handleColorChange"
                      />
                    </div>
                  </div>
                </el-tab-pane>
              </el-tabs>

              <div class="color-actions">
                <el-button type="primary" @click="handleSaveCurrentTheme">
                  保存当前主题
                </el-button>
                <el-button @click="handleResetCustomTheme">
                  重置为默认
                </el-button>
              </div>
            </div>

            <div class="config-section">
              <div class="section-header">
                <el-icon><Grid /></el-icon>
                <span>布局设置</span>
              </div>
              <div class="layout-options">
                <div
                  class="layout-option"
                  :class="{ active: theme.layout === 'vertical' }"
                  @click="theme.layout = 'vertical'"
                >
                  <div class="layout-preview vertical-layout">
                    <div class="preview-header"></div>
                    <div class="preview-sidebar"></div>
                    <div class="preview-content"></div>
                  </div>
                  <span class="layout-name">纵向布局</span>
                </div>
                <div
                  class="layout-option"
                  :class="{ active: theme.layout === 'horizontal' }"
                  @click="theme.layout = 'horizontal'"
                >
                  <div class="layout-preview horizontal-layout">
                    <div class="preview-header"></div>
                    <div class="preview-main">
                      <div class="preview-sidebar"></div>
                      <div class="preview-content"></div>
                    </div>
                  </div>
                  <span class="layout-name">横向布局</span>
                </div>
              </div>
            </div>

            <div class="config-section">
              <div class="section-header">
                <el-icon><Setting /></el-icon>
                <span>功能设置</span>
              </div>
              <div class="feature-options">
                <div class="feature-item">
                  <div class="feature-info">
                    <span class="feature-name">固定头部</span>
                    <span class="feature-desc">头部始终固定在页面顶部</span>
                  </div>
                  <el-switch
                    v-model="theme.header"
                    active-value="fixed"
                    inactive-value="noFixed"
                  />
                </div>
                <div class="feature-item">
                  <div class="feature-info">
                    <span class="feature-name">多标签页</span>
                    <span class="feature-desc">开启页面标签页功能</span>
                  </div>
                  <el-switch
                    v-model="theme.tabsBar"
                    active-value="true"
                    inactive-value="false"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>

      <template #footer>
        <el-button type="primary" @click="handleSaveTheme">保存设置</el-button>
        <el-button @click="drawerVisible = false">取消</el-button>
      </template>
    </el-drawer>
  </span>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import { layout as defaultLayout } from "@/config";
import {
  Brush,
  Picture,
  Grid,
  Setting,
  Sunny,
  Moon,
  ColorPicker,
  Edit,
  Close,
} from "@element-plus/icons-vue";

const defaultThemeColors = {
  primary: "#409eff",
  success: "#67c23a",
  warning: "#e6a23c",
  danger: "#f56c6c",
  info: "#909399",
  menuBackground: "#3d352e",
  menuColor: "hsla(0, 0%, 100%, 0.95)",
  menuActiveColor: "#ffffff",
  menuActiveBackground: "#409eff",
  menuHoverBackground: "rgba(64, 158, 255, 0.2)",
  headerBackground: "#409eff",
  pageBackground: "#f0f2f5",
  textPrimary: "#303133",
  textRegular: "#606266",
  textSecondary: "#909399",
  textPlaceholder: "#c0c4cc",
  borderColor: "#dcdfe6",
};

const presetThemes = [
  {
    id: "default",
    name: "默认主题",
    isSaved: false,
    isPreset: true,
    colors: {
      ...defaultThemeColors,
    },
  },
  {
    id: "green",
    name: "绿荫草场",
    isSaved: false,
    isPreset: true,
    colors: {
      primary: "#67c23a",
      success: "#67c23a",
      warning: "#e6a23c",
      danger: "#f56c6c",
      info: "#909399",
      menuBackground: "#2d5a27",
      menuColor: "hsla(0, 0%, 100%, 0.95)",
      menuActiveColor: "#ffffff",
      menuActiveBackground: "#67c23a",
      menuHoverBackground: "rgba(103, 194, 58, 0.2)",
      headerBackground: "#67c23a",
      pageBackground: "#f0f9ff",
      textPrimary: "#303133",
      textRegular: "#606266",
      textSecondary: "#909399",
      textPlaceholder: "#c0c4cc",
      borderColor: "#dcdfe6",
    },
  },
  {
    id: "glory",
    name: "荣耀典藏",
    isSaved: false,
    isPreset: true,
    colors: {
      primary: "#e6a23c",
      success: "#67c23a",
      warning: "#e6a23c",
      danger: "#f56c6c",
      info: "#909399",
      menuBackground: "#8b4513",
      menuColor: "hsla(0, 0%, 100%, 0.95)",
      menuActiveColor: "#ffffff",
      menuActiveBackground: "#e6a23c",
      menuHoverBackground: "rgba(230, 162, 60, 0.2)",
      headerBackground: "#e6a23c",
      pageBackground: "#fff8e1",
      textPrimary: "#303133",
      textRegular: "#606266",
      textSecondary: "#909399",
      textPlaceholder: "#c0c4cc",
      borderColor: "#dcdfe6",
    },
  },
];

export default {
  name: "VabTheme",
  components: {
    Brush,
    Picture,
    Grid,
    Setting,
    Sunny,
    Moon,
    ColorPicker,
    Edit,
    Close,
  },
  data() {
    return {
      drawerVisible: false,
      colorConfigTab: "theme",
      customThemeName: "",
      theme: {
        name: "default",
        layout: "",
        header: "fixed",
        tabsBar: "",
      },
      localCustomColors: { ...defaultThemeColors },
    };
  },
  computed: {
    ...mapGetters({
      layout: "settings/layout",
      header: "settings/header",
      tabsBar: "settings/tabsBar",
      themeBar: "settings/themeBar",
      darkMode: "settings/darkMode",
      savedThemes: "settings/savedThemes",
      customColors: "settings/customColors",
    }),
    showCustomConfig() {
      return this.theme.name === "custom" || this.isSavedTheme(this.theme.name);
    },
    allThemes() {
      const savedThemes = this.savedThemes.map((t) => ({
        ...t,
        isSaved: true,
        isPreset: false,
      }));

      const customTheme = {
        id: "custom",
        name: "自定义主题",
        isSaved: false,
        isPreset: false,
        colors: this.localCustomColors,
      };

      return [...presetThemes, ...savedThemes, customTheme];
    },
  },
  watch: {
    customColors: {
      handler(newVal) {
        this.localCustomColors = { ...newVal };
      },
      immediate: true,
      deep: true,
    },
  },
  created() {
    const theme = localStorage.getItem("vue-admin-better-theme");
    if (null !== theme) {
      this.theme = JSON.parse(theme);
    } else {
      this.theme.layout = this.layout;
      this.theme.header = this.header;
      this.theme.tabsBar = this.tabsBar;
    }

    this.initDarkMode();
    this.initCustomColors();
  },
  methods: {
    ...mapActions({
      changeLayout: "settings/changeLayout",
      changeHeader: "settings/changeHeader",
      changeTabsBar: "settings/changeTabsBar",
      setDarkMode: "settings/setDarkMode",
      setCustomColors: "settings/setCustomColors",
      resetCustomColors: "settings/resetCustomColors",
      saveTheme: "settings/saveTheme",
      deleteTheme: "settings/deleteTheme",
    }),
    isSavedTheme(themeId) {
      return this.savedThemes.some((t) => t.id === themeId);
    },
    getThemePreviewStyle(colors) {
      return {
        background: colors.pageBackground,
      };
    },
    handleIsMobile() {
      return document.body.getBoundingClientRect().width - 1 < 992;
    },
    handleOpenTheme() {
      this.drawerVisible = true;
    },
    initDarkMode() {
      const html = document.documentElement;
      if (this.darkMode) {
        html.classList.add("dark");
      } else {
        html.classList.remove("dark");
      }
    },
    initCustomColors() {
      const savedColors = localStorage.getItem("vue-admin-better-custom-colors");
      if (savedColors) {
        try {
          this.localCustomColors = JSON.parse(savedColors);
        } catch (e) {
          this.localCustomColors = { ...defaultThemeColors };
        }
      }
      this.applyCustomColors(this.localCustomColors);
    },
    handleToggleDarkMode(isDark) {
      const html = document.documentElement;
      if (isDark) {
        html.classList.add("dark");
      } else {
        html.classList.remove("dark");
      }
      this.setDarkMode(isDark);
    },
    handleSelectTheme(themeId, themeItem) {
      this.theme.name = themeId;

      if (themeItem && themeItem.colors) {
        this.localCustomColors = { ...themeItem.colors };
        this.applyCustomColors(this.localCustomColors);
      }

      if (themeItem && themeItem.isSaved) {
        this.customThemeName = themeItem.name;
      } else {
        this.customThemeName = "";
      }
    },
    handleColorChange() {
      if (this.isSavedTheme(this.theme.name)) {
        const savedTheme = this.savedThemes.find((t) => t.id === this.theme.name);
        if (savedTheme) {
          this.customThemeName = savedTheme.name;
        }
      }
      this.applyCustomColors(this.localCustomColors);
    },
    applyCustomColors(colors) {
      const html = document.documentElement;

      html.style.setProperty("--el-color-primary", colors.primary);
      html.style.setProperty("--el-color-success", colors.success);
      html.style.setProperty("--el-color-warning", colors.warning);
      html.style.setProperty("--el-color-danger", colors.danger);
      html.style.setProperty("--el-color-info", colors.info);

      html.style.setProperty("--vab-menu-background", colors.menuBackground);
      html.style.setProperty("--vab-menu-color", colors.menuColor);
      html.style.setProperty("--vab-menu-active-color", colors.menuActiveColor);
      html.style.setProperty("--vab-menu-active-background", colors.menuActiveBackground);
      html.style.setProperty("--vab-menu-hover-background", colors.menuHoverBackground);
      html.style.setProperty("--vab-header-background", colors.headerBackground);
      html.style.setProperty("--vab-page-background", colors.pageBackground);

      html.style.setProperty("--vab-text-primary", colors.textPrimary);
      html.style.setProperty("--vab-text-regular", colors.textRegular);
      html.style.setProperty("--vab-text-secondary", colors.textSecondary);
      html.style.setProperty("--vab-text-placeholder", colors.textPlaceholder);
      html.style.setProperty("--vab-border-color", colors.borderColor);

      const primaryColor = colors.primary;
      const lightColors = this.generateLightColors(primaryColor);
      lightColors.forEach((color, index) => {
        html.style.setProperty(`--el-color-primary-light-${9 - index}`, color);
      });

      const successColor = colors.success;
      const successLightColors = this.generateLightColors(successColor);
      successLightColors.forEach((color, index) => {
        html.style.setProperty(`--el-color-success-light-${9 - index}`, color);
      });
    },
    generateLightColors(hexColor) {
      const colors = [];
      const r = parseInt(hexColor.slice(1, 3), 16);
      const g = parseInt(hexColor.slice(3, 5), 16);
      const b = parseInt(hexColor.slice(5, 7), 16);

      for (let i = 1; i <= 9; i++) {
        const mixin = (255 * i) / 9;
        const newR = Math.round(r + (mixin - r) * (i / 9));
        const newG = Math.round(g + (mixin - g) * (i / 9));
        const newB = Math.round(b + (mixin - b) * (i / 9));
        colors.push(`rgb(${newR}, ${newG}, ${newB})`);
      }

      return colors;
    },
    handleSaveCurrentTheme() {
      if (this.isSavedTheme(this.theme.name)) {
        if (!this.customThemeName.trim()) {
          this.$message.warning("请输入主题名称");
          return;
        }

        const updatedTheme = {
          id: this.theme.name,
          name: this.customThemeName.trim(),
          colors: { ...this.localCustomColors },
        };

        this.saveTheme(updatedTheme);
        this.$message.success(`主题"${updatedTheme.name}"已更新`);
      } else {
        if (!this.customThemeName.trim()) {
          this.$message.warning("请输入主题名称");
          return;
        }

        const themeId = `saved_${Date.now()}`;
        const newTheme = {
          id: themeId,
          name: this.customThemeName.trim(),
          colors: { ...this.localCustomColors },
        };

        this.saveTheme(newTheme);
        this.theme.name = themeId;
        this.$message.success(`主题"${newTheme.name}"已保存`);
      }
    },
    handleSaveAsNewTheme() {
      if (!this.customThemeName.trim()) {
        this.$message.warning("请输入主题名称");
        return;
      }

      const themeId = `saved_${Date.now()}`;
      const newTheme = {
        id: themeId,
        name: this.customThemeName.trim(),
        colors: { ...this.localCustomColors },
      };

      this.saveTheme(newTheme);
      this.theme.name = themeId;
      this.$message.success(`主题"${newTheme.name}"已保存`);
    },
    handleDeleteSavedTheme(themeId) {
      this.$confirm("确定要删除这个主题吗？", "删除主题", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.deleteTheme(themeId);
          if (this.theme.name === themeId) {
            this.theme.name = "default";
            const defaultTheme = presetThemes.find((t) => t.id === "default");
            if (defaultTheme) {
              this.localCustomColors = { ...defaultTheme.colors };
              this.applyCustomColors(this.localCustomColors);
            }
          }
          this.$message.success("主题已删除");
        })
        .catch(() => {});
    },
    handleResetCustomTheme() {
      this.localCustomColors = { ...defaultThemeColors };
      this.theme.name = "default";
      this.applyCustomColors(this.localCustomColors);
      this.resetCustomColors();
      this.$message.success("已重置为默认主题");
    },
    handleSaveTheme() {
      let { name, layout, header, tabsBar } = this.theme;
      localStorage.setItem(
        "vue-admin-better-theme",
        `{
            "name":"${name}",
            "layout":"${layout}",
            "header":"${header}",
            "tabsBar":"${tabsBar}"
          }`
      );
      if (!this.handleIsMobile()) this.changeLayout(layout);
      this.changeHeader(header);
      this.changeTabsBar(tabsBar);
      document.getElementsByTagName(
        "body"
      )[0].className = `vue-admin-better-theme-${name}`;
      this.drawerVisible = false;
      this.$message.success("主题设置已保存");
    },
  },
};
</script>

<style lang="scss" scoped>
@mixin right-bar {
  position: fixed;
  right: 0;
  z-index: $base-z-index;
  width: 60px;
  min-height: 60px;
  text-align: center;
  cursor: pointer;
  background: $base-color-blue;
  border-radius: $base-border-radius;

  > div {
    padding-top: 10px;
    border-bottom: 0 !important;

    &:hover {
      opacity: 0.9;
    }

    & + div {
      border-top: 1px solid $base-color-white;
    }

    p {
      padding: 0;
      margin: 0;
      font-size: $base-font-size-small;
      line-height: 30px;
      color: $base-color-white;
    }
  }
}

.theme-setting {
  @include right-bar;

  top: calc((100vh - 110px) / 2);

  :deep() {
    svg:not(:root).svg-inline--fa {
      display: block;
      margin-right: auto;
      margin-left: auto;
      color: $base-color-white;
    }

    .svg-icon {
      display: block;
      margin-right: auto;
      margin-left: auto;
      font-size: 20px;
      color: $base-color-white;
      fill: $base-color-white;
    }
  }
}

.el-drawer__body {
  padding: 20px;
}

.el-drawer__footer {
  border-top: 1px solid #dedede;
  position: fixed;
  bottom: 0;
  width: 100%;
  padding: 10px 0 0 20px;
  height: 50px;
}

.theme-config-container {
  .config-section {
    margin-bottom: 30px;

    .section-header {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #f0f0f0;

      i {
        margin-right: 8px;
        font-size: 16px;
        color: #409eff;
      }

      span {
        font-size: 16px;
        font-weight: 600;
        color: #333;
      }
    }

    .mode-options {
      display: flex;
      gap: 16px;

      .mode-option {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
        border: 2px solid #f0f0f0;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        flex: 1;

        &:hover {
          border-color: #409eff;
          transform: translateY(-1px);
        }

        &.active {
          border-color: #409eff;
          background: rgba(64, 158, 255, 0.05);
        }

        .mode-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          margin-bottom: 12px;

          &.light-icon {
            background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
            color: #f39c12;
          }

          &.dark-icon {
            background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
            color: #f1c40f;
          }
        }

        .mode-name {
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }
      }
    }

    .theme-options {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;

      .theme-option {
        display: flex;
        flex-direction: column;
        padding: 12px;
        border: 2px solid #f0f0f0;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;

        &:hover {
          border-color: #409eff;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.1);
        }

        &.active {
          border-color: #409eff;
          background: rgba(64, 158, 255, 0.05);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
        }

        .theme-preview {
          width: 100%;
          height: 50px;
          border-radius: 4px;
          overflow: hidden;
          position: relative;
          margin-bottom: 8px;

          .preview-header {
            height: 10px;
            width: 100%;
          }

          .preview-sidebar {
            position: absolute;
            left: 0;
            top: 10px;
            width: 15px;
            height: 40px;
          }

          .preview-content {
            position: absolute;
            left: 15px;
            top: 10px;
            width: calc(100% - 15px);
            height: 40px;
          }
        }

        .theme-info {
          display: flex;
          align-items: center;
          justify-content: space-between;

          .theme-name {
            font-size: 13px;
            font-weight: 500;
            color: #333;
          }

          .delete-theme-icon {
            font-size: 14px;
            color: #999;
            cursor: pointer;
            padding: 2px;

            &:hover {
              color: #f56c6c;
            }
          }
        }
      }
    }

    .theme-name-input {
      margin-bottom: 16px;
    }

    .color-config-section {
      background: #fafafa;
      padding: 16px;
      border-radius: 8px;

      :deep(.el-tabs__header) {
        margin-bottom: 16px;
      }

      :deep(.el-tabs__nav-wrap::after) {
        display: none;
      }

      :deep(.el-tabs__item) {
        font-size: 13px;
        padding: 0 12px;
        height: 36px;
        line-height: 36px;
      }

      .color-options {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;

        .color-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: #fff;
          border-radius: 6px;
          border: 1px solid #e8e8e8;

          .color-info {
            display: flex;
            flex-direction: column;

            .color-name {
              font-size: 13px;
              font-weight: 500;
              color: #333;
              margin-bottom: 4px;
            }

            .color-value {
              font-size: 12px;
              color: #999;
              font-family: monospace;
            }
          }
        }
      }

      .color-actions {
        margin-top: 16px;
        display: flex;
        gap: 12px;
      }
    }

    .layout-options {
      display: flex;
      flex-direction: column;
      gap: 12px;

      .layout-option {
        display: flex;
        align-items: center;
        padding: 12px;
        border: 2px solid #f0f0f0;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          border-color: #409eff;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.1);
        }

        &.active {
          border-color: #409eff;
          background: rgba(64, 158, 255, 0.05);
          box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
        }

        .layout-preview {
          width: 60px;
          height: 40px;
          margin-right: 12px;
          border-radius: 4px;
          overflow: hidden;
          position: relative;

          .preview-header {
            height: 8px;
            background: #409eff;
          }

          .preview-main {
            position: absolute;
            left: 0;
            top: 8px;
            width: 100%;
            height: 32px;
            display: flex;

            .preview-sidebar {
              background: #2c3e50;
            }

            .preview-content {
              background: #ffffff;
            }
          }

          &.vertical-layout {
            .preview-header {
              height: 8px;
              background: #409eff;
            }

            .preview-sidebar {
              position: absolute;
              left: 0;
              top: 8px;
              width: 12px;
              height: 32px;
              background: #2c3e50;
            }

            .preview-content {
              position: absolute;
              left: 12px;
              top: 8px;
              width: 48px;
              height: 32px;
              background: #ffffff;
            }
          }

          &.horizontal-layout {
            .preview-main {
              .preview-sidebar {
                width: 100%;
                height: 8px;
              }
              .preview-content {
                width: 100%;
                height: 24px;
                margin-top: 8px;
              }
            }
          }
        }

        .layout-name {
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }
      }
    }

    .feature-options {
      .feature-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .feature-info {
          flex: 1;
          margin-right: 16px;

          .feature-name {
            display: block;
            font-size: 14px;
            font-weight: 500;
            color: #333;
            margin-bottom: 4px;
          }

          .feature-desc {
            display: block;
            font-size: 12px;
            color: #999;
            line-height: 1.4;
          }
        }
      }
    }
  }
}
</style>
<style lang="scss">
.el-drawer__wrapper {
  outline: none !important;

  * {
    outline: none !important;
  }
}

.vab-color-picker {
  .el-color-dropdown__link-btn {
    display: none;
  }
}

:root {
  --vab-menu-background: #3d352e;
  --vab-menu-color: hsla(0, 0%, 100%, 0.95);
  --vab-menu-active-color: #ffffff;
  --vab-menu-active-background: #409eff;
  --vab-menu-hover-background: rgba(64, 158, 255, 0.2);
  --vab-header-background: #409eff;
  --vab-page-background: #f0f2f5;
  --vab-text-primary: #303133;
  --vab-text-regular: #606266;
  --vab-text-secondary: #909399;
  --vab-text-placeholder: #c0c4cc;
  --vab-border-color: #dcdfe6;
}

html.dark {
  --vab-text-primary: #ffffff;
  --vab-text-regular: #cfd3dc;
  --vab-text-secondary: #a3a6ad;
  --vab-text-placeholder: #8d9095;
  --vab-border-color: #4c4d4f;
}
</style>
