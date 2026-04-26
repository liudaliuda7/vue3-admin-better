<template>
  <div class="order-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6a23c">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.todayOrders }}</div>
              <div class="stat-label">今日订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.todayCheckIn }}</div>
              <div class="stat-label">今日入住</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67c23a">
              <el-icon><Checked /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.todayCheckOut }}</div>
              <div class="stat-label">今日退房</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f56c6c">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ statistics.totalRevenue }}</div>
              <div class="stat-label">总收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 预订提醒区域 -->
    <div style="margin-bottom: 20px; display: flex; align-items: center">
      <div class="reminder-button-wrapper">
        <el-badge
          class="pulse-badge"
          :value="reminders?.total || 0"
          :max="99"
          v-if="reminders?.total > 0"
          :hidden="reminders?.total === 0"
        >
          <el-button
            type="warning"
            :icon="Bell"
            @click="showReminders"
          >
            预订提醒
          </el-button>
        </el-badge>
        <el-button
          type="warning"
          :icon="Bell"
          @click="showReminders"
          v-else
        >
          预订提醒
        </el-button>
      </div>
      <span v-if="reminders?.total > 0" style="margin-left: 10px; color: #e6a23c">
        共有 {{ reminders.total }} 条待处理提醒（今日入住：{{ reminders.todayCheckIns?.length || 0 }}，明日入住：{{ reminders.tomorrowCheckIns?.length || 0 }}，待确认：{{ reminders.pendingOrders?.length || 0 }}）
      </span>
    </div>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="showAddDialog">
              <el-icon><Plus /></el-icon>
              新建订单
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索表单 -->
      <div class="search-wrapper">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="订单号">
            <el-input
              v-model="searchForm.orderNo"
              placeholder="请输入订单号"
              clearable
              style="width: 150px"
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
              <el-option
                v-for="item in statusList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="来源">
            <el-select
              v-model="searchForm.source"
              placeholder="请选择来源"
              clearable
              style="width: 120px"
            >
              <el-option
                v-for="item in sourceList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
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
          <el-form-item label="金额范围">
            <el-input-number
              v-model="searchForm.minPrice"
              :min="0"
              placeholder="最低"
              :precision="0"
              controls-position="right"
              style="width: 100px"
            />
            <span style="margin: 0 5px">-</span>
            <el-input-number
              v-model="searchForm.maxPrice"
              :min="0"
              placeholder="最高"
              :precision="0"
              controls-position="right"
              style="width: 100px"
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
      </div>

      <!-- 订单列表 -->
      <el-table
        :data="orderList"
        style="width: 100%"
        row-key="id"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="orderNo" label="订单号" width="180" fixed="left" />
        <el-table-column prop="customerName" label="客户姓名" width="100" />
        <el-table-column prop="customerPhone" label="联系电话" width="120" />
        <el-table-column prop="roomType" label="房型" width="100" />
        <el-table-column prop="roomNumber" label="房间号" width="80" />
        <el-table-column prop="checkInDate" label="入住日期" width="110" />
        <el-table-column prop="checkOutDate" label="退房日期" width="110" />
        <el-table-column prop="nights" label="晚数" width="60">
          <template #default="{ row }">
            {{ row.nights }}晚
          </template>
        </el-table-column>
        <el-table-column prop="adults" label="人数" width="80">
          <template #default="{ row }">
            {{ row.adults }}成人{{ row.children > 0 ? `/${row.children}儿童` : '' }}
          </template>
        </el-table-column>
        <el-table-column prop="totalPrice" label="总金额" width="100">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.totalPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="payMethod" label="支付方式" width="100" />
        <el-table-column prop="source" label="来源" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="viewDetail(row)">详情</el-button>
            <el-button type="text" @click="viewStatusHistory(row)">历史</el-button>
            <el-button
              v-if="row.status === '待确认'"
              type="text"
              class="text-primary"
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.status === '已确认'"
              type="text"
              @click="handleCheckIn(row)"
            >
              入住
            </el-button>
            <el-button
              v-if="row.status === '已入住'"
              type="text"
              @click="handleCheckOut(row)"
            >
              退房
            </el-button>
            <el-button
              v-if="['待确认', '已确认'].includes(row.status)"
              type="text"
              class="text-warning"
              @click="handleCancel(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === '已取消'"
              type="text"
              class="text-danger"
              @click="handleDelete(row)"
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

    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="订单详情"
      width="800px"
      class="detail-dialog"
    >
      <div class="dialog-content-wrapper">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ detailOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detailOrder.status)">
              {{ detailOrder.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="客户姓名">{{ detailOrder.customerName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ detailOrder.customerPhone }}</el-descriptions-item>
          <el-descriptions-item label="房型">{{ detailOrder.roomType }}</el-descriptions-item>
          <el-descriptions-item label="房间号">{{ detailOrder.roomNumber }}</el-descriptions-item>
          <el-descriptions-item label="入住日期">{{ detailOrder.checkInDate }}</el-descriptions-item>
          <el-descriptions-item label="退房日期">{{ detailOrder.checkOutDate }}</el-descriptions-item>
          <el-descriptions-item label="入住人数">{{ detailOrder.adults }}成人{{ detailOrder.children > 0 ? `/${detailOrder.children}儿童` : '' }}</el-descriptions-item>
          <el-descriptions-item label="入住天数">{{ detailOrder.nights }}晚</el-descriptions-item>
          <el-descriptions-item label="单价">¥{{ detailOrder.basePrice }}/晚</el-descriptions-item>
          <el-descriptions-item label="总金额">
            <span class="detail-price">¥{{ detailOrder.totalPrice }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ detailOrder.payMethod }}</el-descriptions-item>
          <el-descriptions-item label="订单来源">{{ detailOrder.source }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ detailOrder.createTime }}</el-descriptions-item>
          <el-descriptions-item label="确认时间">{{ detailOrder.confirmTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="入住时间">{{ detailOrder.checkInTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="退房时间">{{ detailOrder.checkOutTime || '-' }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left" style="margin: 20px 0">备注</el-divider>
        <div class="remark-detail">
          {{ detailOrder.remark || '无' }}
        </div>
      </div>
    </el-dialog>

    <!-- 预订确认对话框 -->
    <el-dialog
      v-model="confirmDialogVisible"
      title="预订确认"
      width="700px"
      destroy-on-close
    >
      <div v-if="confirmDetail" class="confirm-detail">
        <!-- 确认截止时间 -->
        <el-alert
          title="确认截止时间"
          :type="confirmDetail.confirmDeadline < new Date().toISOString().split('T')[0] ? 'error' : 'warning'"
          style="margin-bottom: 20px"
          show-icon
        >
          <template #default>
            请在 <strong>{{ confirmDetail.confirmDeadline }}</strong> 之前完成确认
          </template>
        </el-alert>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ confirmDetail.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(confirmDetail.status)">
              {{ confirmDetail.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="客户姓名">{{ confirmDetail.customerName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ confirmDetail.customerPhone }}</el-descriptions-item>
          <el-descriptions-item label="房型">{{ confirmDetail.roomType }}</el-descriptions-item>
          <el-descriptions-item label="房间号">{{ confirmDetail.roomNumber }}</el-descriptions-item>
          <el-descriptions-item label="入住日期">{{ confirmDetail.checkInDate }}</el-descriptions-item>
          <el-descriptions-item label="退房日期">{{ confirmDetail.checkOutDate }}</el-descriptions-item>
          <el-descriptions-item label="入住天数">{{ confirmDetail.nights }}晚</el-descriptions-item>
          <el-descriptions-item label="入住人数">{{ confirmDetail.adults }}成人{{ confirmDetail.children > 0 ? `/${confirmDetail.children}儿童` : '' }}</el-descriptions-item>
          <el-descriptions-item label="基础房价">¥{{ confirmDetail.basePrice }}/晚</el-descriptions-item>
          <el-descriptions-item label="总金额">
            <span class="detail-price">¥{{ confirmDetail.totalPrice }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left" style="margin: 20px 0">预订确认信息</el-divider>

        <!-- 押金和预授权金额 -->
        <el-row :gutter="20" style="margin-bottom: 20px">
          <el-col :span="12">
            <el-card shadow="never">
              <template #header>
                <span style="font-weight: bold">押金金额</span>
              </template>
              <div class="amount-info">
                <span class="amount-value">¥{{ confirmDetail.deposit || Math.floor(confirmDetail.basePrice * 0.3) }}</span>
                <span class="amount-label">（基础房价30%）</span>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="never">
              <template #header>
                <span style="font-weight: bold">预授权金额</span>
              </template>
              <div class="amount-info">
                <span class="amount-value">¥{{ confirmDetail.preAuthorization || confirmDetail.totalPrice }}</span>
                <span class="amount-label">（总房费全额）</span>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-form :model="confirmForm" label-width="100px">
          <el-form-item label="是否预授权">
            <el-radio-group v-model="confirmForm.preAuthorized">
              <el-radio :value="true">已完成预授权</el-radio>
              <el-radio :value="false">无需预授权</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="确认备注">
            <el-input
              v-model="confirmForm.remark"
              type="textarea"
              :rows="2"
              placeholder="请输入确认备注（可选）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="confirmDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitConfirm">
            <el-icon><Check /></el-icon>
            确认预订
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 状态历史记录对话框 -->
    <el-dialog
      v-model="historyDialogVisible"
      title="订单状态历史"
      width="600px"
      destroy-on-close
    >
      <el-timeline v-if="statusHistory.length > 0">
        <el-timeline-item
          v-for="(item, index) in statusHistory"
          :key="item.id"
          :type="getStatusType(item.status)"
          :timestamp="item.operateTime"
          placement="top"
        >
          <el-card>
            <h4 style="margin-bottom: 10px">
              <el-tag :type="getStatusType(item.status)">{{ item.status }}</el-tag>
            </h4>
            <p style="margin: 5px 0">
              <span style="color: #909399">操作人：</span>{{ item.operator }}
            </p>
            <p v-if="item.remark" style="margin: 5px 0">
              <span style="color: #909399">备注：</span>{{ item.remark }}
            </p>
            <p v-if="item.preAuthorized !== undefined" style="margin: 5px 0">
              <span style="color: #909399">预授权：</span>
              <el-tag :type="item.preAuthorized ? 'success' : 'info'">
                {{ item.preAuthorized ? '已完成' : '未授权' }}
              </el-tag>
            </p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无状态变更记录" />
    </el-dialog>

    <!-- 预订提醒弹窗 -->
    <el-dialog
      v-model="reminderDialogVisible"
      title="预订提醒"
      width="700px"
      destroy-on-close
    >
      <div v-if="reminders">
        <el-alert
          v-if="reminders.total > 0"
          :title="`共有 ${reminders.total} 条待处理提醒`"
          type="warning"
          show-icon
          style="margin-bottom: 20px"
        />

        <el-tabs v-model="activeTab" type="card">
          <!-- 今日入住提醒 -->
          <el-tab-pane
            :label="`今日入住 (${reminders.todayCheckIns?.length || 0})`"
            name="today"
          >
            <el-table
              v-if="reminders.todayCheckIns && reminders.todayCheckIns.length > 0"
              :data="reminders.todayCheckIns"
              stripe
            >
              <el-table-column prop="orderNo" label="订单号" width="160" />
              <el-table-column prop="customerName" label="客户姓名" width="100" />
              <el-table-column prop="roomType" label="房型" width="100" />
              <el-table-column prop="roomNumber" label="房间号" width="80" />
              <el-table-column prop="customerPhone" label="联系电话" width="120" />
            </el-table>
            <el-empty v-else description="暂无今日入住提醒" />
          </el-tab-pane>

          <!-- 待确认订单 -->
          <el-tab-pane
            :label="`待确认 (${reminders.pendingOrders?.length || 0})`"
            name="pending"
          >
            <el-table
              v-if="reminders.pendingOrders && reminders.pendingOrders.length > 0"
              :data="reminders.pendingOrders"
              stripe
            >
              <el-table-column prop="orderNo" label="订单号" width="160" />
              <el-table-column prop="customerName" label="客户姓名" width="100" />
              <el-table-column prop="roomType" label="房型" width="100" />
              <el-table-column prop="roomNumber" label="房间号" width="80" />
              <el-table-column prop="customerPhone" label="联系电话" width="120" />
              <el-table-column label="操作" width="100">
                <template #default="{ row }">
                  <el-button type="text" @click="quickConfirmFromReminder(row)">
                    去确认
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-else description="暂无待确认订单" />
          </el-tab-pane>

          <!-- 明日入住提醒 -->
          <el-tab-pane
            :label="`明日入住 (${reminders.tomorrowCheckIns?.length || 0})`"
            name="tomorrow"
          >
            <el-table
              v-if="reminders.tomorrowCheckIns && reminders.tomorrowCheckIns.length > 0"
              :data="reminders.tomorrowCheckIns"
              stripe
            >
              <el-table-column prop="orderNo" label="订单号" width="160" />
              <el-table-column prop="customerName" label="客户姓名" width="100" />
              <el-table-column prop="roomType" label="房型" width="100" />
              <el-table-column prop="roomNumber" label="房间号" width="80" />
              <el-table-column prop="customerPhone" label="联系电话" width="120" />
            </el-table>
            <el-empty v-else description="暂无明日入住提醒" />
          </el-tab-pane>
        </el-tabs>

        <el-empty v-if="reminders.total === 0" description="暂无预订提醒" />
      </div>
    </el-dialog>

    <!-- 新建订单对话框 -->
    <el-dialog
      v-model="addDialogVisible"
      title="新建订单"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="orderFormRef"
        :model="orderForm"
        :rules="orderRules"
        label-width="100px"
      >
        <el-form-item label="客户姓名" prop="customerName">
          <el-input v-model="orderForm.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="customerPhone">
          <el-input v-model="orderForm.customerPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="房型" prop="roomType">
          <el-select
            v-model="orderForm.roomType"
            placeholder="请选择房型"
            style="width: 100%"
            @change="handleRoomTypeChange"
          >
            <el-option
              v-for="item in roomTypes"
              :key="item.id"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="房间号" prop="roomNumber">
          <el-select
            v-model="orderForm.roomNumber"
            placeholder="请选择房间号"
            style="width: 100%"
          >
            <el-option
              v-for="room in availableRooms"
              :key="room.id"
              :label="room.roomNumber"
              :value="room.roomNumber"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入住日期" prop="checkInDate">
          <el-date-picker
            v-model="orderForm.checkInDate"
            type="date"
            placeholder="选择入住日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="退房日期" prop="checkOutDate">
          <el-date-picker
            v-model="orderForm.checkOutDate"
            type="date"
            placeholder="选择退房日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="成人数量" prop="adults">
              <el-input-number
                v-model="orderForm.adults"
                :min="1"
                :max="10"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="儿童数量" prop="children">
              <el-input-number
                v-model="orderForm.children"
                :min="0"
                :max="10"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="支付方式" prop="payMethod">
          <el-select
            v-model="orderForm.payMethod"
            placeholder="请选择支付方式"
            style="width: 100%"
          >
            <el-option label="微信支付" value="微信支付" />
            <el-option label="支付宝" value="支付宝" />
            <el-option label="银行卡" value="银行卡" />
            <el-option label="现金" value="现金" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单来源" prop="source">
          <el-select
            v-model="orderForm.source"
            placeholder="请选择订单来源"
            style="width: 100%"
          >
            <el-option label="线上预订" value="线上预订" />
            <el-option label="到店预订" value="到店预订" />
            <el-option label="电话预订" value="电话预订" />
            <el-option label="第三方平台" value="第三方平台" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="orderForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveOrder">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Plus, Document, User, Checked, Check, Money, Bell, Clock, Warning } from "@element-plus/icons-vue";
import {
  getOrderList,
  addOrder,
  confirmOrder,
  checkInOrder,
  checkOutOrder,
  cancelOrder,
  deleteOrder,
  getOrderStatusList,
  getOrderSourceList,
  getOrderStatistics,
  getOrderConfirmDetail,
  getOrderStatusHistory,
  getUpcomingReminders,
} from "@/api/order";
import { getRoomList } from "@/api/room";
import { getAllRoomTypes } from "@/api/roomType";

const STORAGE_KEY = "homestay_order_status_history";

function getStorageHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
}

function saveStorageHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error("保存状态历史失败:", e);
  }
}

function addHistoryRecord(orderId, newStatus, previousStatus, operator, remark, extraInfo = {}) {
  const history = getStorageHistory();
  if (!history[orderId]) {
    history[orderId] = [];
  }

  const now = new Date();
  const operateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  const record = {
    id: history[orderId].length + 1,
    status: newStatus,
    previousStatus: previousStatus,
    operator: operator,
    operateTime: operateTime,
    remark: remark || '',
    ...extraInfo,
  };

  history[orderId].push(record);
  saveStorageHistory(history);
  return record;
}

function getOrderHistory(orderId) {
  const history = getStorageHistory();
  return history[orderId] || [];
}

export default {
  name: "Order",
  components: {
    Search,
    Plus,
    Document,
    User,
    Checked,
    Check,
    Money,
    Bell,
    Clock,
    Warning,
  },
  data() {
    return {
      loading: false,
      orderList: [],
      statistics: {
        todayOrders: 0,
        todayCheckIn: 0,
        todayCheckOut: 0,
        totalRevenue: 0,
      },
      statusList: [],
      sourceList: [],
      roomTypes: [],
      availableRooms: [],
      searchForm: {
        orderNo: "",
        customerName: "",
        status: "",
        source: "",
        dateRange: [],
        minPrice: null,
        maxPrice: null,
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      detailDialogVisible: false,
      addDialogVisible: false,
      confirmDialogVisible: false,
      historyDialogVisible: false,
      reminderDialogVisible: false,
      detailOrder: {},
      confirmDetail: null,
      statusHistory: [],
      reminders: null,
      currentConfirmId: null,
      activeTab: "today",
      confirmForm: {
        preAuthorized: true,
        remark: '',
      },
      orderForm: {
        customerName: "",
        customerPhone: "",
        roomType: "",
        roomNumber: "",
        checkInDate: "",
        checkOutDate: "",
        adults: 1,
        children: 0,
        payMethod: "",
        source: "",
        remark: "",
      },
      orderRules: {
        customerName: [
          { required: true, message: "请输入客户姓名", trigger: "blur" },
        ],
        customerPhone: [
          { required: true, message: "请输入联系电话", trigger: "blur" },
        ],
        roomType: [
          { required: true, message: "请选择房型", trigger: "change" },
        ],
        checkInDate: [
          { required: true, message: "请选择入住日期", trigger: "change" },
        ],
        checkOutDate: [
          { required: true, message: "请选择退房日期", trigger: "change" },
        ],
      },
    };
  },
  created() {
    this.getStatusList();
    this.getSourceList();
    this.getRoomTypes();
    this.getAvailableRooms();
    this.fetchStatistics();
    this.fetchList();
    this.fetchReminders();
  },
  methods: {
    async fetchList() {
      this.loading = true;
      try {
        const params = {
          orderNo: this.searchForm.orderNo,
          customerName: this.searchForm.customerName,
          status: this.searchForm.status,
          source: this.searchForm.source,
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
        };

        if (this.searchForm.dateRange && this.searchForm.dateRange.length === 2) {
          params.startDate = this.searchForm.dateRange[0];
          params.endDate = this.searchForm.dateRange[1];
        }

        if (this.searchForm.minPrice !== null && this.searchForm.minPrice !== undefined) {
          params.minPrice = this.searchForm.minPrice;
        }

        if (this.searchForm.maxPrice !== null && this.searchForm.maxPrice !== undefined) {
          params.maxPrice = this.searchForm.maxPrice;
        }

        const res = await getOrderList(params);
        if (res.code === 200) {
          this.orderList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取订单列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async fetchStatistics() {
      try {
        const res = await getOrderStatistics();
        if (res.code === 200) {
          this.statistics = res.data;
        }
      } catch (error) {
        console.error("获取统计数据失败:", error);
      }
    },
    async getStatusList() {
      try {
        const res = await getOrderStatusList();
        if (res.code === 200) {
          this.statusList = res.data;
        }
      } catch (error) {
        console.error("获取状态列表失败:", error);
      }
    },
    async getSourceList() {
      try {
        const res = await getOrderSourceList();
        if (res.code === 200) {
          this.sourceList = res.data;
        }
      } catch (error) {
        console.error("获取来源列表失败:", error);
      }
    },
    async getRoomTypes() {
      try {
        const res = await getAllRoomTypes();
        if (res.code === 200) {
          this.roomTypes = res.data;
        }
      } catch (error) {
        console.error("获取房型列表失败:", error);
      }
    },
    async getAvailableRooms() {
      try {
        const res = await getRoomList({
          status: "空闲",
          pageNo: 1,
          pageSize: 100,
        });
        if (res.code === 200) {
          this.availableRooms = res.data;
        }
      } catch (error) {
        console.error("获取可用房间失败:", error);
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
        status: "",
        source: "",
        dateRange: [],
        minPrice: null,
        maxPrice: null,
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
    getStatusType(status) {
      const typeMap = {
        待确认: "warning",
        已确认: "primary",
        已入住: "success",
        已退房: "info",
        已完成: "",
        已取消: "danger",
      };
      return typeMap[status] || "info";
    },
    viewDetail(row) {
      this.detailOrder = { ...row };
      this.detailDialogVisible = true;
    },
    showAddDialog() {
      this.orderForm = {
        customerName: "",
        customerPhone: "",
        roomType: "",
        roomNumber: "",
        checkInDate: "",
        checkOutDate: "",
        adults: 1,
        children: 0,
        payMethod: "",
        source: "",
        remark: "",
      };
      this.addDialogVisible = true;
    },
    handleRoomTypeChange(val) {
      this.orderForm.roomNumber = "";
    },
    async handleConfirm(row) {
      try {
        this.currentConfirmId = row.id;
        this.confirmForm = {
          preAuthorized: true,
          remark: '',
        };

        const res = await getOrderConfirmDetail({ id: row.id });
        if (res.code === 200) {
          this.confirmDetail = res.data;
          this.confirmDialogVisible = true;
        }
      } catch (error) {
        console.error("获取确认详情失败:", error);
        this.$message.error("获取订单详情失败");
      }
    },
    async submitConfirm() {
      try {
        const res = await confirmOrder({
          id: this.currentConfirmId,
          confirmRemark: this.confirmForm.remark,
          preAuthorized: this.confirmForm.preAuthorized,
        });
        if (res.code === 200) {
          addHistoryRecord(
            this.currentConfirmId,
            '已确认',
            '待确认',
            '管理员',
            this.confirmForm.remark,
            { preAuthorized: this.confirmForm.preAuthorized }
          );
          this.$message.success("确认成功");
          this.confirmDialogVisible = false;
          this.fetchList();
          this.fetchStatistics();
          this.fetchReminders();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("确认失败");
        }
      }
    },
    async viewStatusHistory(row) {
      const history = getOrderHistory(row.id);
      this.statusHistory = history;
      this.historyDialogVisible = true;
    },
    async fetchReminders() {
      try {
        const res = await getUpcomingReminders();
        if (res.code === 200) {
          this.reminders = res.data;
        }
      } catch (error) {
        console.error("获取提醒失败:", error);
      }
    },
    async showReminders() {
      await this.fetchReminders();
      this.reminderDialogVisible = true;
    },
    quickConfirmFromReminder(row) {
      this.reminderDialogVisible = false;
      this.handleConfirm(row);
    },
    async handleCheckIn(row) {
      try {
        await this.$confirm(
          `确定要为订单号为 "${row.orderNo}" 的订单办理入住吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await checkInOrder({ id: row.id });
        if (res.code === 200) {
          addHistoryRecord(
            row.id,
            '已入住',
            row.status,
            '管理员',
            '办理入住'
          );
          this.$message.success("入住成功");
          this.fetchList();
          this.fetchStatistics();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("入住失败");
        }
      }
    },
    async handleCheckOut(row) {
      try {
        await this.$confirm(
          `确定要为订单号为 "${row.orderNo}" 的订单办理退房吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await checkOutOrder({ id: row.id });
        if (res.code === 200) {
          addHistoryRecord(
            row.id,
            '已退房',
            row.status,
            '管理员',
            '办理退房'
          );
          this.$message.success("退房成功");
          this.fetchList();
          this.fetchStatistics();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("退房失败");
        }
      }
    },
    async handleCancel(row) {
      try {
        await this.$confirm(
          `确定要取消订单号为 "${row.orderNo}" 的订单吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await cancelOrder({ id: row.id });
        if (res.code === 200) {
          addHistoryRecord(
            row.id,
            '已取消',
            row.status,
            '管理员',
            '取消订单'
          );
          this.$message.success("取消成功");
          this.fetchList();
          this.fetchStatistics();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("取消失败");
        }
      }
    },
    async handleDelete(row) {
      try {
        await this.$confirm(
          `确定要删除订单号为 "${row.orderNo}" 的订单吗？`,
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        );
        const res = await deleteOrder({ id: row.id });
        if (res.code === 200) {
          this.$message.success("删除成功");
          this.fetchList();
          this.fetchStatistics();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("删除失败");
        }
      }
    },
    async saveOrder() {
      try {
        await this.$refs.orderFormRef.validate();
        const res = await addOrder(this.orderForm);
        if (res.code === 200) {
          this.$message.success("创建成功");
          this.addDialogVisible = false;
          this.fetchList();
          this.fetchStatistics();
          this.getAvailableRooms();
        }
      } catch (error) {
        if (error !== false) {
          console.error("创建订单失败:", error);
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.order-container {
  padding: 20px;

  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;

      .stat-icon {
        width: 50px;
        height: 50px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 24px;
      }

      .stat-info {
        margin-left: 15px;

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

  .price-text {
    color: #fa541c;
    font-weight: bold;
  }

  .text-warning {
    color: #e6a23c !important;
  }

  .text-danger {
    color: #f56c6c !important;
  }

  .pagination-container {
    margin-top: 20px;
    text-align: right;
  }

  .detail-price {
    font-size: 18px;
    font-weight: bold;
    color: #fa541c;
  }

  .remark-detail {
    line-height: 1.8;
    color: #666;
    padding: 10px 0;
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

.confirm-detail {
  .amount-info {
    text-align: center;

    .amount-value {
      font-size: 24px;
      font-weight: bold;
      color: #fa541c;
    }

    .amount-label {
      font-size: 12px;
      color: #909399;
      margin-left: 5px;
    }
  }
}

.text-primary {
  color: #409eff !important;
}

/* 呼吸动画角标 */
.pulse-badge {
  :deep(.el-badge__content) {
    animation: pulse-scale 1.5s ease-in-out infinite;
    top: -12px;
    right: -10px;
  }
}

@keyframes pulse-scale {
  0% {
    transform: scale(0.7);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
  100% {
    transform: scale(0.7);
    opacity: 0.7;
  }
}

/* 提醒按钮容器 */
.reminder-button-wrapper {
  position: relative;
  display: inline-block;
}

/* el-divider样式 */
:deep(.el-divider) {
  .el-divider__text {
    padding-left: 0 !important;
  }
}

/* 所有弹窗body padding */
:deep(.el-dialog) {
  .el-dialog__body {
    padding: 20px !important;
  }
}
</style>
