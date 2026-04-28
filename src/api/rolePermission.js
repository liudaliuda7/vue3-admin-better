import request from "@/utils/request";

export function getRoleList(data) {
  return request({
    url: "/role/list",
    method: "post",
    data,
  });
}

export function getAllRoles() {
  return request({
    url: "/role/all",
    method: "post",
  });
}

export function getRoleDetail(data) {
  return request({
    url: "/role/detail",
    method: "post",
    data,
  });
}

export function createRole(data) {
  return request({
    url: "/role/create",
    method: "post",
    data,
  });
}

export function updateRole(data) {
  return request({
    url: "/role/update",
    method: "post",
    data,
  });
}

export function deleteRole(data) {
  return request({
    url: "/role/delete",
    method: "post",
    data,
  });
}

export function assignRolePermissions(data) {
  return request({
    url: "/role/assignPermissions",
    method: "post",
    data,
  });
}

export function getUserList(data) {
  return request({
    url: "/user/list",
    method: "post",
    data,
  });
}

export function getUserDetail(data) {
  return request({
    url: "/user/detail",
    method: "post",
    data,
  });
}

export function createUser(data) {
  return request({
    url: "/user/create",
    method: "post",
    data,
  });
}

export function updateUser(data) {
  return request({
    url: "/user/update",
    method: "post",
    data,
  });
}

export function deleteUser(data) {
  return request({
    url: "/user/delete",
    method: "post",
    data,
  });
}

export function assignUserRoles(data) {
  return request({
    url: "/user/assignRoles",
    method: "post",
    data,
  });
}

export function getDepartmentList() {
  return request({
    url: "/department/list",
    method: "post",
  });
}

export function getDepartmentTree() {
  return request({
    url: "/department/tree",
    method: "post",
  });
}

export function getMenuPermissionTree() {
  return request({
    url: "/permission/menuTree",
    method: "post",
  });
}

export function getButtonPermissionList() {
  return request({
    url: "/permission/buttonList",
    method: "post",
  });
}

export function getDataScopeOptions() {
  return request({
    url: "/permission/dataScopeOptions",
    method: "post",
  });
}

export function getCurrentUserInfo(accessToken) {
  return request({
    url: "/user/current",
    method: "post",
    data: { accessToken },
  });
}
