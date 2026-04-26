<template>
  <div class="refund-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon total-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ formatMoney(overview.totalRefunds) }}</div>
              <div class="stat-label">总退款金额</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon count-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.refundCount }}</div>
              <div class="stat-label">退款笔数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon pending-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ overview.pendingAuditCount }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>退款管理</span>
          <div class="header-actions">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="退款单号">
                <el-input
                  v-model="searchForm.refundNo"
                  placeholder="请输入退款单号"
                  clearable
                  style="width: 140px"
                />
              </el-form-item>
              <el-form-item label="订单号">
                <el-input
                  v-model="searchForm.orderNo"
                  placeholder="请输入订单号"
                  clearable
                  style="width: 140px"
                />
              </el-form-item>
              <el-form-item label="客户姓名">
                <el-input
                  v-model="searchForm.customerName"
                  placeholder="请输入客户姓名"
                  clearable
                  style="width: 120px"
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
                  <el-option label="待审核" value="待审核" />
                  <el-option label="已同意" value="已同意" />
                  <el-option label="已拒绝" value="已拒绝" />
                  <el-option label="已退款" value="已退款" />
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
        :data="refundList"
        style="width: 100%"
        row-key="id"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="refundNo" label="退款单号" width="150" fixed="left" />
        <el-table-column prop="orderNo" label="关联订单" width="150" />
        <el-table-column prop="customerName" label="客户姓名" width="100" />
        <el-table-column prop="roomType" label="房型" width="100" />
        <el-table-column prop="roomNumber" label="房间号" width="80" />
        <el-table-column prop="originalAmount" label="原金额" width="120">
          <template #default="{ row }">
            ¥{{ formatMoney(row.originalAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="refundAmount" label="退款金额" width="120">
          <template #default="{ row }">
            <span class="refund-text">¥{{ formatMoney(row.refundAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="refundPercent" label="退款比例" width="100">
          <template #default="{ row }">
            {{ row.refundPercent }}%
          </template>
        </el-table-column>
        <el-table-column prop="refundReason" label="退款原因" width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">查看详情</el-button>
            <el-button
              v-if="row.status === '待审核'"
              type="text"
              class="text-primary"
              @click="openAuditDialog(row)"
            >
              审核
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

    <!-- 退款详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="退款详情"
      width="700px"
      destroy-on-close
    >
      <div v-if="detailRefund" class="detail-content">
        <!-- 基本信息卡片 -->
        <el-card shadow="never" style="margin-bottom: 20px">
          <template #header>
            <div class="card-header-title">
              <el-icon><InfoFilled /></el-icon>
              <span>基本信息</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="退款单号">
              <span class="highlight-text">{{ detailRefund.refundNo }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="关联订单">{{ detailRefund.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="客户姓名">{{ detailRefund.customerName }}</el-descriptions-item>
            <el-descriptions-item label="房型">{{ detailRefund.roomType }}</el-descriptions-item>
            <el-descriptions-item label="房间号">{{ detailRefund.roomNumber }}</el-descriptions-item>
            <el-descriptions-item label="申请时间">{{ detailRefund.applyTime }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 退款详情卡片 -->
        <el-card shadow="never" style="margin-bottom: 20px">
          <template #header>
            <div class="card-header-title">
              <el-icon><Money /></el-icon>
              <span>退款详情</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(detailRefund.status)" size="large">
                {{ detailRefund.status }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="退款比例">{{ detailRefund.refundPercent }}%</el-descriptions-item>
            <el-descriptions-item label="原金额">
              ¥{{ formatMoney(detailRefund.originalAmount) }}
            </el-descriptions-item>
            <el-descriptions-item label="退款金额">
              <span class="refund-text">¥{{ formatMoney(detailRefund.refundAmount) }}</span>
            </el-descriptions-item>
          </el-descriptions>

          <div class="refund-reason-section">
            <div class="section-label">退款原因</div>
            <div v-if="detailRefund.reason" class="refund-reason-content">
              <el-icon class="reason-icon"><InfoFilled /></el-icon>
              <span>{{ detailRefund.reason }}</span>
            </div>
            <el-empty v-else description="暂无退款原因" :image-size="60" />
          </div>
        </el-card>

        <!-- 审核流程卡片 -->
        <el-card shadow="never">
          <template #header>
            <div class="card-header-title">
              <el-icon><Clock /></el-icon>
              <span>审核流程</span>
            </div>
          </template>
          <div v-if="getAuditTimeline().length > 0" class="audit-timeline">
            <el-timeline>
              <el-timeline-item
                v-for="(item, index) in getAuditTimeline()"
                :key="index"
                :timestamp="item.time"
                :type="item.type"
                :icon="item.icon"
                placement="top"
              >
                <el-card shadow="never" :body-style="{ padding: '12px' }">
                  <h4>{{ item.title }}</h4>
                  <p v-if="item.person">审核人：{{ item.person }}</p>
                  <p v-if="item.remark">审核备注：{{ item.remark }}</p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
          <el-empty v-else description="暂无审核信息" :image-size="60">
            <template #description>
              <p>暂无审核信息</p>
              <p style="font-size: 12px; color: #909399; margin-top: 8px">该退款订单尚未进行审核操作</p>
            </template>
          </el-empty>
        </el-card>
      </div>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog
      v-model="auditDialogVisible"
      title="审核退款"
      width="500px"
      destroy-on-close
    >
      <div v-if="auditRefund" class="audit-content">
        <el-alert
          :title="`退款金额：¥${formatMoney(auditRefund.refundAmount)}（原金额：¥${formatMoney(auditRefund.originalAmount)}）`"
          type="warning"
          show-icon
          style="margin-bottom: 20px"
        />
        <el-form :model="auditForm" label-width="80px">
          <el-form-item label="审核结果">
            <el-radio-group v-model="auditForm.status">
              <el-radio value="已同意">同意</el-radio>
              <el-radio value="已拒绝">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="审核备注">
            <el-input
              v-model="auditForm.auditRemark"
              type="textarea"
              :rows="3"
              placeholder="请输入审核备注（必填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit" :loading="auditLoading">
          确认审核
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Money, Document, Clock, InfoFilled, Check, Close } from "@element-plus/icons-vue";
import {
  getRefundList,
  getRefundDetail,
  auditRefund,
  getFinanceOverview,
} from "@/api/finance";

export default {
  name: "Refund",
  components: {
    Search,
    Money,
    Document,
    Clock,
    InfoFilled,
    Check,
    Close,
  },
  data() {
    return {
      loading: false,
      auditLoading: false,
      overview: {
        totalRefunds: 0,
        refundCount: 0,
        pendingAuditCount: 0,
      },
      refundList: [],
      searchForm: {
        refundNo: "",
        orderNo: "",
        customerName: "",
        status: "",
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      detailDialogVisible: false,
      detailRefund: null,
      auditDialogVisible: false,
      auditRefund: null,
      auditForm: {
        status: "",
        auditRemark: "",
      },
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
    getStatusType(status) {
      const typeMap = {
        "待审核": "warning",
        "已同意": "primary",
        "已拒绝": "danger",
        "已退款": "success",
      };
      return typeMap[status] || "info";
    },
    getAuditTimeline() {
      const timeline = [];
      const refund = this.detailRefund;
      
      if (!refund) return timeline;

      timeline.push({
        time: refund.applyTime,
        title: "申请退款",
        type: "primary",
        icon: null,
        person: null,
        remark: null,
      });

      if (refund.status !== "待审核" && refund.auditTime) {
        timeline.push({
          time: refund.auditTime,
          title: refund.status === "已同意" ? "审核同意" : "审核拒绝",
          type: refund.status === "已同意" ? "success" : "danger",
          icon: null,
          person: refund.auditBy || null,
          remark: refund.auditRemark || null,
        });
      }

      return timeline;
    },
    async loadOverview() {
      try {
        const res = await getFinanceOverview({
          year: new Date().getFullYear(),
          month: new Date().getMonth() + 1,
        });
        if (res.code === 200) {
          this.overview = {
            totalRefunds: res.data.totalRefunds,
            refundCount: res.data.refundCount,
            pendingAuditCount: res.data.pendingAuditCount,
          };
        }
      } catch (error) {
        console.error("获取概览数据失败:", error);
      }
    },
    async fetchList() {
      this.loading = true;
      try {
        const res = await getRefundList({
          ...this.searchForm,
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
        });
        if (res.code === 200) {
          this.refundList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取退款列表失败:", error);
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
        refundNo: "",
        orderNo: "",
        customerName: "",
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
        const res = await getRefundDetail({ id: row.id });
        if (res.code === 200) {
          this.detailRefund = res.data;
          this.detailDialogVisible = true;
        }
      } catch (error) {
        console.error("获取退款详情失败:", error);
      }
    },
    openAuditDialog(row) {
      this.auditRefund = row;
      this.auditForm = {
        status: "",
        auditRemark: "",
      };
      this.auditDialogVisible = true;
    },
    async submitAudit() {
      if (!this.auditForm.status) {
        this.$message.warning("请选择审核结果");
        return;
      }
      if (!this.auditForm.auditRemark.trim()) {
        this.$message.warning("请输入审核备注");
        return;
      }

      this.auditLoading = true;
      try {
        const res = await auditRefund({
          id: this.auditRefund.id,
          status: this.auditForm.status,
          auditRemark: this.auditForm.auditRemark,
        });
        if (res.code === 200) {
          this.$message.success("审核成功");
          this.auditDialogVisible = false;
          this.fetchList();
          this.loadOverview();
        }
      } catch (error) {
        this.$message.error("审核失败");
      } finally {
        this.auditLoading = false;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.refund-container {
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

      &.total-icon {
        background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
      }

      &.count-icon {
        background: linear-gradient(135deg, #909399 0%, #b4b7bf 100%);
      }

      &.pending-icon {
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

  .refund-text {
    color: #f56c6c;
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

  .audit-content {
    .amount-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px 20px;
      background: #fdf6ec;
      border-radius: 4px;
      margin-bottom: 20px;

      .amount-label {
        font-size: 14px;
        color: #909399;
      }

      .amount-value {
        font-size: 24px;
        font-weight: bold;
        color: #f56c6c;
      }
    }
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

    .refund-reason-section {
      margin-top: 20px;

      .section-label {
        font-size: 14px;
        font-weight: bold;
        color: #606266;
        margin-bottom: 12px;
        padding-left: 8px;
        border-left: 3px solid #409eff;
      }

      .refund-reason-content {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 12px 16px;
        background: #ecf5ff;
        border-radius: 4px;
        border: 1px solid #b3d8ff;

        .reason-icon {
          color: #409eff;
          margin-top: 2px;
        }

        span {
          color: #409eff;
          line-height: 1.6;
        }
      }
    }

    .audit-timeline {
      padding: 0 10px;

      .el-timeline-item h4 {
        margin: 0 0 8px 0;
        font-size: 14px;
        font-weight: bold;
        color: #303133;
      }

      .el-timeline-item p {
        margin: 4px 0;
        font-size: 13px;
        color: #606266;
      }

      :deep(.el-timeline-item__timestamp) {
        font-size: 12px;
        color: #909399;
      }

      :deep(.el-timeline-item__wrapper) {
        background: #fafafa;
        border-radius: 4px;
        margin-left: 10px;
      }
    }
  }
}
</style>
