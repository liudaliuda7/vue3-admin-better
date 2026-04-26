<template>
  <div class="daily-report-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon today-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ formatMoney(overview.todayRevenue) }}</div>
              <div class="stat-label">今日营业收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon order-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.todayOrders }}</div>
              <div class="stat-label">今日订单数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon checkin-icon">
              <el-icon><Plus /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.todayCheckIns }}</div>
              <div class="stat-label">今日入住</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon checkout-icon">
              <el-icon><Minus /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.todayCheckOuts }}</div>
              <div class="stat-label">今日退房</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>日结报表</span>
          <div class="header-actions">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="日期范围">
                <el-date-picker
                  v-model="searchForm.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 240px"
                />
              </el-form-item>
              <el-form-item label="状态">
                <el-select
                  v-model="searchForm.status"
                  placeholder="请选择状态"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="全部" value="" />
                  <el-option label="待确认" value="待确认" />
                  <el-option label="已确认" value="已确认" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearch">
                  <el-icon><Search /></el-icon>
                  查询
                </el-button>
                <el-button @click="handleReset">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </template>

      <el-table
        :data="reportList"
        style="width: 100%"
        row-key="id"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="date" label="日期" width="120" fixed="left" />
        <el-table-column prop="totalRevenue" label="营业收入" width="150">
          <template #default="{ row }">
            <span class="revenue-text">¥{{ formatMoney(row.totalRevenue) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalOrders" label="订单数" width="100" />
        <el-table-column prop="totalNights" label="间夜数" width="100" />
        <el-table-column prop="checkIns" label="入住" width="80" />
        <el-table-column prop="checkOuts" label="退房" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已确认' ? 'success' : 'warning'">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="confirmedBy" label="确认人" width="100">
          <template #default="{ row }">
            {{ row.confirmedBy || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="confirmedTime" label="确认时间" width="180">
          <template #default="{ row }">
            {{ row.confirmedTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">查看详情</el-button>
            <el-button
              v-if="row.status === '待确认'"
              type="text"
              class="text-primary"
              @click="confirmReport(row)"
            >
              确认日结
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 日结详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="日结详情"
      width="900px"
      destroy-on-close
    >
      <div v-if="detailReport" class="detail-content">
        <!-- 基本信息卡片 -->
        <el-card shadow="never" style="margin-bottom: 20px">
          <template #header>
            <div class="card-header-title">
              <el-icon><InfoFilled /></el-icon>
              <span>基本信息</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="日期">
              <span class="highlight-text">{{ detailReport.date }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="detailReport.status === '已确认' ? 'success' : 'warning'" size="large">
                {{ detailReport.status }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="确认人">
              {{ detailReport.confirmedBy || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="确认时间">
              {{ detailReport.confirmedTime || '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 营业收入汇总卡片 -->
        <el-card shadow="never" style="margin-bottom: 20px">
          <template #header>
            <div class="card-header-title">
              <el-icon><Money /></el-icon>
              <span>营业收入汇总</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="summary-item">
                <div class="summary-label">总营业收入</div>
                <div class="summary-value revenue-text">
                  ¥{{ formatMoney(detailReport.totalRevenue) }}
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="summary-item">
                <div class="summary-label">订单数</div>
                <div class="summary-value">{{ detailReport.totalOrders }}单</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="summary-item">
                <div class="summary-label">间夜数</div>
                <div class="summary-value">{{ detailReport.totalNights }}间夜</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="summary-item">
                <div class="summary-label">平均房价</div>
                <div class="summary-value">
                  ¥{{ detailReport.totalNights > 0 ? Math.floor(detailReport.totalRevenue / detailReport.totalNights) : 0 }}
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 支付方式统计卡片 -->
        <el-card shadow="never" style="margin-bottom: 20px">
          <template #header>
            <div class="card-header-title">
              <el-icon><CreditCard /></el-icon>
              <span>支付方式统计</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="12" v-for="(value, name) in detailReport.paymentMethodStats" :key="name">
              <div class="payment-item">
                <div class="payment-header">
                  <span class="payment-name">{{ name }}</span>
                  <span class="payment-amount revenue-text">¥{{ formatMoney(value) }}</span>
                </div>
                <el-progress
                  :percentage="detailReport.totalRevenue > 0 ? Math.floor((value / detailReport.totalRevenue) * 100) : 0"
                  :stroke-width="20"
                  :format="formatPercentage"
                />
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 房型收入统计卡片 -->
        <el-card shadow="never">
          <template #header>
            <div class="card-header-title">
              <el-icon><OfficeBuilding /></el-icon>
              <span>房型收入统计</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="12" v-for="(item, index) in detailReport.roomTypeStats" :key="index">
              <div class="room-type-item">
                <div class="room-type-header">
                  <span class="room-type-name">{{ item.roomType }}</span>
                  <span class="room-type-revenue revenue-text">¥{{ formatMoney(item.revenue) }}</span>
                </div>
                <div class="room-type-stats">
                  <span>房间数：{{ item.rooms }}间</span>
                  <span>间夜数：{{ item.nights }}夜</span>
                  <span>平均房价：¥{{ item.avgPrice }}</span>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Money, Document, Plus, Minus, InfoFilled, CreditCard, OfficeBuilding } from "@element-plus/icons-vue";
import {
  getDailyReportList,
  getDailyReportDetail,
  confirmDailyReport,
  getFinanceOverview,
} from "@/api/finance";

export default {
  name: "DailyReport",
  components: {
    Search,
    Money,
    Document,
    Plus,
    Minus,
    InfoFilled,
    CreditCard,
    OfficeBuilding,
  },
  data() {
    return {
      loading: false,
      overview: {
        todayRevenue: 0,
        todayOrders: 0,
        todayCheckIns: 0,
        todayCheckOuts: 0,
      },
      reportList: [],
      searchForm: {
        dateRange: [],
        status: "",
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      detailDialogVisible: false,
      detailReport: null,
    };
  },
  created() {
    this.loadOverview();
    this.fetchList();
  },
  methods: {
    formatMoney(value) {
      if (!value) return "0";
      return value.toLocaleString("zh-CN");
    },
    formatPercentage(percentage) {
      return percentage + "%";
    },
    async loadOverview() {
      try {
        const res = await getFinanceOverview({
          year: new Date().getFullYear(),
          month: new Date().getMonth() + 1,
        });
        if (res.code === 200) {
          this.overview = {
            todayRevenue: res.data.todayRevenue,
            todayOrders: res.data.todayOrders,
            todayCheckIns: res.data.todayCheckIns,
            todayCheckOuts: res.data.todayCheckOuts,
          };
        }
      } catch (error) {
        console.error("获取概览数据失败:", error);
      }
    },
    async fetchList() {
      this.loading = true;
      try {
        const params = {
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
          status: this.searchForm.status,
        };
        
        if (this.searchForm.dateRange && this.searchForm.dateRange.length === 2) {
          params.startDate = this.searchForm.dateRange[0];
          params.endDate = this.searchForm.dateRange[1];
        }
        
        const res = await getDailyReportList(params);
        if (res.code === 200) {
          this.reportList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取日结列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    handleSearch() {
      this.pagination.pageNo = 1;
      this.fetchList();
    },
    handleReset() {
      this.searchForm = {
        dateRange: [],
        status: "",
      };
      this.pagination.pageNo = 1;
      this.fetchList();
    },
    handleSizeChange(val) {
      this.pagination.pageSize = val;
      this.fetchList();
    },
    handleCurrentChange(val) {
      this.pagination.pageNo = val;
      this.fetchList();
    },
    async viewDetail(row) {
      try {
        const res = await getDailyReportDetail({ id: row.id });
        if (res.code === 200) {
          this.detailReport = res.data;
          this.detailDialogVisible = true;
        }
      } catch (error) {
        console.error("获取日结详情失败:", error);
      }
    },
    async confirmReport(row) {
      try {
        await this.$confirm(
          `确定要确认 ${row.date} 的日结报表吗？确认后不可修改。`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await confirmDailyReport({ id: row.id });
        if (res.code === 200) {
          this.$message.success("确认成功");
          this.fetchList();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("确认失败");
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.daily-report-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;

    .header-actions {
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

      &.today-icon {
        background: linear-gradient(135deg, #8b7355 0%, #a08060 100%);
      }

      &.order-icon {
        background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
      }

      &.checkin-icon {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      }

      &.checkout-icon {
        background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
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

  .revenue-text {
    color: #fa541c;
    font-weight: bold;
  }

  .text-primary {
    color: #409eff !important;
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }

  .detail-content {
    .card-header-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: bold;
      color: #303133;

      .el-icon {
        color: #409eff;
      }
    }

    .highlight-text {
      color: #303133;
      font-weight: bold;
    }

    .summary-item {
      padding: 15px;
      border: 1px solid #ebeef5;
      border-radius: 8px;
      text-align: center;
      background: #fafafa;

      .summary-label {
        font-size: 13px;
        color: #909399;
        margin-bottom: 8px;
      }

      .summary-value {
        font-size: 22px;
        font-weight: bold;
        color: #303133;
      }
    }

    .payment-item {
      padding: 15px;
      border: 1px solid #ebeef5;
      border-radius: 8px;
      background: #fafafa;

      .payment-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .payment-name {
          font-weight: bold;
          color: #303133;
        }

        .payment-amount {
          font-size: 16px;
        }
      }
    }

    .room-type-item {
      padding: 15px;
      border: 1px solid #ebeef5;
      border-radius: 8px;
      background: #fafafa;

      .room-type-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;

        .room-type-name {
          font-weight: bold;
          color: #303133;
          font-size: 15px;
        }

        .room-type-revenue {
          font-size: 16px;
        }
      }

      .room-type-stats {
        display: flex;
        gap: 15px;
        font-size: 13px;
        color: #909399;
      }
    }
  }
}
</style>
