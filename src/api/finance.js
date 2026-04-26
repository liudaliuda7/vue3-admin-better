import request from "@/utils/request";

export function getDailyReportList(data) {
  return request({
    url: "/finance/dailyReportList",
    method: "post",
    data,
  });
}

export function getDailyReportDetail(data) {
  return request({
    url: "/finance/dailyReportDetail",
    method: "post",
    data,
  });
}

export function confirmDailyReport(data) {
  return request({
    url: "/finance/confirmDailyReport",
    method: "post",
    data,
  });
}

export function getRefundList(data) {
  return request({
    url: "/finance/refundList",
    method: "post",
    data,
  });
}

export function getRefundDetail(data) {
  return request({
    url: "/finance/refundDetail",
    method: "post",
    data,
  });
}

export function auditRefund(data) {
  return request({
    url: "/finance/auditRefund",
    method: "post",
    data,
  });
}

export function getRevenueStats(data) {
  return request({
    url: "/finance/revenueStats",
    method: "post",
    data,
  });
}

export function getPaymentMethodDistribution(data) {
  return request({
    url: "/finance/paymentMethodDistribution",
    method: "post",
    data,
  });
}

export function getFinanceOverview(data) {
  return request({
    url: "/finance/financeOverview",
    method: "post",
    data,
  });
}

export function getRoomTypeRevenue(data) {
  return request({
    url: "/finance/roomTypeRevenue",
    method: "post",
    data,
  });
}
