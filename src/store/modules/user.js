/**
 * @author https://github.com/zxwk1998/vue-admin-better （不想保留author可删除）
 * @description 登录、获取用户信息、退出登录、清除accessToken逻辑，不建议修改
 */

import { getUserInfo, login, logout } from "@/api/user";
import { getCurrentUserInfo } from "@/api/rolePermission";
import {
  getAccessToken,
  removeAccessToken,
  setAccessToken,
} from "@/utils/accessToken";
import { resetRouter } from "@/router";
import { title, tokenName } from "@/config";
import { ElMessage } from "element-plus";

const state = () => ({
  accessToken: getAccessToken(),
  username: "",
  name: "",
  avatar: "",
  email: "",
  phone: "",
  departmentId: "",
  departmentName: "",
  roles: [],
  permissions: [],
  menuPermissions: [],
  buttonPermissions: [],
  dataScope: "self",
});
const getters = {
  accessToken: (state) => state.accessToken,
  username: (state) => state.username,
  name: (state) => state.name,
  avatar: (state) => state.avatar,
  email: (state) => state.email,
  phone: (state) => state.phone,
  departmentId: (state) => state.departmentId,
  departmentName: (state) => state.departmentName,
  roles: (state) => state.roles,
  permissions: (state) => state.permissions,
  menuPermissions: (state) => state.menuPermissions,
  buttonPermissions: (state) => state.buttonPermissions,
  dataScope: (state) => state.dataScope,
};
const mutations = {
  setAccessToken(state, accessToken) {
    state.accessToken = accessToken;
    setAccessToken(accessToken);
  },
  setUsername(state, username) {
    state.username = username;
  },
  setName(state, name) {
    state.name = name;
  },
  setAvatar(state, avatar) {
    state.avatar = avatar;
  },
  setEmail(state, email) {
    state.email = email;
  },
  setPhone(state, phone) {
    state.phone = phone;
  },
  setDepartmentId(state, departmentId) {
    state.departmentId = departmentId;
  },
  setDepartmentName(state, departmentName) {
    state.departmentName = departmentName;
  },
  setRoles(state, roles) {
    state.roles = roles;
  },
  setPermissions(state, permissions) {
    state.permissions = permissions;
  },
  setMenuPermissions(state, menuPermissions) {
    state.menuPermissions = menuPermissions;
  },
  setButtonPermissions(state, buttonPermissions) {
    state.buttonPermissions = buttonPermissions;
  },
  setDataScope(state, dataScope) {
    state.dataScope = dataScope;
  },
};
const actions = {
  setPermissions({ commit }, permissions) {
    commit("setPermissions", permissions);
  },
  async login({ commit }, userInfo) {
    const { data } = await login(userInfo);
    const accessToken = data[tokenName];
    if (accessToken) {
      commit("setAccessToken", accessToken);
      const hour = new Date().getHours();
      const thisTime =
        hour < 8
          ? "早上好"
          : hour <= 11
          ? "上午好"
          : hour <= 13
          ? "中午好"
          : hour < 18
          ? "下午好"
          : "晚上好";
      ElMessage.success(`欢迎登录${title}，${thisTime}！`);
    } else {
      ElMessage.error(`登录接口异常，未正确返回${tokenName}...`);
    }
  },
  async getUserInfo({ commit, state }) {
    try {
      const userRes = await getCurrentUserInfo(state.accessToken);
      if (userRes.code !== 200 || !userRes.data) {
        ElMessage.error("验证失败，请重新登录...");
        return false;
      }
      const userData = userRes.data;
      const {
        permissions,
        username,
        name,
        avatar,
        email,
        phone,
        departmentId,
        departmentName,
        roles,
        menuPermissions,
        buttonPermissions,
        dataScope,
      } = userData;

      let roleCodes = roles ? roles.map((r) => r.code) : [];
      if (roleCodes.includes("super_admin")) {
        roleCodes = ["admin", "editor"];
      }

      commit("setUsername", username);
      commit("setName", name);
      commit("setAvatar", avatar);
      commit("setEmail", email || "");
      commit("setPhone", phone || "");
      commit("setDepartmentId", departmentId || "");
      commit("setDepartmentName", departmentName || "");
      commit("setRoles", roles || []);
      commit("setPermissions", roleCodes);
      commit("setMenuPermissions", menuPermissions || []);
      commit("setButtonPermissions", buttonPermissions || []);
      commit("setDataScope", dataScope || "self");

      return roleCodes;
    } catch (error) {
      console.error("获取用户信息失败:", error);
      ElMessage.error("获取用户信息失败，请重新登录");
      return false;
    }
  },
  async logout({ dispatch, state }) {
    await logout(state.accessToken);
    await dispatch("resetAccessToken");
    await resetRouter();
    location.reload();
  },
  resetAccessToken({ commit }) {
    commit("setPermissions", []);
    commit("setRoles", []);
    commit("setMenuPermissions", []);
    commit("setButtonPermissions", []);
    commit("setDataScope", "self");
    commit("setAccessToken", "");
    removeAccessToken();
  },
};
export default { state, getters, mutations, actions };
