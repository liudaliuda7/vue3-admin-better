import request from "@/utils/request";

export function getCustomerList(data) {
  return request({
    url: "/customer/list",
    method: "post",
    data,
  });
}

export function getCustomerDetail(data) {
  return request({
    url: "/customer/detail",
    method: "post",
    data,
  });
}

export function addCustomer(data) {
  return request({
    url: "/customer/add",
    method: "post",
    data,
  });
}

export function updateCustomer(data) {
  return request({
    url: "/customer/update",
    method: "post",
    data,
  });
}

export function deleteCustomer(data) {
  return request({
    url: "/customer/delete",
    method: "post",
    data,
  });
}

export function getGenderList() {
  return request({
    url: "/customer/genderList",
    method: "post",
  });
}

export function getCustomerStatistics() {
  return request({
    url: "/customer/statistics",
    method: "post",
  });
}
