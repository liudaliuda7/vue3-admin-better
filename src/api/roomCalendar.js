import request from "@/utils/request";

export function getRoomCalendarList(data) {
  return request({
    url: "/roomCalendar/list",
    method: "post",
    data,
  });
}

export function getRoomCalendarDayDetail(data) {
  return request({
    url: "/roomCalendar/dayDetail",
    method: "post",
    data,
  });
}

export function getRoomCalendarStatistics() {
  return request({
    url: "/roomCalendar/statistics",
    method: "post",
  });
}

export function getRoomCalendarStatusList() {
  return request({
    url: "/roomCalendar/statusList",
    method: "post",
  });
}
