const Mock = require("mockjs");

const departments = [
  { id: "1", name: "总部", parentId: "0", level: 1, code: "HQ" },
  { id: "2", name: "技术部", parentId: "1", level: 2, code: "TECH" },
  { id: "3", name: "运营部", parentId: "1", level: 2, code: "OPS" },
  { id: "4", name: "客服部", parentId: "1", level: 2, code: "CS" },
  { id: "5", name: "前端组", parentId: "2", level: 3, code: "FE" },
  { id: "6", name: "后端组", parentId: "2", level: 3, code: "BE" },
];

const roles = [
  {
    id: "1",
    name: "超级管理员",
    code: "super_admin",
    description: "拥有系统所有权限",
    status: 1,
    menuPermissions: [],
    buttonPermissions: [],
    dataScope: "all",
    createTime: "2026-01-01 00:00:00",
  },
  {
    id: "2",
    name: "民宿管理员",
    code: "homestay_admin",
    description: "管理民宿相关业务",
    status: 1,
    menuPermissions: [
      "homestay",
      "roomCalendar",
      "checkIn",
      "order",
      "room",
      "roomType",
      "customer",
      "priceStrategy",
      "dailyReport",
      "refund",
      "statistics",
    ],
    buttonPermissions: [
      "homestay:view",
      "homestay:create",
      "homestay:edit",
      "homestay:delete",
      "order:view",
      "order:create",
      "order:edit",
      "order:delete",
      "order:checkIn",
      "order:checkOut",
      "refund:view",
      "refund:audit",
    ],
    dataScope: "department",
    createTime: "2026-01-01 00:00:00",
  },
  {
    id: "3",
    name: "前台接待",
    code: "reception",
    description: "负责入住退房操作",
    status: 1,
    menuPermissions: [
      "roomCalendar",
      "checkIn",
      "order",
      "room",
    ],
    buttonPermissions: [
      "homestay:view",
      "order:view",
      "order:checkIn",
      "order:checkOut",
    ],
    dataScope: "self",
    createTime: "2026-01-01 00:00:00",
  },
  {
    id: "4",
    name: "财务人员",
    code: "finance",
    description: "负责财务相关操作",
    status: 1,
    menuPermissions: [
      "dailyReport",
      "refund",
      "statistics",
    ],
    buttonPermissions: [
      "finance:view",
      "finance:confirm",
      "refund:view",
      "refund:audit",
      "statistics:view",
    ],
    dataScope: "department",
    createTime: "2026-01-01 00:00:00",
  },
];

const users = [
  {
    id: "1",
    username: "admin",
    name: "超级管理员",
    email: "admin@homestay.com",
    phone: "13800138000",
    status: 1,
    roles: ["1"],
    departmentId: "1",
    departmentName: "总部",
    avatar: "https://gcore.jsdelivr.net/gh/zxwk1998/image/avatar/avatar_1.png",
    createTime: "2026-01-01 00:00:00",
  },
  {
    id: "2",
    username: "editor",
    name: "张经理",
    email: "zhmanager@homestay.com",
    phone: "13800138001",
    status: 1,
    roles: ["2"],
    departmentId: "3",
    departmentName: "运营部",
    avatar: "https://gcore.jsdelivr.net/gh/zxwk1998/image/avatar/avatar_2.png",
    createTime: "2026-01-01 00:00:00",
  },
  {
    id: "3",
    username: "test",
    name: "李前台",
    email: "liqiantai@homestay.com",
    phone: "13800138002",
    status: 1,
    roles: ["3"],
    departmentId: "4",
    departmentName: "客服部",
    avatar: "https://gcore.jsdelivr.net/gh/zxwk1998/image/avatar/avatar_3.png",
    createTime: "2026-01-01 00:00:00",
  },
  {
    id: "4",
    username: "finance",
    name: "王财务",
    email: "wangcw@homestay.com",
    phone: "13800138003",
    status: 1,
    roles: ["4"],
    departmentId: "3",
    departmentName: "运营部",
    avatar: "https://gcore.jsdelivr.net/gh/zxwk1998/image/avatar/avatar_4.png",
    createTime: "2026-01-01 00:00:00",
  },
];

const menuPermissions = [
  {
    id: "homestay",
    name: "民宿管理",
    parentId: "0",
    type: "menu",
    icon: "home-5-fill",
    children: [
      { id: "roomCalendar", name: "房态日历", parentId: "homestay", type: "menu", icon: "calendar-fill" },
      { id: "checkIn", name: "入住管理", parentId: "homestay", type: "menu", icon: "door-open-fill" },
      { id: "order", name: "订单管理", parentId: "homestay", type: "menu", icon: "receipt-fill" },
      { id: "room", name: "房源管理", parentId: "homestay", type: "menu", icon: "building-2-fill" },
      { id: "roomType", name: "房型分类", parentId: "homestay", type: "menu", icon: "layout-grid-fill" },
      { id: "customer", name: "客户管理", parentId: "homestay", type: "menu", icon: "user-3-fill" },
      { id: "priceStrategy", name: "价格管理", parentId: "homestay", type: "menu", icon: "money-cny-circle-fill" },
      { id: "dailyReport", name: "日结报表", parentId: "homestay", type: "menu", icon: "table-fill" },
      { id: "refund", name: "退款管理", parentId: "homestay", type: "menu", icon: "refund" },
      { id: "statistics", name: "数据统计", parentId: "homestay", type: "menu", icon: "bar-chart-2-fill" },
    ],
  },
  {
    id: "system",
    name: "系统管理",
    parentId: "0",
    type: "menu",
    icon: "settings",
    children: [
      { id: "role", name: "角色管理", parentId: "system", type: "menu", icon: "user-settings" },
      { id: "user", name: "用户管理", parentId: "system", type: "menu", icon: "user-3" },
      { id: "department", name: "部门管理", parentId: "system", type: "menu", icon: "office-building" },
      { id: "permission", name: "权限管理", parentId: "system", type: "menu", icon: "lock" },
    ],
  },
];

const buttonPermissions = [
  { id: "homestay:view", name: "查看民宿", parentId: "homestay", type: "button" },
  { id: "homestay:create", name: "新增民宿", parentId: "homestay", type: "button" },
  { id: "homestay:edit", name: "编辑民宿", parentId: "homestay", type: "button" },
  { id: "homestay:delete", name: "删除民宿", parentId: "homestay", type: "button" },
  { id: "order:view", name: "查看订单", parentId: "order", type: "button" },
  { id: "order:create", name: "新增订单", parentId: "order", type: "button" },
  { id: "order:edit", name: "编辑订单", parentId: "order", type: "button" },
  { id: "order:delete", name: "删除订单", parentId: "order", type: "button" },
  { id: "order:checkIn", name: "办理入住", parentId: "order", type: "button" },
  { id: "order:checkOut", name: "办理退房", parentId: "order", type: "button" },
  { id: "finance:view", name: "查看财务", parentId: "dailyReport", type: "button" },
  { id: "finance:confirm", name: "确认日结", parentId: "dailyReport", type: "button" },
  { id: "refund:view", name: "查看退款", parentId: "refund", type: "button" },
  { id: "refund:audit", name: "审核退款", parentId: "refund", type: "button" },
  { id: "statistics:view", name: "查看统计", parentId: "statistics", type: "button" },
  { id: "role:view", name: "查看角色", parentId: "role", type: "button" },
  { id: "role:create", name: "新增角色", parentId: "role", type: "button" },
  { id: "role:edit", name: "编辑角色", parentId: "role", type: "button" },
  { id: "role:delete", name: "删除角色", parentId: "role", type: "button" },
  { id: "role:assign", name: "分配权限", parentId: "role", type: "button" },
  { id: "user:view", name: "查看用户", parentId: "user", type: "button" },
  { id: "user:create", name: "新增用户", parentId: "user", type: "button" },
  { id: "user:edit", name: "编辑用户", parentId: "user", type: "button" },
  { id: "user:delete", name: "删除用户", parentId: "user", type: "button" },
  { id: "user:assignRole", name: "分配角色", parentId: "user", type: "button" },
];

const dataScopeOptions = [
  { value: "all", label: "全部数据", description: "可查看所有数据" },
  { value: "department", label: "本部门数据", description: "仅可查看本部门数据" },
  { value: "departmentWithChildren", label: "本部门及下级数据", description: "可查看本部门及下级部门数据" },
  { value: "self", label: "仅本人数据", description: "仅可查看本人创建的数据" },
  { value: "custom", label: "自定义数据权限", description: "自定义数据权限范围" },
];

let roleList = [...roles];
let userList = [...users];

module.exports = [
  {
    url: "/role/list",
    type: "post",
    response(config) {
      const { pageNo = 1, pageSize = 10, name, status } = config.body;
      let filteredList = roleList;
      if (name) {
        filteredList = filteredList.filter((r) => r.name.includes(name) || r.code.includes(name));
      }
      if (status !== undefined && status !== "") {
        filteredList = filteredList.filter((r) => r.status === status);
      }
      const start = (pageNo - 1) * pageSize;
      const end = start + pageSize;
      const pageList = filteredList.slice(start, end);
      return {
        code: 200,
        msg: "success",
        data: pageList,
        totalCount: filteredList.length,
      };
    },
  },
  {
    url: "/role/all",
    type: "post",
    response() {
      return {
        code: 200,
        msg: "success",
        data: roleList.filter((r) => r.status === 1),
      };
    },
  },
  {
    url: "/role/detail",
    type: "post",
    response(config) {
      const { id } = config.body;
      const role = roleList.find((r) => r.id === id);
      if (!role) {
        return { code: 500, msg: "角色不存在" };
      }
      return {
        code: 200,
        msg: "success",
        data: role,
      };
    },
  },
  {
    url: "/role/create",
    type: "post",
    response(config) {
      const { name, code, description, status } = config.body;
      const exist = roleList.find((r) => r.code === code);
      if (exist) {
        return { code: 500, msg: "角色编码已存在" };
      }
      const newRole = {
        id: String(roleList.length + 1),
        name,
        code,
        description,
        status: status ?? 1,
        menuPermissions: [],
        buttonPermissions: [],
        dataScope: "self",
        createTime: new Date().toLocaleString("zh-CN"),
      };
      roleList.push(newRole);
      return {
        code: 200,
        msg: "创建成功",
        data: newRole,
      };
    },
  },
  {
    url: "/role/update",
    type: "post",
    response(config) {
      const { id, name, description, status } = config.body;
      const index = roleList.findIndex((r) => r.id === id);
      if (index === -1) {
        return { code: 500, msg: "角色不存在" };
      }
      roleList[index] = {
        ...roleList[index],
        name,
        description,
        status,
      };
      return {
        code: 200,
        msg: "更新成功",
        data: roleList[index],
      };
    },
  },
  {
    url: "/role/delete",
    type: "post",
    response(config) {
      const { id } = config.body;
      if (id === "1") {
        return { code: 500, msg: "超级管理员角色不可删除" };
      }
      const hasUser = userList.some((u) => u.roles.includes(id));
      if (hasUser) {
        return { code: 500, msg: "该角色已分配给用户，无法删除" };
      }
      const index = roleList.findIndex((r) => r.id === id);
      if (index === -1) {
        return { code: 500, msg: "角色不存在" };
      }
      roleList.splice(index, 1);
      return {
        code: 200,
        msg: "删除成功",
      };
    },
  },
  {
    url: "/role/assignPermissions",
    type: "post",
    response(config) {
      const { id, menuPermissions, buttonPermissions, dataScope } = config.body;
      const index = roleList.findIndex((r) => r.id === id);
      if (index === -1) {
        return { code: 500, msg: "角色不存在" };
      }
      roleList[index] = {
        ...roleList[index],
        menuPermissions: menuPermissions || [],
        buttonPermissions: buttonPermissions || [],
        dataScope: dataScope || "self",
      };
      return {
        code: 200,
        msg: "权限分配成功",
      };
    },
  },
  {
    url: "/user/list",
    type: "post",
    response(config) {
      const { pageNo = 1, pageSize = 10, username, name, status, departmentId } = config.body;
      let filteredList = userList;
      if (username) {
        filteredList = filteredList.filter((u) => u.username.includes(username));
      }
      if (name) {
        filteredList = filteredList.filter((u) => u.name.includes(name));
      }
      if (status !== undefined && status !== "") {
        filteredList = filteredList.filter((u) => u.status === status);
      }
      if (departmentId) {
        filteredList = filteredList.filter((u) => u.departmentId === departmentId);
      }
      const start = (pageNo - 1) * pageSize;
      const end = start + pageSize;
      const pageList = filteredList.slice(start, end).map((user) => ({
        ...user,
        roles: user.roles
          .map((roleId) => roleList.find((r) => r.id === roleId))
          .filter((r) => r)
          .map((r) => ({ id: r.id, name: r.name, code: r.code })),
      }));
      return {
        code: 200,
        msg: "success",
        data: pageList,
        totalCount: filteredList.length,
      };
    },
  },
  {
    url: "/user/detail",
    type: "post",
    response(config) {
      const { id } = config.body;
      const user = userList.find((u) => u.id === id);
      if (!user) {
        return { code: 500, msg: "用户不存在" };
      }
      return {
        code: 200,
        msg: "success",
        data: user,
      };
    },
  },
  {
    url: "/user/create",
    type: "post",
    response(config) {
      const { username, name, email, phone, departmentId, departmentName, roles, status } = config.body;
      const exist = userList.find((u) => u.username === username);
      if (exist) {
        return { code: 500, msg: "用户名已存在" };
      }
      const newUser = {
        id: String(userList.length + 1),
        username,
        name,
        email,
        phone,
        departmentId,
        departmentName,
        roles: roles || [],
        status: status ?? 1,
        avatar: "https://gcore.jsdelivr.net/gh/zxwk1998/image/avatar/avatar_1.png",
        createTime: new Date().toLocaleString("zh-CN"),
      };
      userList.push(newUser);
      return {
        code: 200,
        msg: "创建成功",
        data: newUser,
      };
    },
  },
  {
    url: "/user/update",
    type: "post",
    response(config) {
      const { id, name, email, phone, departmentId, departmentName, roles, status } = config.body;
      const index = userList.findIndex((u) => u.id === id);
      if (index === -1) {
        return { code: 500, msg: "用户不存在" };
      }
      userList[index] = {
        ...userList[index],
        name,
        email,
        phone,
        departmentId,
        departmentName,
        roles: roles || userList[index].roles,
        status,
      };
      return {
        code: 200,
        msg: "更新成功",
        data: userList[index],
      };
    },
  },
  {
    url: "/user/delete",
    type: "post",
    response(config) {
      const { id } = config.body;
      if (id === "1") {
        return { code: 500, msg: "超级管理员用户不可删除" };
      }
      const index = userList.findIndex((u) => u.id === id);
      if (index === -1) {
        return { code: 500, msg: "用户不存在" };
      }
      userList.splice(index, 1);
      return {
        code: 200,
        msg: "删除成功",
      };
    },
  },
  {
    url: "/user/assignRoles",
    type: "post",
    response(config) {
      const { id, roles } = config.body;
      const index = userList.findIndex((u) => u.id === id);
      if (index === -1) {
        return { code: 500, msg: "用户不存在" };
      }
      userList[index].roles = roles || [];
      return {
        code: 200,
        msg: "角色分配成功",
      };
    },
  },
  {
    url: "/department/list",
    type: "post",
    response() {
      return {
        code: 200,
        msg: "success",
        data: departments,
      };
    },
  },
  {
    url: "/department/tree",
    type: "post",
    response() {
      const buildTree = (parentId) => {
        return departments
          .filter((d) => d.parentId === parentId)
          .map((d) => ({
            ...d,
            children: buildTree(d.id),
          }));
      };
      return {
        code: 200,
        msg: "success",
        data: buildTree("0"),
      };
    },
  },
  {
    url: "/permission/menuTree",
    type: "post",
    response() {
      return {
        code: 200,
        msg: "success",
        data: menuPermissions,
      };
    },
  },
  {
    url: "/permission/buttonList",
    type: "post",
    response() {
      return {
        code: 200,
        msg: "success",
        data: buttonPermissions,
      };
    },
  },
  {
    url: "/permission/dataScopeOptions",
    type: "post",
    response() {
      return {
        code: 200,
        msg: "success",
        data: dataScopeOptions,
      };
    },
  },
  {
    url: "/user/current",
    type: "post",
    response(config) {
      const { accessToken } = config.body;
      let user = null;
      if ("admin-accessToken" === accessToken) {
        user = userList.find((u) => u.username === "admin");
      } else if ("editor-accessToken" === accessToken) {
        user = userList.find((u) => u.username === "editor");
      } else if ("test-accessToken" === accessToken) {
        user = userList.find((u) => u.username === "test");
      }
      if (!user) {
        return { code: 500, msg: "用户不存在" };
      }
      const userRoles = roleList.filter((r) => user.roles.includes(r.id));
      const allMenuPermissions = [...new Set(userRoles.flatMap((r) => r.menuPermissions))];
      const allButtonPermissions = [...new Set(userRoles.flatMap((r) => r.buttonPermissions))];
      const dataScopes = userRoles.map((r) => r.dataScope);
      const maxDataScope = dataScopes.includes("all")
        ? "all"
        : dataScopes.includes("departmentWithChildren")
        ? "departmentWithChildren"
        : dataScopes.includes("department")
        ? "department"
        : "self";
      return {
        code: 200,
        msg: "success",
        data: {
          ...user,
          roles: userRoles,
          menuPermissions: allMenuPermissions,
          buttonPermissions: allButtonPermissions,
          dataScope: maxDataScope,
        },
      };
    },
  },
];
