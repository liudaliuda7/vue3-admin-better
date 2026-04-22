import request from "@/utils/request";

export function getStatisticsOverview(data) {
  return request({
    url: "/statistics/overview",
    method: "post",
    data,
  });
}

export function getRevenueTrend(data) {
  return request({
    url: "/statistics/revenueTrend",
    method: "post",
    data,
  });
}

export function getRoomTypeDistribution(data) {
  return request({
    url: "/statistics/roomTypeDistribution",
    method: "post",
    data,
  });
}

export function getMonthlyStats(data) {
  return request({
    url: "/statistics/monthlyStats",
    method: "post",
    data,
  });
}

export function getStatisticsRoomTypeList() {
  return request({
    url: "/statistics/roomTypeList",
    method: "post",
  });
}

export function getComparePeriod(data) {
  return request({
    url: "/statistics/comparePeriod",
    method: "post",
    data,
  });
}
