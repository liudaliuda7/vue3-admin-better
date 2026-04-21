import request from "@/utils/request";

export function getCheckInList(data) {
  return request({
    url: "/checkIn/list",
    method: "post",
    data,
  });
}

export function getCheckInDetail(data) {
  return request({
    url: "/checkIn/detail",
    method: "post",
    data,
  });
}

export function checkIn(data) {
  return request({
    url: "/checkIn/checkIn",
    method: "post",
    data,
  });
}

export function checkOut(data) {
  return request({
    url: "/checkIn/checkOut",
    method: "post",
    data,
  });
}

export function cancelCheckIn(data) {
  return request({
    url: "/checkIn/cancel",
    method: "post",
    data,
  });
}

export function deleteCheckIn(data) {
  return request({
    url: "/checkIn/delete",
    method: "post",
    data,
  });
}

export function getCheckInStatusList() {
  return request({
    url: "/checkIn/statusList",
    method: "post",
  });
}

export function getCheckInSourceList() {
  return request({
    url: "/checkIn/sourceList",
    method: "post",
  });
}

export function getCheckInStatistics() {
  return request({
    url: "/checkIn/statistics",
    method: "post",
  });
}
