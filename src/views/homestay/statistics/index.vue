<template>
  <div class="statistics-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="24">
        <el-card shadow="never">
          <template #header>
            <div class="filter-header">
              <span>数据筛选</span>
              <div class="filter-actions">
                <el-form :inline="true" :model="filterForm">
                  <el-form-item label="年份">
                    <el-select
                      v-model="filterForm.year"
                      placeholder="选择年份"
                      style="width: 120px"
                    >
                      <el-option
                        v-for="year in yearOptions"
                        :key="year"
                        :label="year + '年'"
                        :value="year"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="房型">
                    <el-select
                      v-model="filterForm.roomTypeId"
                      placeholder="选择房型"
                      style="width: 120px"
                    >
                      <el-option
                        v-for="item in roomTypeList"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="handleFilter">
                      <el-icon><Search /></el-icon>
                      查询
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="4">
              <div class="stat-card">
                <div class="stat-icon revenue-icon">
                  <el-icon><Money /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">¥{{ formatMoney(overview.totalRevenue) }}</div>
                  <div class="stat-label">总收入</div>
                </div>
              </div>
            </el-col>
            <el-col :span="4">
              <div class="stat-card">
                <div class="stat-icon occupancy-icon">
                  <el-icon><TrendCharts /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ overview.occupancyRate }}%</div>
                  <div class="stat-label">入住率</div>
                </div>
              </div>
            </el-col>
            <el-col :span="4">
              <div class="stat-card">
                <div class="stat-icon order-icon">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ overview.totalOrders }}</div>
                  <div class="stat-label">订单数</div>
                </div>
              </div>
            </el-col>
            <el-col :span="4">
              <div class="stat-card">
                <div class="stat-icon customer-icon">
                  <el-icon><User /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ overview.newCustomers + overview.repeatCustomers }}</div>
                  <div class="stat-label">总客户数</div>
                </div>
              </div>
            </el-col>
            <el-col :span="4">
              <div class="stat-card">
                <div class="stat-icon refund-icon">
                  <el-icon><RefreshLeft /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">¥{{ formatMoney(financeOverview.totalRefunds) }}</div>
                  <div class="stat-label">总退款金额</div>
                </div>
              </div>
            </el-col>
            <el-col :span="4">
              <div class="stat-card">
                <div class="stat-icon pending-icon">
                  <el-icon><Clock /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ financeOverview.pendingAuditCount }}</div>
                  <div class="stat-label">待审核退款</div>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <span class="chart-title">收入趋势（折线图）</span>
          </template>
          <div ref="revenueChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <span class="chart-title">支付方式分布（环形图）</span>
          </template>
          <div ref="paymentChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <span class="chart-title">房型占比（饼图）</span>
          </template>
          <div ref="distributionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <span class="chart-title">月度统计（柱状图）</span>
          </template>
          <div ref="monthlyChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="24">
        <el-card shadow="never">
          <template #header>
            <span class="chart-title">月度统计明细</span>
          </template>
          <el-table :data="monthlyStats" style="width: 100%" stripe>
            <el-table-column prop="monthName" label="月份" width="100" />
            <el-table-column prop="occupancyRate" label="入住率" width="120">
              <template #default="{ row }">
                <el-tag
                  :type="row.occupancyRate >= 80 ? 'success' : row.occupancyRate >= 60 ? 'warning' : 'info'"
                  size="small"
                >
                  {{ row.occupancyRate }}%
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="avgPrice" label="平均房价" width="120">
              <template #default="{ row }">
                <span class="price-text">¥{{ row.avgPrice }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="totalNights" label="总间夜" width="100" />
            <el-table-column prop="revenue" label="收入" width="150">
              <template #default="{ row }">
                <span class="revenue-text">¥{{ formatMoney(row.revenue) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="newCustomers" label="新客户" width="100" />
            <el-table-column prop="repeatCustomers" label="老客户" width="100" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card shadow="never">
          <template #header>
            <span class="chart-title">支付方式统计明细</span>
          </template>
          <el-table :data="paymentDistribution" style="width: 100%" stripe>
            <el-table-column prop="name" label="支付方式" width="200" />
            <el-table-column prop="count" label="交易笔数" width="150" />
            <el-table-column prop="value" label="交易金额" width="200">
              <template #default="{ row }">
                <span class="revenue-text">¥{{ formatMoney(row.value) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="percent" label="占比" width="300">
              <template #default="{ row }">
                <el-progress :percentage="row.percent" :stroke-width="20" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { Search, Money, TrendCharts, Document, User, RefreshLeft, Clock } from "@element-plus/icons-vue";
import * as echarts from "echarts";
import {
  getStatisticsOverview,
  getRevenueTrend,
  getRoomTypeDistribution,
  getMonthlyStats,
  getStatisticsRoomTypeList,
} from "@/api/statistics";
import {
  getFinanceOverview,
  getPaymentMethodDistribution,
} from "@/api/finance";

export default {
  name: "Statistics",
  components: {
    Search,
    Money,
    TrendCharts,
    Document,
    User,
    RefreshLeft,
    Clock,
  },
  data() {
    return {
      loading: false,
      roomTypeList: [],
      yearOptions: [2024, 2025, 2026, 2027],
      filterForm: {
        year: new Date().getFullYear(),
        roomTypeId: "",
      },
      overview: {
        totalRooms: 0,
        occupancyRate: 0,
        avgDailyRate: 0,
        revenuePerAvailableRoom: 0,
        totalRevenue: 0,
        totalOrders: 0,
        totalNights: 0,
        avgStayNights: 0,
        newCustomers: 0,
        repeatCustomers: 0,
        vipCustomers: 0,
      },
      financeOverview: {
        totalRefunds: 0,
        refundCount: 0,
        pendingAuditCount: 0,
      },
      revenueTrend: [],
      roomTypeDistribution: [],
      monthlyStats: [],
      paymentDistribution: [],
      revenueChart: null,
      distributionChart: null,
      monthlyChart: null,
      paymentChart: null,
    };
  },
  mounted() {
    this.getRoomTypeList();
    this.loadData();
  },
  beforeUnmount() {
    if (this.revenueChart) {
      this.revenueChart.dispose();
    }
    if (this.distributionChart) {
      this.distributionChart.dispose();
    }
    if (this.monthlyChart) {
      this.monthlyChart.dispose();
    }
    if (this.paymentChart) {
      this.paymentChart.dispose();
    }
  },
  methods: {
    formatMoney(value) {
      if (!value) return "0";
      return value.toLocaleString("zh-CN");
    },
    async getRoomTypeList() {
      try {
        const res = await getStatisticsRoomTypeList();
        if (res.code === 200) {
          this.roomTypeList = res.data;
        }
      } catch (error) {
        console.error("获取房型列表失败:", error);
      }
    },
    async loadData() {
      this.loading = true;
      try {
        await Promise.all([
          this.loadOverview(),
          this.loadFinanceOverview(),
          this.loadRevenueTrend(),
          this.loadRoomTypeDistribution(),
          this.loadMonthlyStats(),
          this.loadPaymentDistribution(),
        ]);
      } catch (error) {
        console.error("加载数据失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async loadOverview() {
      try {
        const res = await getStatisticsOverview({
          year: this.filterForm.year,
          month: new Date().getMonth() + 1,
        });
        if (res.code === 200) {
          this.overview = res.data;
        }
      } catch (error) {
        console.error("获取概览数据失败:", error);
      }
    },
    async loadFinanceOverview() {
      try {
        const res = await getFinanceOverview({
          year: this.filterForm.year,
          month: new Date().getMonth() + 1,
        });
        if (res.code === 200) {
          this.financeOverview = {
            totalRefunds: res.data.totalRefunds,
            refundCount: res.data.refundCount,
            pendingAuditCount: res.data.pendingAuditCount,
          };
        }
      } catch (error) {
        console.error("获取财务概览数据失败:", error);
      }
    },
    async loadPaymentDistribution() {
      try {
        const res = await getPaymentMethodDistribution({
          year: this.filterForm.year,
          month: new Date().getMonth() + 1,
        });
        if (res.code === 200) {
          this.paymentDistribution = res.data;
          this.$nextTick(() => {
            this.renderPaymentChart();
          });
        }
      } catch (error) {
        console.error("获取支付方式分布失败:", error);
      }
    },
    async loadRevenueTrend() {
      try {
        const res = await getRevenueTrend({
          year: this.filterForm.year,
          roomTypeId: this.filterForm.roomTypeId,
        });
        if (res.code === 200) {
          this.revenueTrend = res.data.list;
          this.$nextTick(() => {
            this.renderRevenueChart();
          });
        }
      } catch (error) {
        console.error("获取收入趋势失败:", error);
      }
    },
    async loadRoomTypeDistribution() {
      try {
        const res = await getRoomTypeDistribution({
          year: this.filterForm.year,
          month: new Date().getMonth() + 1,
        });
        if (res.code === 200) {
          this.roomTypeDistribution = res.data.list;
          this.$nextTick(() => {
            this.renderDistributionChart();
          });
        }
      } catch (error) {
        console.error("获取房型分布失败:", error);
      }
    },
    async loadMonthlyStats() {
      try {
        const res = await getMonthlyStats({
          year: this.filterForm.year,
          roomTypeId: this.filterForm.roomTypeId,
        });
        if (res.code === 200) {
          this.monthlyStats = res.data.list;
          this.$nextTick(() => {
            this.renderMonthlyChart();
          });
        }
      } catch (error) {
        console.error("获取月度统计失败:", error);
      }
    },
    handleFilter() {
      this.loadData();
    },
    renderRevenueChart() {
      if (!this.$refs.revenueChartRef) return;

      if (this.revenueChart) {
        this.revenueChart.dispose();
      }

      this.revenueChart = echarts.init(this.$refs.revenueChartRef);

      const option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
          },
          formatter: (params) => {
            let result = params[0].name + "<br/>";
            params.forEach((param) => {
              if (param.seriesName === "收入") {
                result += `${param.marker}${param.seriesName}: ¥${(param.value / 10000).toFixed(1)}万<br/>`;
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
          top: 40,
        },
        xAxis: [
          {
            type: "category",
            data: this.revenueTrend.map((item) => item.monthName),
            axisPointer: {
              type: "shadow",
            },
          },
        ],
        yAxis: [
          {
            type: "value",
            name: "收入",
            axisLabel: {
              formatter: "{value}",
            },
          },
          {
            type: "value",
            name: "订单数",
            axisLabel: {
              formatter: "{value}",
            },
          },
        ],
        series: [
          {
            name: "收入",
            type: "line",
            smooth: true,
            data: this.revenueTrend.map((item) => item.revenue),
            lineStyle: {
              color: "#8b7355",
              width: 3,
            },
            itemStyle: {
              color: "#8b7355",
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "rgba(139, 115, 85, 0.3)" },
                { offset: 1, color: "rgba(139, 115, 85, 0.05)" },
              ]),
            },
          },
          {
            name: "订单数",
            type: "line",
            yAxisIndex: 1,
            smooth: true,
            data: this.revenueTrend.map((item) => item.orderCount),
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

      this.revenueChart.setOption(option);

      window.addEventListener("resize", () => {
        this.revenueChart.resize();
      });
    },
    renderDistributionChart() {
      if (!this.$refs.distributionChartRef) return;

      if (this.distributionChart) {
        this.distributionChart.dispose();
      }

      this.distributionChart = echarts.init(this.$refs.distributionChartRef);

      const colors = ["#8b7355", "#e6a23c", "#67c23a", "#409eff", "#f56c6c"];

      const option = {
        tooltip: {
          trigger: "item",
          formatter: "{b}: {c}间房 ({d}%)",
        },
        legend: {
          type: "scroll",
          orient: "vertical",
          right: "5%",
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
            data: this.roomTypeDistribution.map((item, index) => ({
              name: item.name,
              value: item.value,
              itemStyle: {
                color: colors[index % colors.length],
              },
            })),
          },
        ],
      };

      this.distributionChart.setOption(option);

      window.addEventListener("resize", () => {
        this.distributionChart.resize();
      });
    },
    renderPaymentChart() {
      if (!this.$refs.paymentChartRef) return;

      if (this.paymentChart) {
        this.paymentChart.dispose();
      }

      this.paymentChart = echarts.init(this.$refs.paymentChartRef);

      const colors = ["#8b7355", "#1dbf73", "#108ee9", "#f5222d"];

      const option = {
        tooltip: {
          trigger: "item",
          formatter: "{b}: ¥{c} ({d}%)",
        },
        legend: {
          type: "scroll",
          orient: "vertical",
          right: "5%",
          top: "center",
        },
        series: [
          {
            name: "支付方式",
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
            data: this.paymentDistribution.map((item, index) => ({
              name: item.name,
              value: item.value,
              itemStyle: {
                color: colors[index % colors.length],
              },
            })),
          },
        ],
      };

      this.paymentChart.setOption(option);

      window.addEventListener("resize", () => {
        this.paymentChart.resize();
      });
    },
    renderMonthlyChart() {
      if (!this.$refs.monthlyChartRef) return;

      if (this.monthlyChart) {
        this.monthlyChart.dispose();
      }

      this.monthlyChart = echarts.init(this.$refs.monthlyChartRef);

      const option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
        },
        legend: {
          data: ["新客户", "老客户"],
          top: 0,
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
          top: 40,
        },
        xAxis: [
          {
            type: "category",
            data: this.monthlyStats.map((item) => item.monthName),
            axisTick: {
              alignWithLabel: true,
            },
          },
        ],
        yAxis: [
          {
            type: "value",
            name: "客户数",
          },
        ],
        series: [
          {
            name: "新客户",
            type: "bar",
            stack: "total",
            data: this.monthlyStats.map((item) => item.newCustomers),
            itemStyle: {
              color: "#8b7355",
            },
          },
          {
            name: "老客户",
            type: "bar",
            stack: "total",
            data: this.monthlyStats.map((item) => item.repeatCustomers),
            itemStyle: {
              color: "#d4c2a9",
            },
          },
        ],
      };

      this.monthlyChart.setOption(option);

      window.addEventListener("resize", () => {
        this.monthlyChart.resize();
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.statistics-container {
  padding: 20px;

  .filter-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;

    .filter-actions {
      display: flex;
      align-items: center;
    }
  }

  .stat-card {
    display: flex;
    align-items: center;
    padding: 10px 0;

    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: #fff;
      margin-right: 15px;

      &.revenue-icon {
        background: linear-gradient(135deg, #8b7355 0%, #a08060 100%);
      }

      &.occupancy-icon {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      }

      &.order-icon {
        background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
      }

      &.customer-icon {
        background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
      }

      &.refund-icon {
        background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
      }

      &.pending-icon {
        background: linear-gradient(135deg, #909399 0%, #b4b7bf 100%);
      }
    }

    .stat-info {
      .stat-value {
        font-size: 22px;
        font-weight: bold;
        color: #303133;
      }

      .stat-label {
        font-size: 13px;
        color: #909399;
        margin-top: 3px;
      }
    }
  }

  .chart-title {
    font-weight: bold;
    color: #303133;
  }

  .chart-container {
    width: 100%;
    height: 350px;
  }

  .price-text {
    color: #409eff;
    font-weight: bold;
  }

  .revenue-text {
    color: #fa541c;
    font-weight: bold;
  }
}
</style>
