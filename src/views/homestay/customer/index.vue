<template>
  <div class="customer-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon customer-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ customerStats.totalCount }}</div>
              <div class="stat-label">总客户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon vip-icon">
              <el-icon><StarFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ customerStats.vipCount }}</div>
              <div class="stat-label">VIP客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon stay-icon">
              <el-icon><HomeFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ customerStats.totalStayCount }}</div>
              <div class="stat-label">总入住次数</div>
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
              <div class="stat-value">¥{{ formatMoney(customerStats.totalSpent) }}</div>
              <div class="stat-label">累计消费</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>客户列表</span>
          <div class="header-actions">
            <el-button type="primary" @click="showAddDialog">
              <el-icon><Plus /></el-icon>
              添加客户
            </el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="客户姓名">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入客户姓名"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="手机号码">
          <el-input
            v-model="searchForm.phone"
            placeholder="请输入手机号"
            clearable
            style="width: 180px"
          />
        </el-form-item>
        <el-form-item label="性别">
          <el-select
            v-model="searchForm.gender"
            placeholder="请选择性别"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="item in genderList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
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
        :data="customerList"
        style="width: 100%"
        row-key="id"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="id" label="ID" width="80" fixed="left" />
        <el-table-column prop="name" label="客户姓名" width="100" fixed="left">
          <template #default="{ row }">
            <el-tag :type="row.gender === '男' ? 'primary' : 'danger'" effect="plain" size="small">
              {{ row.gender === '男' ? '♂' : '♀' }} {{ row.name }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号码" width="130" />
        <el-table-column prop="idCard" label="身份证号" width="180">
          <template #default="{ row }">
            {{ row.idCard ? row.idCard.replace(/(.{6}).{8}(.{4})/, '$1********$2') : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="stayCount" label="入住次数" width="90">
          <template #default="{ row }">
            <el-tag :type="row.stayCount >= 10 ? 'success' : 'info'" size="small">
              {{ row.stayCount }}次
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalSpent" label="累计消费" width="120">
          <template #default="{ row }">
            <span class="spent-text">¥{{ formatMoney(row.totalSpent) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="firstStayTime" label="首次入住" width="170" />
        <el-table-column prop="lastStayTime" label="最后入住" width="170" />
        <el-table-column prop="remark" label="备注" width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.remark">{{ row.remark }}</span>
            <span v-else class="text-muted">暂无</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">查看</el-button>
            <el-button type="text" @click="editCustomer(row)">编辑</el-button>
            <el-button
              type="text"
              class="text-danger"
              @click="deleteCustomer(row)"
            >
              删除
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
      v-model="dialogVisible"
      :title="editingCustomer ? '编辑客户' : '添加客户'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="customerFormRef"
        :model="customerForm"
        :rules="customerRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户姓名" prop="name">
              <el-input v-model="customerForm.name" placeholder="请输入客户姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="customerForm.gender">
                <el-radio value="男">男</el-radio>
                <el-radio value="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="手机号码" prop="phone">
              <el-input v-model="customerForm.phone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="customerForm.idCard" placeholder="请输入身份证号" maxlength="18" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="customerForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCustomer">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailDialogVisible"
      title="客户详情"
      width="600px"
      class="detail-dialog"
    >
      <div class="dialog-content-wrapper">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="客户姓名">
            <el-tag :type="detailCustomer.gender === '男' ? 'primary' : 'danger'">
              {{ detailCustomer.gender === '男' ? '♂' : '♀' }} {{ detailCustomer.name }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="ID">{{ detailCustomer.id }}</el-descriptions-item>
          <el-descriptions-item label="手机号码">{{ detailCustomer.phone }}</el-descriptions-item>
          <el-descriptions-item label="身份证号">
            {{ detailCustomer.idCard ? detailCustomer.idCard.replace(/(.{6}).{8}(.{4})/, '$1********$2') : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="入住次数">
            <el-tag :type="detailCustomer.stayCount >= 10 ? 'success' : 'info'">
              {{ detailCustomer.stayCount }}次
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="累计消费">
            <span class="detail-spent">¥{{ formatMoney(detailCustomer.totalSpent) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="首次入住">
            {{ detailCustomer.firstStayTime || '暂无' }}
          </el-descriptions-item>
          <el-descriptions-item label="最后入住">
            {{ detailCustomer.lastStayTime || '暂无' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider style="margin: 20px 0">备注信息</el-divider>
        <div class="remark-detail">
          {{ detailCustomer.remark || '暂无备注信息' }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Plus, User, StarFilled, HomeFilled, Money } from "@element-plus/icons-vue";
import {
  getCustomerList,
  getCustomerDetail,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  getGenderList,
  getCustomerStatistics,
} from "@/api/customer";

export default {
  name: "Customer",
  components: {
    Search,
    Plus,
    User,
    StarFilled,
    HomeFilled,
    Money,
  },
  data() {
    return {
      loading: false,
      customerList: [],
      genderList: [],
      customerStats: {
        totalCount: 0,
        vipCount: 0,
        totalStayCount: 0,
        totalSpent: 0,
      },
      searchForm: {
        name: "",
        phone: "",
        gender: "",
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      dialogVisible: false,
      detailDialogVisible: false,
      editingCustomer: null,
      detailCustomer: {},
      customerForm: {
        name: "",
        gender: "男",
        phone: "",
        idCard: "",
        remark: "",
      },
      customerRules: {
        name: [
          { required: true, message: "请输入客户姓名", trigger: "blur" },
        ],
        gender: [
          { required: true, message: "请选择性别", trigger: "change" },
        ],
        phone: [
          { required: true, message: "请输入手机号", trigger: "blur" },
          { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号", trigger: "blur" },
        ],
      },
    };
  },
  created() {
    this.getGenderList();
    this.getStatistics();
    this.fetchList();
  },
  methods: {
    formatMoney(value) {
      if (!value) return "0";
      return value.toLocaleString("zh-CN");
    },
    async getStatistics() {
      try {
        const res = await getCustomerStatistics();
        if (res.code === 200) {
          this.customerStats = res.data;
        }
      } catch (error) {
        console.error("获取统计数据失败:", error);
      }
    },
    async fetchList() {
      this.loading = true;
      try {
        const res = await getCustomerList({
          ...this.searchForm,
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
        });
        if (res.code === 200) {
          this.customerList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取客户列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async getGenderList() {
      try {
        const res = await getGenderList();
        if (res.code === 200) {
          this.genderList = res.data;
        }
      } catch (error) {
        console.error("获取性别列表失败:", error);
      }
    },
    handleSearch() {
      this.pagination.pageNo = 1;
      this.fetchList();
    },
    handleReset() {
      this.searchForm = {
        name: "",
        phone: "",
        gender: "",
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
    showAddDialog() {
      this.editingCustomer = null;
      this.customerForm = {
        name: "",
        gender: "男",
        phone: "",
        idCard: "",
        remark: "",
      };
      this.dialogVisible = true;
    },
    editCustomer(row) {
      this.editingCustomer = row;
      this.customerForm = { ...row };
      this.dialogVisible = true;
    },
    viewDetail(row) {
      this.detailCustomer = { ...row };
      this.detailDialogVisible = true;
    },
    async deleteCustomer(row) {
      try {
        await this.$confirm(
          `确定要删除客户 "${row.name}" 吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await deleteCustomer({ id: row.id });
        if (res.code === 200) {
          this.$message.success("删除成功");
          this.getStatistics();
          this.fetchList();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("删除失败");
        }
      }
    },
    async saveCustomer() {
      try {
        await this.$refs.customerFormRef.validate();
        let res;
        if (this.editingCustomer) {
          res = await updateCustomer({
            id: this.editingCustomer.id,
            ...this.customerForm,
          });
        } else {
          res = await addCustomer(this.customerForm);
        }
        if (res.code === 200) {
          this.$message.success(this.editingCustomer ? "更新成功" : "添加成功");
          this.dialogVisible = false;
          this.getStatistics();
          this.fetchList();
        }
      } catch (error) {
        if (error !== false) {
          console.error("保存失败:", error);
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.customer-container {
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

      &.customer-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.vip-icon {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.stay-icon {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.money-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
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

  .spent-text {
    color: #fa541c;
    font-weight: bold;
  }

  .text-danger {
    color: #f56c6c !important;
  }

  .text-muted {
    color: #c0c4cc;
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

    .detail-spent {
      font-size: 18px;
      font-weight: bold;
      color: #fa541c;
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
