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
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退款单号">{{ detailRefund.refundNo }}</el-descriptions-item>
          <el-descriptions-item label="关联订单">{{ detailRefund.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="客户姓名">{{ detailRefund.customerName }}</el-descriptions-item>
          <el-descriptions-item label="房型">{{ detailRefund.roomType }}</el-descriptions-item>
          <el-descriptions-item label="房间号">{{ detailRefund.roomNumber }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailRefund.status)">
              {{ detailRefund.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="原金额">
            ¥{{ formatMoney(detailRefund.originalAmount) }}
          </el-descriptions-item>
          <el-descriptions-item label="退款金额">
            <span class="refund-text">¥{{ formatMoney(detailRefund.refundAmount) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="退款比例">{{ detailRefund.refundPercent }}%</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ detailRefund.applyTime }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left" style="margin: 20px 0">退款原因</el-divider>
        <el-alert :title="detailRefund.refundReason" type="info" show-icon />

        <el-divider content-position="left" style="margin: 20px 0">审核信息</el-divider>
        <el-descriptions v-if="detailRefund.auditTime" :column="2" border>
          <el-descriptions-item label="审核人">{{ detailRefund.auditBy || '-' }}</el-descriptions-item>
          <el-descriptions-item label="审核时间">{{ detailRefund.auditTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="审核备注" :span="2">
            {{ detailRefund.auditRemark || '-' }}
          </el-descriptions-item>
        </el-descriptions>
        <el-empty v-else description="暂无审核信息" :image-size="60" />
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
import { Search, Money, Document, Clock } from "@element-plus/icons-vue";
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
}
</style>
