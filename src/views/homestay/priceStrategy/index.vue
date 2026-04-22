<template>
  <div class="price-strategy-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>价格策略配置</span>
          <div class="header-actions">
            <el-button type="warning" @click="showBatchDialog">
              <el-icon><Document /></el-icon>
              批量调价
            </el-button>
          </div>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="房型">
          <el-select
            v-model="searchForm.roomTypeName"
            placeholder="请选择房型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="item in roomTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.label"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="item in statusList"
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
        :data="strategyList"
        style="width: 100%"
        row-key="id"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="roomTypeName" label="房型" width="120" fixed="left">
          <template #default="{ row }">
            <el-tag type="primary" size="small">{{ row.roomTypeName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="basePrice" label="基础价格" width="120">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.basePrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="weekendAdd" label="周末加价" width="100">
          <template #default="{ row }">
            <span class="add-text">+¥{{ row.weekendAdd }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="holidayAdd" label="节假日加价" width="110">
          <template #default="{ row }">
            <span class="add-text">+¥{{ row.holidayAdd }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="specialDates" label="特殊日期定价" width="150">
          <template #default="{ row }">
            <el-tag
              v-if="row.specialDates && row.specialDates.length > 0"
              type="warning"
              size="small"
            >
              {{ row.specialDates.length }}条
            </el-tag>
            <span v-else class="text-muted">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="seasonalAdjustments" label="季节性调价" width="150">
          <template #default="{ row }">
            <el-tag
              v-if="row.seasonalAdjustments && row.seasonalAdjustments.length > 0"
              type="success"
              size="small"
            >
              {{ row.seasonalAdjustments.length }}条
            </el-tag>
            <span v-else class="text-muted">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'info'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="editBasePrice(row)">基础价格</el-button>
            <el-button type="text" @click="editSpecialDate(row)">特殊日期</el-button>
            <el-button type="text" @click="editSeasonal(row)">季节性</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="basePriceDialogVisible"
      title="编辑基础价格"
      width="500px"
    >
      <el-form
        ref="basePriceFormRef"
        :model="basePriceForm"
        :rules="basePriceRules"
        label-width="100px"
      >
        <el-form-item label="房型">
          <el-tag type="primary">{{ basePriceForm.roomTypeName }}</el-tag>
        </el-form-item>
        <el-form-item label="基础价格" prop="basePrice">
          <el-input-number
            v-model="basePriceForm.basePrice"
            :min="0"
            :precision="0"
            controls-position="right"
            style="width: 200px"
          />
          <span style="margin-left: 10px; color: #909399">元/晚</span>
        </el-form-item>
        <el-form-item label="周末加价" prop="weekendAdd">
          <el-input-number
            v-model="basePriceForm.weekendAdd"
            :min="0"
            :precision="0"
            controls-position="right"
            style="width: 200px"
          />
          <span style="margin-left: 10px; color: #909399">元/晚</span>
        </el-form-item>
        <el-form-item label="节假日加价" prop="holidayAdd">
          <el-input-number
            v-model="basePriceForm.holidayAdd"
            :min="0"
            :precision="0"
            controls-position="right"
            style="width: 200px"
          />
          <span style="margin-left: 10px; color: #909399">元/晚</span>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="basePriceForm.status">
            <el-radio value="启用">启用</el-radio>
            <el-radio value="禁用">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="basePriceDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveBasePrice">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="specialDateDialogVisible"
      title="特殊日期定价"
      width="800px"
      class="detail-dialog"
    >
      <div class="dialog-content-wrapper">
        <el-form :inline="true" :model="specialDateForm" class="search-form">
          <el-form-item label="选择日期">
            <el-date-picker
              v-model="specialDateForm.date"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item label="定价">
            <el-input-number
              v-model="specialDateForm.price"
              :min="0"
              :precision="0"
              controls-position="right"
              style="width: 150px"
            />
            <span style="margin-left: 5px; color: #909399">元/晚</span>
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="specialDateForm.remark"
              placeholder="备注信息"
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addSpecialDate">
              <el-icon><Plus /></el-icon>
              添加
            </el-button>
          </el-form-item>
        </el-form>

        <el-table :data="currentSpecialDates" style="width: 100%">
          <el-table-column prop="date" label="日期" width="150" />
          <el-table-column prop="price" label="定价" width="120">
            <template #default="{ row }">
              <span class="price-text">¥{{ row.price }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" />
          <el-table-column label="操作" width="100">
            <template #default="{ $index }">
              <el-button type="text" class="text-danger" @click="deleteSpecialDate($index)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="specialDateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveSpecialDates">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="seasonalDialogVisible"
      title="季节性调价"
      width="800px"
      class="detail-dialog"
    >
      <div class="dialog-content-wrapper">
        <el-form :inline="true" :model="seasonalForm" class="search-form">
          <el-form-item label="季节名称">
            <el-select
              v-model="seasonalForm.season"
              placeholder="选择季节"
              style="width: 120px"
            >
              <el-option label="旺季" value="旺季" />
              <el-option label="淡季" value="淡季" />
              <el-option label="平季" value="平季" />
            </el-select>
          </el-form-item>
          <el-form-item label="开始日期">
            <el-date-picker
              v-model="seasonalForm.startDate"
              type="date"
              placeholder="开始日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item label="结束日期">
            <el-date-picker
              v-model="seasonalForm.endDate"
              type="date"
              placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item label="调价幅度">
            <el-input-number
              v-model="seasonalForm.addPercent"
              :min="-100"
              :max="100"
              :precision="0"
              controls-position="right"
              style="width: 120px"
            />
            <span style="margin-left: 5px; color: #909399">%</span>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="addSeasonal">
              <el-icon><Plus /></el-icon>
              添加
            </el-button>
          </el-form-item>
        </el-form>

        <el-table :data="currentSeasonals" style="width: 100%">
          <el-table-column prop="season" label="季节" width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.addPercent > 0 ? 'danger' : row.addPercent < 0 ? 'success' : 'info'"
                size="small"
              >
                {{ row.season }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startDate" label="开始日期" width="120" />
          <el-table-column prop="endDate" label="结束日期" width="120" />
          <el-table-column prop="addPercent" label="调价幅度" width="120">
            <template #default="{ row }">
              <span :class="row.addPercent > 0 ? 'add-text' : 'minus-text'">
                {{ row.addPercent > 0 ? '+' : '' }}{{ row.addPercent }}%
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ $index }">
              <el-button type="text" class="text-danger" @click="deleteSeasonal($index)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="seasonalDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveSeasonals">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog
      v-model="batchDialogVisible"
      title="批量调价"
      width="600px"
    >
      <el-form
        ref="batchFormRef"
        :model="batchForm"
        :rules="batchRules"
        label-width="120px"
      >
        <el-form-item label="选择房型" prop="roomTypeIds">
          <el-select
            v-model="batchForm.roomTypeIds"
            multiple
            collapse-tags
            placeholder="请选择房型"
            style="width: 100%"
          >
            <el-option
              v-for="item in roomTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="调价方式" prop="adjustType">
          <el-radio-group v-model="batchForm.adjustType">
            <el-radio value="fixed">固定金额</el-radio>
            <el-radio value="percent">百分比</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-divider>价格调整</el-divider>
        <el-form-item label="基础价格">
          <el-input-number
            v-model="batchForm.basePriceAdjust"
            :precision="0"
            controls-position="right"
            style="width: 150px"
          />
          <span v-if="batchForm.adjustType === 'percent'" style="margin-left: 5px; color: #909399">%</span>
          <span v-else style="margin-left: 5px; color: #909399">元</span>
        </el-form-item>
        <el-form-item label="周末加价">
          <el-input-number
            v-model="batchForm.weekendAddAdjust"
            :precision="0"
            controls-position="right"
            style="width: 150px"
          />
          <span v-if="batchForm.adjustType === 'percent'" style="margin-left: 5px; color: #909399">%</span>
          <span v-else style="margin-left: 5px; color: #909399">元</span>
        </el-form-item>
        <el-form-item label="节假日加价">
          <el-input-number
            v-model="batchForm.holidayAddAdjust"
            :precision="0"
            controls-position="right"
            style="width: 150px"
          />
          <span v-if="batchForm.adjustType === 'percent'" style="margin-left: 5px; color: #909399">%</span>
          <span v-else style="margin-left: 5px; color: #909399">元</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="executeBatchUpdate">执行调价</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Plus, Document } from "@element-plus/icons-vue";
import {
  getPriceStrategyList,
  updatePriceStrategy,
  updateSpecialDate,
  updateSeasonal,
  getPriceRoomTypeList,
  getPriceStatusList,
  batchUpdatePriceStrategy,
} from "@/api/priceStrategy";

export default {
  name: "PriceStrategy",
  components: {
    Search,
    Plus,
    Document,
  },
  data() {
    return {
      loading: false,
      strategyList: [],
      roomTypeList: [],
      statusList: [],
      searchForm: {
        roomTypeName: "",
        status: "",
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      basePriceDialogVisible: false,
      specialDateDialogVisible: false,
      seasonalDialogVisible: false,
      batchDialogVisible: false,
      currentStrategy: null,
      currentSpecialDates: [],
      currentSeasonals: [],
      basePriceForm: {
        id: null,
        roomTypeName: "",
        basePrice: 0,
        weekendAdd: 0,
        holidayAdd: 0,
        status: "启用",
      },
      basePriceRules: {
        basePrice: [
          { required: true, message: "请输入基础价格", trigger: "blur" },
        ],
      },
      specialDateForm: {
        date: "",
        price: 0,
        remark: "",
      },
      seasonalForm: {
        season: "旺季",
        startDate: "",
        endDate: "",
        addPercent: 20,
      },
      batchForm: {
        roomTypeIds: [],
        adjustType: "fixed",
        basePriceAdjust: 0,
        weekendAddAdjust: 0,
        holidayAddAdjust: 0,
      },
      batchRules: {
        roomTypeIds: [
          { required: true, message: "请选择房型", trigger: "change" },
        ],
      },
    };
  },
  created() {
    this.getRoomTypeList();
    this.getStatusList();
    this.fetchList();
  },
  methods: {
    async fetchList() {
      this.loading = true;
      try {
        const res = await getPriceStrategyList({
          ...this.searchForm,
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
        });
        if (res.code === 200) {
          this.strategyList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取价格策略列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async getRoomTypeList() {
      try {
        const res = await getPriceRoomTypeList();
        if (res.code === 200) {
          this.roomTypeList = res.data;
        }
      } catch (error) {
        console.error("获取房型列表失败:", error);
      }
    },
    async getStatusList() {
      try {
        const res = await getPriceStatusList();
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
        roomTypeName: "",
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
    editBasePrice(row) {
      this.currentStrategy = row;
      this.basePriceForm = {
        id: row.id,
        roomTypeName: row.roomTypeName,
        basePrice: row.basePrice,
        weekendAdd: row.weekendAdd,
        holidayAdd: row.holidayAdd,
        status: row.status,
      };
      this.basePriceDialogVisible = true;
    },
    async saveBasePrice() {
      try {
        await this.$refs.basePriceFormRef.validate();
        const res = await updatePriceStrategy({
          id: this.basePriceForm.id,
          basePrice: this.basePriceForm.basePrice,
          weekendAdd: this.basePriceForm.weekendAdd,
          holidayAdd: this.basePriceForm.holidayAdd,
          status: this.basePriceForm.status,
        });
        if (res.code === 200) {
          this.$message.success("保存成功");
          this.basePriceDialogVisible = false;
          this.fetchList();
        }
      } catch (error) {
        if (error !== false) {
          console.error("保存失败:", error);
        }
      }
    },
    editSpecialDate(row) {
      this.currentStrategy = row;
      this.currentSpecialDates = row.specialDates ? [...row.specialDates] : [];
      this.specialDateForm = {
        date: "",
        price: row.basePrice,
        remark: "",
      };
      this.specialDateDialogVisible = true;
    },
    addSpecialDate() {
      if (!this.specialDateForm.date) {
        this.$message.warning("请选择日期");
        return;
      }
      if (!this.specialDateForm.price || this.specialDateForm.price <= 0) {
        this.$message.warning("请输入有效价格");
        return;
      }
      const exists = this.currentSpecialDates.find(
        (d) => d.date === this.specialDateForm.date
      );
      if (exists) {
        this.$message.warning("该日期已存在");
        return;
      }
      this.currentSpecialDates.push({
        date: this.specialDateForm.date,
        price: this.specialDateForm.price,
        remark: this.specialDateForm.remark,
      });
      this.specialDateForm = {
        date: "",
        price: this.currentStrategy.basePrice,
        remark: "",
      };
    },
    deleteSpecialDate(index) {
      this.currentSpecialDates.splice(index, 1);
    },
    async saveSpecialDates() {
      try {
        const res = await updateSpecialDate({
          id: this.currentStrategy.id,
          specialDates: this.currentSpecialDates,
        });
        if (res.code === 200) {
          this.$message.success("保存成功");
          this.specialDateDialogVisible = false;
          this.fetchList();
        }
      } catch (error) {
        console.error("保存失败:", error);
      }
    },
    editSeasonal(row) {
      this.currentStrategy = row;
      this.currentSeasonals = row.seasonalAdjustments ? [...row.seasonalAdjustments] : [];
      this.seasonalForm = {
        season: "旺季",
        startDate: "",
        endDate: "",
        addPercent: 20,
      };
      this.seasonalDialogVisible = true;
    },
    addSeasonal() {
      if (!this.seasonalForm.startDate || !this.seasonalForm.endDate) {
        this.$message.warning("请选择日期范围");
        return;
      }
      this.currentSeasonals.push({
        season: this.seasonalForm.season,
        startDate: this.seasonalForm.startDate,
        endDate: this.seasonalForm.endDate,
        addPercent: this.seasonalForm.addPercent,
      });
    },
    deleteSeasonal(index) {
      this.currentSeasonals.splice(index, 1);
    },
    async saveSeasonals() {
      try {
        const res = await updateSeasonal({
          id: this.currentStrategy.id,
          seasonalAdjustments: this.currentSeasonals,
        });
        if (res.code === 200) {
          this.$message.success("保存成功");
          this.seasonalDialogVisible = false;
          this.fetchList();
        }
      } catch (error) {
        console.error("保存失败:", error);
      }
    },
    showBatchDialog() {
      this.batchForm = {
        roomTypeIds: [],
        adjustType: "fixed",
        basePriceAdjust: 0,
        weekendAddAdjust: 0,
        holidayAddAdjust: 0,
      };
      this.batchDialogVisible = true;
    },
    async executeBatchUpdate() {
      try {
        await this.$refs.batchFormRef.validate();
        await this.$confirm(
          `确定要对选中的 ${this.batchForm.roomTypeIds.length} 个房型执行批量调价吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await batchUpdatePriceStrategy({
          roomTypeIds: this.batchForm.roomTypeIds,
          adjustType: this.batchForm.adjustType,
          basePriceAdjust: this.batchForm.basePriceAdjust,
          weekendAddAdjust: this.batchForm.weekendAddAdjust,
          holidayAddAdjust: this.batchForm.holidayAddAdjust,
        });
        if (res.code === 200) {
          this.$message.success("批量调价成功");
          this.batchDialogVisible = false;
          this.fetchList();
        }
      } catch (error) {
        if (error !== "cancel" && error !== false) {
          console.error("批量调价失败:", error);
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.price-strategy-container {
  padding: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .price-text {
    color: #fa541c;
    font-weight: bold;
  }

  .add-text {
    color: #f56c6c;
    font-weight: bold;
  }

  .minus-text {
    color: #67c23a;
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

  .dialog-content-wrapper {
    padding-top: 10px;
  }
}

:deep(.detail-dialog) {
  .el-dialog__body {
    padding-top: 20px !important;
    padding-bottom: 20px;
  }
}
</style>
