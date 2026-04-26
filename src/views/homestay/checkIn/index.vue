<template>
  <div class="check-in-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon stay-icon">
              <el-icon><HomeFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ checkInStats.todayCount }}</div>
              <div class="stat-label">当前在住</div>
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
              <div class="stat-value">{{ checkInStats.checkInToday }}</div>
              <div class="stat-label">今日待入住</div>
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
              <div class="stat-value">{{ checkInStats.checkOutToday }}</div>
              <div class="stat-label">今日待退房</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon money-icon">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ formatMoney(checkInStats.totalAmount) }}</div>
              <div class="stat-label">已退房收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>入住管理</span>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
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
            placeholder="请输入姓名"
            clearable
            style="width: 100px"
          />
        </el-form-item>
        <el-form-item label="房间号">
          <el-input
            v-model="searchForm.roomNumber"
            placeholder="请输入房间号"
            clearable
            style="width: 100px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 100px"
          >
            <el-option
              v-for="item in statusList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入住日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 220px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="checkInList"
        style="width: 100%"
        row-key="id"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="orderNo" label="订单号" width="140" fixed="left" />
        <el-table-column prop="customerName" label="客户姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="roomNumber" label="房间号" width="90">
          <template #default="{ row }">
            <el-tag type="primary" size="small">{{ row.roomNumber }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="roomType" label="房型" width="100" />
        <el-table-column prop="checkInDate" label="入住日期" width="110" />
        <el-table-column prop="checkOutDate" label="退房日期" width="110" />
        <el-table-column prop="nights" label="晚数" width="70">
          <template #default="{ row }">
            {{ row.nights }}晚
          </template>
        </el-table-column>
        <el-table-column prop="actualAmount" label="实际房费" width="110">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.actualAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="deposit" label="押金" width="90">
          <template #default="{ row }">
            <span>¥{{ row.deposit }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="90" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">查看</el-button>
            <el-button
              v-if="row.status === '待入住'"
              type="text"
              class="text-success"
              @click="handleCheckIn(row)"
            >
              办理入住
            </el-button>
            <el-button
              v-if="row.status === '已入住'"
              type="text"
              class="text-warning"
              @click="handleCheckOut(row)"
            >
              办理退房
            </el-button>
            <el-button
              v-if="row.status === '待入住'"
              type="text"
              class="text-danger"
              @click="handleCancel(row)"
            >
              取消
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

    <el-dialog
      v-model="detailDialogVisible"
      title="入住详情"
      width="700px"
      class="detail-dialog"
    >
      <div class="dialog-content-wrapper">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ detailCheckIn.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailCheckIn.status)" size="small">
              {{ detailCheckIn.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="客户姓名">{{ detailCheckIn.customerName }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ detailCheckIn.phone }}</el-descriptions-item>
          <el-descriptions-item label="房间号">
            <el-tag type="primary">{{ detailCheckIn.roomNumber }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="房型">{{ detailCheckIn.roomType }}</el-descriptions-item>
          <el-descriptions-item label="入住日期">{{ detailCheckIn.checkInDate }}</el-descriptions-item>
          <el-descriptions-item label="退房日期">{{ detailCheckIn.checkOutDate }}</el-descriptions-item>
          <el-descriptions-item label="入住晚数">{{ detailCheckIn.nights }}晚</el-descriptions-item>
          <el-descriptions-item label="来源">{{ detailCheckIn.source }}</el-descriptions-item>
          <el-descriptions-item label="成人数量">{{ detailCheckIn.adultCount }}人</el-descriptions-item>
          <el-descriptions-item label="儿童数量">{{ detailCheckIn.childCount }}人</el-descriptions-item>
          <el-descriptions-item label="基础房价">
            <span>¥{{ detailCheckIn.basePrice }}/晚</span>
          </el-descriptions-item>
          <el-descriptions-item label="押金">
            <span>¥{{ detailCheckIn.deposit }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="实际房费" colspan="2">
            <span class="detail-amount">¥{{ detailCheckIn.actualAmount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="入住时间" colspan="2">
            {{ detailCheckIn.checkInTime || '未入住' }}
          </el-descriptions-item>
          <el-descriptions-item label="退房时间" colspan="2">
            {{ detailCheckIn.checkOutTime || '未退房' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider style="margin: 20px 0">备注信息</el-divider>
        <div class="remark-detail">
          {{ detailCheckIn.remark || '暂无备注信息' }}
        </div>
      </div>
    </el-dialog>

    <el-dialog
      v-model="checkOutDialogVisible"
      title="办理退房"
      width="500px"
    >
      <el-form
        ref="checkOutFormRef"
        :model="checkOutForm"
        :rules="checkOutRules"
        label-width="100px"
      >
        <el-form-item label="客户姓名">
          <span>{{ checkOutForm.customerName }}</span>
        </el-form-item>
        <el-form-item label="房间号">
          <el-tag type="primary">{{ checkOutForm.roomNumber }}</el-tag>
        </el-form-item>
        <el-form-item label="入住晚数">
          <span>{{ checkOutForm.nights }}晚</span>
        </el-form-item>
        <el-form-item label="押金">
          <span>¥{{ checkOutForm.deposit }}</span>
        </el-form-item>
        <el-form-item label="实际房费" prop="actualAmount">
          <el-input-number
            v-model="checkOutForm.actualAmount"
            :min="0"
            :precision="2"
            controls-position="right"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="应退押金">
          <span class="refund-text">
            ¥{{ checkOutForm.deposit - (checkOutForm.actualAmount - checkOutForm.basePrice * checkOutForm.nights) > 0
              ? checkOutForm.deposit - (checkOutForm.actualAmount - checkOutForm.basePrice * checkOutForm.nights)
              : 0 }}
          </span>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="checkOutDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmCheckOut">确认退房</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Plus, Minus, HomeFilled, Money } from "@element-plus/icons-vue";
import {
  getCheckInList,
  getCheckInDetail,
  checkIn,
  checkOut,
  cancelCheckIn,
  getCheckInStatusList,
  getCheckInStatistics,
} from "@/api/checkIn";

export default {
  name: "CheckIn",
  components: {
    Search,
    Plus,
    Minus,
    HomeFilled,
    Money,
  },
  data() {
    return {
      loading: false,
      checkInList: [],
      statusList: [],
      checkInStats: {
        todayCount: 0,
        checkInToday: 0,
        checkOutToday: 0,
        totalAmount: 0,
      },
      searchForm: {
        orderNo: "",
        customerName: "",
        phone: "",
        roomNumber: "",
        status: "",
        dateRange: [],
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      detailDialogVisible: false,
      checkOutDialogVisible: false,
      detailCheckIn: {},
      checkOutForm: {
        id: null,
        customerName: "",
        roomNumber: "",
        nights: 0,
        deposit: 0,
        basePrice: 0,
        actualAmount: 0,
      },
      checkOutRules: {
        actualAmount: [
          { required: true, message: "请输入实际房费", trigger: "blur" },
        ],
      },
    };
  },
  created() {
    this.getStatusList();
    this.getStatistics();
    this.fetchList();
  },
  methods: {
    formatMoney(value) {
      if (!value) return "0";
      return value.toLocaleString("zh-CN");
    },
    getStatusType(status) {
      const typeMap = {
        '待入住': 'warning',
        '已入住': 'success',
        '已退房': 'info',
        '已取消': 'danger',
      };
      return typeMap[status] || 'info';
    },
    async getStatistics() {
      try {
        const res = await getCheckInStatistics();
        if (res.code === 200) {
          this.checkInStats = res.data;
        }
      } catch (error) {
        console.error("获取统计数据失败:", error);
      }
    },
    async fetchList() {
      this.loading = true;
      try {
        const params = {
          orderNo: this.searchForm.orderNo,
          customerName: this.searchForm.customerName,
          phone: this.searchForm.phone,
          roomNumber: this.searchForm.roomNumber,
          status: this.searchForm.status,
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
        };

        if (this.searchForm.dateRange && this.searchForm.dateRange.length === 2) {
          params.startDate = this.searchForm.dateRange[0];
          params.endDate = this.searchForm.dateRange[1];
        }

        const res = await getCheckInList(params);
        if (res.code === 200) {
          this.checkInList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取入住列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async getStatusList() {
      try {
        const res = await getCheckInStatusList();
        if (res.code === 200) {
          this.statusList = res.data;
        }
      } catch (error) {
        console.error("获取状态列表失败:", error);
      }
    },
    handleSearch() {
      this.pagination.pageNo = 1;
      this.fetchList();
    },
    handleReset() {
      this.searchForm = {
        orderNo: "",
        customerName: "",
        phone: "",
        roomNumber: "",
        status: "",
        dateRange: [],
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
    viewDetail(row) {
      this.detailCheckIn = { ...row };
      this.detailDialogVisible = true;
    },
    async handleCheckIn(row) {
      try {
        await this.$confirm(
          `确定要为 "${row.customerName}" 办理入住吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await checkIn({ id: row.id });
        if (res.code === 200) {
          this.$message.success("办理入住成功");
          this.getStatistics();
          this.fetchList();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("办理入住失败");
        }
      }
    },
    handleCheckOut(row) {
      this.checkOutForm = {
        id: row.id,
        customerName: row.customerName,
        roomNumber: row.roomNumber,
        nights: row.nights,
        deposit: row.deposit,
        basePrice: row.basePrice,
        actualAmount: row.actualAmount,
      };
      this.checkOutDialogVisible = true;
    },
    async confirmCheckOut() {
      try {
        await this.$refs.checkOutFormRef.validate();
        await this.$confirm(
          `确定要为 "${this.checkOutForm.customerName}" 办理退房吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await checkOut({
          id: this.checkOutForm.id,
          actualAmount: this.checkOutForm.actualAmount,
        });
        if (res.code === 200) {
          this.$message.success("办理退房成功");
          this.checkOutDialogVisible = false;
          this.getStatistics();
          this.fetchList();
        }
      } catch (error) {
        if (error !== "cancel" && error !== false) {
          this.$message.error("办理退房失败");
        }
      }
    },
    async handleCancel(row) {
      try {
        await this.$confirm(
          `确定要取消 "${row.customerName}" 的入住预约吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await cancelCheckIn({ id: row.id });
        if (res.code === 200) {
          this.$message.success("取消成功");
          this.getStatistics();
          this.fetchList();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("取消失败");
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.check-in-container {
  padding: 20px;

  .stat-card {
    display: flex;
    align-items: center;
    padding: 10px 0;

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      color: #fff;
      margin-right: 15px;

      &.stay-icon {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.checkin-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }

      &.checkout-icon {
        background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      }

      &.money-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
    }

    .stat-info {
      .stat-value {
        font-size: 24px;
        font-weight: bold;
        color: #303133;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-top: 5px;
      }
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .amount-text {
    color: #fa541c;
    font-weight: bold;
  }

  .text-danger {
    color: #f56c6c !important;
  }

  .text-success {
    color: #67c23a !important;
  }

  .text-warning {
    color: #e6a23c !important;
  }

  .pagination-container {
    margin-top: 20px;
    text-align: right;
  }

  .remark-detail {
    line-height: 1.8;
    color: #666;
    padding: 10px 0;
  }

  .dialog-content-wrapper {
    padding-top: 10px;

    .detail-amount {
      font-size: 18px;
      font-weight: bold;
      color: #fa541c;
    }

    .refund-text {
      font-size: 16px;
      font-weight: bold;
      color: #67c23a;
    }
  }
}

:deep(.detail-dialog) {
  .el-dialog__body {
    padding-top: 20px !important;
    padding-bottom: 20px;
  }
}
</style>
