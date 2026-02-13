import request from "../utils/request";

export default {
  getTableData() {
    return request({
      url: "/home/getTableData",
      method: "get",
      //mock: true,
    });
  },
  getCountData() {
    return request({
      url: "/home/getCountData",
      method: "get",
    });
  },
  getChartData() {
    return request({
      url: "/home/getChartData",
      method: "get",
    });
  },
  getUserData(data) {
    return request({
      url: "/home/getUserData",
      method: "get",
      data,
    });
  },
  deleteUser(data) {
    return request({
      url: "/user/deleteUser",
      method: "get",
      data,
    });
  },
  createUser(data) {
    return request({
      url: "/user/createUser",
      method: "post",
      data,
    });
  },
  updateUser(data) {
    return request({
      url: "/user/updateUser",
      method: "post",
      data,
    });
  },
  getMenu(params) {
    return request({
      url: "/permission/getMenu",
      method: "post",
      data: params,
    });
  },
};
