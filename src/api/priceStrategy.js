import request from "@/utils/request";

export function getPriceStrategyList(data) {
  return request({
    url: "/priceStrategy/list",
    method: "post",
    data,
  });
}

export function getPriceStrategyDetail(data) {
  return request({
    url: "/priceStrategy/detail",
    method: "post",
    data,
  });
}

export function updatePriceStrategy(data) {
  return request({
    url: "/priceStrategy/update",
    method: "post",
    data,
  });
}

export function updateSpecialDate(data) {
  return request({
    url: "/priceStrategy/updateSpecialDate",
    method: "post",
    data,
  });
}

export function updateSeasonal(data) {
  return request({
    url: "/priceStrategy/updateSeasonal",
    method: "post",
    data,
  });
}

export function getPriceRoomTypeList() {
  return request({
    url: "/priceStrategy/roomTypeList",
    method: "post",
  });
}

export function getPriceStatusList() {
  return request({
    url: "/priceStrategy/statusList",
    method: "post",
  });
}

export function batchUpdatePriceStrategy(data) {
  return request({
    url: "/priceStrategy/batchUpdate",
    method: "post",
    data,
  });
}
