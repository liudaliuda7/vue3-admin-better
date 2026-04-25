<template>
  <div class="dashboard-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :lg="6" :md="6" :sm="12" :xl="6" :xs="24" v-for="(stat, index) in todayStatsList" :key="index">
        <el-card class="stat-card" shadow="never">
          <div class="stat-content">
            <div class="stat-icon-wrapper" :style="{ background: stat.color }">
              <el-icon :size="28" style="color: #fff">
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ stat.title }}</div>
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-growth" :class="stat.growth >= 0 ? 'growth-up' : 'growth-down'">
                <el-icon>
                  <component :is="stat.growth >= 0 ? 'ArrowUp' : 'ArrowDown'" />
                </el-icon>
                <span>{{ Math.abs(stat.growth) }}%</span>
                <span class="growth-label">较昨日</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :lg="6" :md="6" :sm="12" :xl="6" :xs="24" v-for="item in quickAccessList" :key="item.id">
        <el-card class="quick-card" shadow="never" @click="handleQuickAccess(item)">
          <div class="quick-content">
            <div class="quick-icon-wrapper" :style="{ background: item.color }">
              <el-icon :size="28" style="color: #fff">
                <component :is="getIconComponent(item.icon)" />
              </el-icon>
            </div>
            <div class="quick-info">
              <div class="quick-title">{{ item.title }}</div>
              <div class="quick-desc">{{ item.description }}</div>
            </div>
            <div class="quick-arrow">
              <el-icon size="18" style="color: #c0c4cc">
                <ArrowRight />
              </el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :lg="16" :md="16" :sm="24" :xl="16" :xs="24">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">收入趋势</span>
              <span class="chart-subtitle">近7天收入趋势</span>
            </div>
          </template>
          <div class="chart-content">
            <vab-chart autoresize :option="revenueTrendOption" />
          </div>
        </el-card>
      </el-col>
      <el-col :lg="8" :md="8" :sm="24" :xl="8" :xs="24">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">房型占比</span>
              <span class="chart-subtitle">各房型订单占比</span>
            </div>
          </template>
          <div class="chart-content">
            <vab-chart autoresize :option="roomTypeOption" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :lg="12" :md="12" :sm="24" :xl="12" :xs="24">
        <el-card shadow="never" class="table-card">
          <template #header>
            <div class="table-header">
              <span class="table-title">今日订单</span>
              <el-tag type="primary" size="small">{{ orderList.length }}条</el-tag>
            </div>
          </template>
          <el-table :data="orderList" style="width: 100%" stripe max-height="300">
            <el-table-column prop="orderNo" label="订单号" width="150">
              <template #default="{ row }">
                <span class="order-no">{{ row.orderNo }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="customerName" label="客户" width="90" />
            <el-table-column prop="roomTypeName" label="房型" width="90">
              <template #default="{ row }">
                <el-tag size="small" type="info">{{ row.roomTypeName }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="totalAmount" label="金额" width="100">
              <template #default="{ row }">
                <span class="amount-text">¥{{ row.totalAmount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="statusName" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="getOrderStatusType(row.status)" size="small">
                  {{ row.statusName }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :lg="12" :md="12" :sm="24" :xl="12" :xs="24">
        <el-card shadow="never" class="table-card">
          <template #header>
            <div class="table-header">
              <span class="table-title">今日入住</span>
              <el-tag type="success" size="small">{{ checkInList.length }}条</el-tag>
            </div>
          </template>
          <el-table :data="checkInList" style="width: 100%" stripe max-height="300">
            <el-table-column prop="roomNo" label="房间号" width="90">
              <template #default="{ row }">
                <span class="room-no">{{ row.roomNo }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="customerName" label="客户" width="90" />
            <el-table-column prop="phone" label="手机号" width="120" />
            <el-table-column prop="checkInDate" label="入住日期" width="110" />
            <el-table-column prop="statusName" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="getCheckInStatusType(row.status)" size="small">
                  {{ row.statusName }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import VabChart from "@/plugins/echarts";
import {
  getStatisticsOverview,
  getRevenueTrend,
  getRoomTypeDistribution,
} from "@/api/statistics";
import { getOrderList } from "@/api/order";
import { getCheckInList } from "@/api/checkIn";
import {
  Document,
  Checked,
  User,
  Money,
  ArrowUp,
  ArrowDown,
  ArrowRight,
} from "@element-plus/icons-vue";
import { faToElIcon } from "@/utils/vab";

export default {
  name: "Dashboard",
  components: {
    VabChart,
    Document,
    Checked,
    User,
    Money,
    ArrowUp,
    ArrowDown,
    ArrowRight,
  },
  data() {
    return {
      loading: false,
      overview: {},
      revenueTrend: [],
      roomTypeDistribution: [],
      orderList: [],
      checkInList: [],
      quickAccessList: [
        {
          id: 1,
          title: "房态日历",
          description: "查看和管理房态",
          icon: "calendar-fill",
          color: "linear-gradient(135deg, #8b7355 0%, #a08060 100%)",
          path: "/homestay/roomCalendar",
        },
        {
          id: 2,
          title: "入住管理",
          description: "办理入住/退房",
          icon: "door-open-fill",
          color: "linear-gradient(135deg, #67c23a 0%, #85ce61 100%)",
          path: "/homestay/checkIn",
        },
        {
          id: 3,
          title: "订单管理",
          description: "查看和管理订单",
          icon: "receipt-fill",
          color: "linear-gradient(135deg, #409eff 0%, #66b1ff 100%)",
          path: "/homestay/order",
        },
        {
          id: 4,
          title: "客户管理",
          description: "客户信息查询",
          icon: "user-3-fill",
          color: "linear-gradient(135deg, #e6a23c 0%, #ebb563 100%)",
          path: "/homestay/customer",
        },
      ],
    };
  },
  computed: {
    todayStatsList() {
      const totalRevenue = this.overview.totalRevenue || 0;
      const occupancyRate = this.overview.occupancyRate || 0;
      const totalOrders = this.overview.totalOrders || 0;
      const totalCustomers = (this.overview.newCustomers || 0) + (this.overview.repeatCustomers || 0);

      return [
        {
          title: "今日订单",
          value: totalOrders,
          growth: 12.5,
          icon: "Document",
          color: "linear-gradient(135deg, #8b7355 0%, #a08060 100%)",
        },
        {
          title: "入住率",
          value: `${occupancyRate}%`,
          growth: 5.2,
          icon: "Checked",
          color: "linear-gradient(135deg, #67c23a 0%, #85ce61 100%)",
        },
        {
          title: "总客户数",
          value: totalCustomers,
          growth: 8.3,
          icon: "User",
          color: "linear-gradient(135deg, #409eff 0%, #66b1ff 100%)",
        },
        {
          title: "总收入",
          value: `¥${this.formatMoney(totalRevenue)}`,
          growth: 15.8,
          icon: "Money",
          color: "linear-gradient(135deg, #e6a23c 0%, #ebb563 100%)",
        },
      ];
    },
    revenueTrendOption() {
      const dates = this.revenueTrend.map((item) => item.monthName || item.month);
      const revenues = this.revenueTrend.map((item) => item.revenue || item.totalRevenue);
      const orders = this.revenueTrend.map((item) => item.orderCount);

      return {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
          },
          formatter: (params) => {
            let result = params[0].name + "<br/>";
            params.forEach((param) => {
              if (param.seriesName === "收入") {
                result += `${param.marker}${param.seriesName}: ¥${this.formatMoney(param.value)}<br/>`;
              } else {
                result += `${param.marker}${param.seriesName}: ${param.value}单<br/>`;
              }
            });
            return result;
          },
        },
        legend: {
          data: ["收入", "订单数"],
          top: 0,
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
          top: 35,
        },
        xAxis: [
          {
            type: "category",
            data: dates.length > 0 ? dates : ["1月", "2月", "3月", "4月", "5月", "6月", "7月"],
            axisPointer: {
              type: "shadow",
            },
            axisLine: {
              lineStyle: {
                color: "#E4E7ED",
              },
            },
            axisLabel: {
              color: "#909399",
              fontSize: 12,
            },
          },
        ],
        yAxis: [
          {
            type: "value",
            name: "收入",
            axisLabel: {
              color: "#909399",
              fontSize: 11,
              formatter: (value) => {
                if (value >= 10000) {
                  return (value / 10000).toFixed(0) + "w";
                }
                return value;
              },
            },
            splitLine: {
              lineStyle: {
                color: "#F5F7FA",
                type: "dashed",
              },
            },
          },
          {
            type: "value",
            name: "订单数",
            axisLabel: {
              color: "#909399",
              fontSize: 11,
            },
            splitLine: {
              show: false,
            },
          },
        ],
        series: [
          {
            name: "收入",
            type: "line",
            smooth: true,
            data: revenues.length > 0 ? revenues : [12000, 25000, 18000, 32000, 28000, 45000, 38000],
            lineStyle: {
              color: "#8b7355",
              width: 3,
            },
            itemStyle: {
              color: "#8b7355",
            },
            areaStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: "rgba(139, 115, 85, 0.3)" },
                  { offset: 1, color: "rgba(139, 115, 85, 0.05)" },
                ],
              },
            },
          },
          {
            name: "订单数",
            type: "line",
            yAxisIndex: 1,
            smooth: true,
            data: orders.length > 0 ? orders : [8, 15, 12, 22, 18, 28, 25],
            lineStyle: {
              color: "#67c23a",
              width: 2,
            },
            itemStyle: {
              color: "#67c23a",
            },
          },
        ],
      };
    },
    roomTypeOption() {
      const data = this.roomTypeDistribution.length > 0
        ? this.roomTypeDistribution
        : [
            { name: "大床房", value: 25 },
            { name: "双床房", value: 20 },
            { name: "家庭套房", value: 15 },
            { name: "豪华套房", value: 8 },
            { name: "主题房", value: 12 },
          ];

      const colorMap = {
        "大床房": "#8b7355",
        "双床房": "#d4c2a9",
        "家庭套房": "#a08060",
        "豪华套房": "#6b5a48",
        "主题房": "#b09070",
      };

      return {
        tooltip: {
          trigger: "item",
          formatter: "{b}: {c}单 ({d}%)",
        },
        legend: {
          type: "scroll",
          orient: "vertical",
          right: "3%",
          top: "center",
        },
        series: [
          {
            name: "房型占比",
            type: "pie",
            radius: ["40%", "70%"],
            center: ["35%", "50%"],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: "#fff",
              borderWidth: 2,
            },
            label: {
              show: false,
              position: "center",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: "bold",
              },
            },
            labelLine: {
              show: false,
            },
            data: data.map((item) => ({
              name: item.name,
              value: item.value || item.count || item.ratio * 100,
              itemStyle: {
                color: colorMap[item.name] || "#8b7355",
              },
            })),
          },
        ],
      };
    },
  },
  created() {
    this.loadData();
  },
  methods: {
    async loadData() {
      this.loading = true;
      try {
        const [overviewRes, revenueRes, roomTypeRes, orderRes, checkInRes] = await Promise.all([
          getStatisticsOverview(),
          getRevenueTrend({ days: 7 }),
          getRoomTypeDistribution({ type: "order" }),
          getOrderList({ pageNum: 1, pageSize: 5 }),
          getCheckInList({ pageNum: 1, pageSize: 5 }),
        ]);

        if (overviewRes.code === 200) {
          this.overview = overviewRes.data;
        }
        if (revenueRes.code === 200) {
          this.revenueTrend = revenueRes.data.list || [];
        }
        if (roomTypeRes.code === 200) {
          this.roomTypeDistribution = roomTypeRes.data.list || [];
        }
        if (orderRes.code === 200) {
          this.orderList = orderRes.data.list || [];
        }
        if (checkInRes.code === 200) {
          this.checkInList = checkInRes.data.list || [];
        }
      } catch (error) {
        console.error("加载数据失败:", error);
      } finally {
        this.loading = false;
      }
    },
    formatMoney(value) {
      if (!value) return "0.00";
      return Number(value).toLocaleString("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },
    getOrderStatusType(status) {
      const statusMap = {
        0: "info",
        1: "warning",
        2: "primary",
        3: "success",
        4: "danger",
        5: "info",
      };
      return statusMap[status] || "info";
    },
    getCheckInStatusType(status) {
      const statusMap = {
        0: "warning",
        1: "primary",
        2: "success",
        3: "info",
        4: "danger",
      };
      return statusMap[status] || "info";
    },
    handleQuickAccess(item) {
      if (item.path) {
        this.$router.push(item.path);
      }
    },
    getIconComponent(iconName) {
      return faToElIcon(iconName);
    },
  },
};
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 0 !important;
  margin: 0 !important;
  background: #f5f7f8 !important;

  .stat-card {
    background: #ffffff;
    border-radius: 8px;
    overflow: hidden;

    :deep(.el-card__body) {
      padding: 20px;
    }

    .stat-content {
      display: flex;
      align-items: center;
    }

    .stat-icon-wrapper {
      width: 64px;
      height: 64px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .stat-info {
      flex: 1;

      .stat-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 4px;
      }

      .stat-value {
        font-size: 26px;
        font-weight: 700;
        color: #303133;
        margin-bottom: 6px;
      }

      .stat-growth {
        display: flex;
        align-items: center;
        font-size: 13px;

        .el-icon {
          margin-right: 4px;
        }

        &.growth-up {
          color: #f56c6c;
        }

        &.growth-down {
          color: #67c23a;
        }

        .growth-label {
          color: #909399;
          margin-left: 4px;
        }
      }
    }
  }

  .quick-card {
    cursor: pointer;
    transition: all 0.3s ease;
    background: #ffffff;
    border-radius: 8px;

    &:hover {
      box-shadow: 0 4px 16px rgba(139, 115, 85, 0.15);
      transform: translateY(-2px);
    }

    :deep(.el-card__body) {
      padding: 18px 20px;
    }

    .quick-content {
      display: flex;
      align-items: center;
    }

    .quick-icon-wrapper {
      width: 50px;
      height: 50px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 14px;
    }

    .quick-info {
      flex: 1;

      .quick-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 4px;
      }

      .quick-desc {
        font-size: 13px;
        color: #909399;
      }
    }

    .quick-arrow {
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    &:hover .quick-arrow {
      opacity: 1;
    }
  }

  .chart-card {
    background: #ffffff;
    border-radius: 8px;

    .chart-header {
      display: flex;
      align-items: center;

      .chart-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
      }

      .chart-subtitle {
        font-size: 13px;
        color: #909399;
        margin-left: 10px;
      }
    }

    :deep(.el-card__body) {
      padding: 0 20px 20px;
    }

    .chart-content {
      height: 280px;

      :deep(.echarts) {
        width: 100%;
        height: 100%;
      }
    }
  }

  .table-card {
    background: #ffffff;
    border-radius: 8px;

    .table-header {
      display: flex;
      align-items: center;

      .table-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-right: 10px;
      }
    }

    .order-no,
    .room-no {
      color: #409eff;
      font-family: monospace;
      font-weight: 500;
    }

    .amount-text {
      color: #fa541c;
      font-weight: 600;
    }
  }
}
</style>
