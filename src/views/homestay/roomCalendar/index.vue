<template>
  <div class="room-calendar-container">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon total-icon">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ calendarStats.totalRooms }}</div>
              <div class="stat-label">总房间数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon available-icon">
              <el-icon><CircleCheckFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value stat-available">{{ calendarStats.totalAvailable }}</div>
              <div class="stat-label">可订房间</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon booked-icon">
              <el-icon><CircleCloseFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value stat-booked">{{ calendarStats.totalBooked }}</div>
              <div class="stat-label">已订房间</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon rate-icon">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value stat-rate">{{ calendarStats.occupancyRate }}</div>
              <div class="stat-label">入住率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span>房态日历</span>
            <div class="status-legend">
              <span class="legend-item">
                <span class="legend-color available"></span>
                可订
              </span>
              <span class="legend-item">
                <span class="legend-color tight"></span>
                紧张
              </span>
              <span class="legend-item">
                <span class="legend-color booked"></span>
                已订
              </span>
              <span class="legend-item">
                <span class="legend-color maintenance"></span>
                维修
              </span>
            </div>
          </div>
          <div class="header-actions">
            <el-button-group>
              <el-button @click="changeMonth(-1)">
                <el-icon><ArrowLeft /></el-icon>
              </el-button>
              <el-button @click="goToToday">今天</el-button>
              <el-button @click="changeMonth(1)">
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </el-button-group>
            <span class="month-display">{{ currentYear }}年{{ currentMonth }}月</span>
          </div>
        </div>
      </template>

      <div class="calendar-wrapper">
        <div class="calendar-weekdays">
          <div v-for="day in weekDays" :key="day" class="weekday-header">
            周{{ day }}
          </div>
        </div>
        <div class="calendar-days">
          <div
            v-for="(day, index) in calendarDays"
            :key="index"
            class="day-cell"
            :class="{
              'other-month': day.isOtherMonth,
              'today': day.isToday,
              'selected': selectedDate === day.date,
            }"
            @click="selectDate(day)"
          >
            <div class="day-number" :class="{ 'today-text': day.isToday }">
              {{ day.day }}
            </div>
            <div class="day-room-types" v-if="!day.isOtherMonth">
              <div
                v-for="rt in day.roomTypes"
                :key="rt.roomTypeId"
                class="room-type-badge"
                :class="getStatusClass(rt.status)"
              >
                <span class="rt-name">{{ rt.roomTypeName }}</span>
                <span class="rt-price">¥{{ rt.currentPrice }}</span>
                <span class="rt-count">
                  <span class="available-count">{{ rt.availableCount }}</span>
                  /{{ rt.totalCount }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      :title="`${selectedDate} 房态详情`"
      width="800px"
      class="detail-dialog"
    >
      <div class="dialog-content-wrapper">
        <div class="date-info">
          <el-tag size="large">星期{{ selectedWeekDay }}</el-tag>
          <el-tag v-if="selectedIsWeekend" type="warning" size="large" style="margin-left: 10px">
            周末加价
          </el-tag>
          <el-tag v-if="selectedIsToday" type="success" size="large" style="margin-left: 10px">
            今天
          </el-tag>
        </div>

        <el-tabs v-model="activeTab">
          <el-tab-pane
            v-for="rt in dayDetail.roomDetails"
            :key="rt.roomTypeId"
            :label="`${rt.roomTypeName} (${rt.availableCount}/${rt.totalCount}可订)`"
            :name="String(rt.roomTypeId)"
          >
            <div class="room-grid">
              <div
                v-for="room in rt.rooms"
                :key="room.roomNumber"
                class="room-card"
                :class="`status-${room.status}`"
                @click="handleRoomClick(room, rt)"
              >
                <div class="room-number">{{ room.roomNumber }}</div>
                <div class="room-price">¥{{ room.price }}</div>
                <div class="room-status">
                  <span :class="`status-text-${room.status}`">
                    {{ getStatusText(room.status) }}
                  </span>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>

        <div class="quick-actions" v-if="selectedRoom">
          <el-divider>快速操作</el-divider>
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="quick-action-item">
                <div class="action-label">房型</div>
                <div class="action-value">{{ selectedRoomType?.roomTypeName }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="quick-action-item">
                <div class="action-label">房间号</div>
                <div class="action-value">{{ selectedRoom.roomNumber }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="quick-action-item">
                <div class="action-label">房价</div>
                <div class="action-value amount-text">¥{{ selectedRoom.price }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="quick-action-item">
                <el-button
                  v-if="selectedRoom.status === 'available'"
                  type="primary"
                  size="small"
                  @click="quickBook"
                >
                  快速预订
                </el-button>
                <el-button
                  v-else-if="selectedRoom.status === 'booked'"
                  size="small"
                  @click="viewOrder"
                >
                  查看订单
                </el-button>
                <el-button
                  v-else-if="selectedRoom.status === 'maintenance'"
                  type="warning"
                  size="small"
                  @click="endMaintenance"
                >
                  结束维修
                </el-button>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-dialog>

    <el-dialog
      v-model="bookDialogVisible"
      title="快速预订"
      width="500px"
    >
      <el-form
        ref="bookFormRef"
        :model="bookForm"
        :rules="bookRules"
        label-width="100px"
      >
        <el-form-item label="房型">
          <span>{{ selectedRoomType?.roomTypeName }}</span>
        </el-form-item>
        <el-form-item label="房间号">
          <span>{{ selectedRoom.roomNumber }}</span>
        </el-form-item>
        <el-form-item label="入住日期">
          <span>{{ selectedDate }}</span>
        </el-form-item>
        <el-form-item label="房价">
          <span class="amount-text">¥{{ selectedRoom.price }}</span>
        </el-form-item>
        <el-form-item label="客户姓名" prop="customerName">
          <el-input v-model="bookForm.customerName" placeholder="请输入客户姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="bookForm.phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="入住天数" prop="nights">
          <el-input-number
            v-model="bookForm.nights"
            :min="1"
            :max="30"
            controls-position="right"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="bookDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmBook">确认预订</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {
  OfficeBuilding,
  CircleCheckFilled,
  CircleCloseFilled,
  TrendCharts,
  ArrowLeft,
  ArrowRight,
} from "@element-plus/icons-vue";
import {
  getRoomCalendarList,
  getRoomCalendarDayDetail,
  getRoomCalendarStatistics,
  getRoomCalendarStatusList,
} from "@/api/roomCalendar";

export default {
  name: "RoomCalendar",
  components: {
    OfficeBuilding,
    CircleCheckFilled,
    CircleCloseFilled,
    TrendCharts,
    ArrowLeft,
    ArrowRight,
  },
  data() {
    return {
      calendarStats: {
        totalRooms: 0,
        totalAvailable: 0,
        totalBooked: 0,
        totalMaintenance: 0,
        occupancyRate: "0%",
      },
      currentYear: new Date().getFullYear(),
      currentMonth: new Date().getMonth() + 1,
      weekDays: ["日", "一", "二", "三", "四", "五", "六"],
      calendarDays: [],
      roomTypes: [],
      selectedDate: "",
      selectedWeekDay: "",
      selectedIsToday: false,
      selectedIsWeekend: false,
      detailDialogVisible: false,
      bookDialogVisible: false,
      dayDetail: {
        roomDetails: [],
      },
      activeTab: "1",
      selectedRoom: null,
      selectedRoomType: null,
      bookForm: {
        customerName: "",
        phone: "",
        nights: 1,
      },
      bookRules: {
        customerName: [
          { required: true, message: "请输入客户姓名", trigger: "blur" },
        ],
        phone: [
          { required: true, message: "请输入手机号", trigger: "blur" },
          { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号", trigger: "blur" },
        ],
      },
    };
  },
  created() {
    this.getStatistics();
    this.loadCalendar();
  },
  methods: {
    getStatusClass(status) {
      return {
        "status-available": status === "available",
        "status-tight": status === "tight",
        "status-booked": status === "booked",
        "status-maintenance": status === "maintenance",
      };
    },
    getStatusText(status) {
      const textMap = {
        available: "可订",
        tight: "紧张",
        booked: "已订",
        maintenance: "维修",
      };
      return textMap[status] || status;
    },
    async getStatistics() {
      try {
        const res = await getRoomCalendarStatistics();
        if (res.code === 200) {
          this.calendarStats = res.data;
        }
      } catch (error) {
        console.error("获取统计数据失败:", error);
      }
    },
    async loadCalendar() {
      try {
        const res = await getRoomCalendarList({
          year: this.currentYear,
          month: this.currentMonth,
        });
        if (res.code === 200) {
          this.roomTypes = res.data.roomTypes;
          this.calendarDays = this.generateCalendarDays(res.data.calendarData);
        }
      } catch (error) {
        console.error("加载日历失败:", error);
      }
    },
    generateCalendarDays(calendarData) {
      const days = []
      const firstDay = new Date(this.currentYear, this.currentMonth - 1, 1)
      const firstDayWeekDay = firstDay.getDay()
      const prevMonth = this.currentMonth === 1 ? 12 : this.currentMonth - 1
      const prevYear = this.currentMonth === 1 ? this.currentYear - 1 : this.currentYear
      const daysInPrevMonth = new Date(prevYear, prevMonth, 0).getDate()

      for (let i = firstDayWeekDay - 1; i >= 0; i--) {
        days.push({
          date: `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(daysInPrevMonth - i).padStart(2, '0')}`,
          day: daysInPrevMonth - i,
          isOtherMonth: true,
          isToday: false,
          weekDay: "",
          roomTypes: [],
        })
      }

      const today = new Date()
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

      calendarData.forEach(day => {
        days.push({
          date: day.date,
          day: parseInt(day.date.split('-')[2]),
          isOtherMonth: false,
          isToday: day.date === todayStr,
          weekDay: day.weekDay,
          roomTypes: day.roomTypes || [],
        })
      })

      return days
    },
    changeMonth(delta) {
      this.currentMonth += delta
      if (this.currentMonth > 12) {
        this.currentMonth = 1
        this.currentYear++
      } else if (this.currentMonth < 1) {
        this.currentMonth = 12
        this.currentYear--
      }
      this.loadCalendar()
    },
    goToToday() {
      const today = new Date()
      this.currentYear = today.getFullYear()
      this.currentMonth = today.getMonth() + 1
      this.loadCalendar()
    },
    selectDate(day) {
      if (day.isOtherMonth) {
        const [year, month] = day.date.split('-')
        this.currentYear = parseInt(year)
        this.currentMonth = parseInt(month)
        this.loadCalendar()
        return
      }

      this.selectedDate = day.date
      this.selectedWeekDay = day.weekDay
      this.selectedIsToday = day.isToday
      this.selectedIsWeekend = day.roomTypes[0]?.isWeekend
      this.selectedRoom = null
      this.selectedRoomType = null

      this.loadDayDetail()
    },
    async loadDayDetail() {
      try {
        const res = await getRoomCalendarDayDetail({ date: this.selectedDate })
        if (res.code === 200) {
          this.dayDetail = res.data
          if (this.dayDetail.roomDetails.length > 0) {
            this.activeTab = String(this.dayDetail.roomDetails[0].roomTypeId)
          }
          this.detailDialogVisible = true
        }
      } catch (error) {
        console.error("加载日期详情失败:", error);
      }
    },
    handleRoomClick(room, roomType) {
      this.selectedRoom = room
      this.selectedRoomType = roomType
    },
    quickBook() {
      if (this.selectedRoom.status !== 'available') {
        this.$message.warning('该房间不可订')
        return
      }
      this.bookForm = {
        customerName: "",
        phone: "",
        nights: 1,
      }
      this.bookDialogVisible = true
    },
    viewOrder() {
      this.$message.info('查看订单功能开发中...')
    },
    endMaintenance() {
      this.$confirm('确定要结束该房间的维修状态吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        this.$message.success('已结束维修状态')
        this.loadDayDetail()
      }).catch(() => {})
    },
    async confirmBook() {
      try {
        await this.$refs.bookFormRef.validate()
        await this.$confirm(
          `确认预订 ${this.selectedRoomType?.roomTypeName} ${this.selectedRoom.roomNumber} 房，入住 ${this.bookForm.nights} 晚？`,
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        this.$message.success('预订成功')
        this.bookDialogVisible = false
        this.detailDialogVisible = false
        this.getStatistics()
        this.loadCalendar()
      } catch (error) {
        if (error !== 'cancel' && error !== false) {
          console.error('预订失败:', error)
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.room-calendar-container {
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

      &.total-icon {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.available-icon {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }

      &.booked-icon {
        background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      }

      &.rate-icon {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }
    }

    .stat-info {
      .stat-value {
        font-size: 24px;
        font-weight: bold;
        color: #303133;

        &.stat-available {
          color: #67c23a;
        }

        &.stat-booked {
          color: #f56c6c;
        }

        &.stat-rate {
          color: #409eff;
        }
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

    .header-left {
      display: flex;
      align-items: center;
    }

    .header-actions {
      display: flex;
      align-items: center;

      .month-display {
        margin-left: 15px;
        font-size: 18px;
        font-weight: bold;
        color: #409eff;
      }
    }

    .status-legend {
      margin-left: 20px;
      display: flex;
      gap: 15px;

      .legend-item {
        display: flex;
        align-items: center;
        font-size: 13px;
        color: #606266;

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 3px;
          margin-right: 5px;

          &.available {
            background-color: #67c23a;
          }

          &.tight {
            background-color: #e6a23c;
          }

          &.booked {
            background-color: #f56c6c;
          }

          &.maintenance {
            background-color: #909399;
          }
        }
      }
    }
  }

  .calendar-wrapper {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    overflow: hidden;

    .calendar-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      background-color: #f5f7fa;

      .weekday-header {
        padding: 12px;
        text-align: center;
        font-weight: bold;
        color: #606266;
        border-right: 1px solid #e4e7ed;

        &:last-child {
          border-right: none;
        }
      }
    }

    .calendar-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      min-height: 400px;

      .day-cell {
        border-right: 1px solid #e4e7ed;
        border-bottom: 1px solid #e4e7ed;
        min-height: 100px;
        padding: 8px;
        cursor: pointer;
        transition: background-color 0.2s;

        &:hover {
          background-color: #f5f7fa;
        }

        &.other-month {
          background-color: #fafafa;
          opacity: 0.5;
          cursor: pointer;
        }

        &.today {
          background-color: #ecf5ff;
        }

        &.selected {
          background-color: #409eff;
          color: #fff;

          .day-number, .today-text {
            color: #fff !important;
          }
        }

        &:nth-child(7n) {
          border-right: none;
        }

        .day-number {
          font-size: 14px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;

          &.today-text {
            color: #409eff;
          }
        }

        .day-room-types {
          display: flex;
          flex-direction: column;
          gap: 4px;

          .room-type-badge {
            font-size: 11px;
            padding: 3px 6px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: space-between;

            &.status-available {
              background-color: #f0f9eb;
              border: 1px solid #e1f3d8;

              .rt-name { color: #67c23a; }
              .rt-price { color: #67c23a; }
              .rt-count { color: #67c23a; }
            }

            &.status-tight {
              background-color: #fdf6ec;
              border: 1px solid #faecd8;

              .rt-name { color: #e6a23c; }
              .rt-price { color: #e6a23c; }
              .rt-count { color: #e6a23c; }
            }

            &.status-booked {
              background-color: #fef0f0;
              border: 1px solid #fde2e2;

              .rt-name { color: #f56c6c; }
              .rt-price { color: #f56c6c; }
              .rt-count { color: #f56c6c; }
            }

            &.status-maintenance {
              background-color: #f4f4f5;
              border: 1px solid #e9e9eb;

              .rt-name { color: #909399; }
              .rt-price { color: #909399; }
              .rt-count { color: #909399; }
            }

            .rt-name {
              font-weight: bold;
            }

            .rt-price {
              margin: 0 4px;
            }

            .rt-count {
              .available-count {
                font-weight: bold;
              }
            }
          }
        }
      }
    }
  }

  .dialog-content-wrapper {
    padding-top: 10px;

    .date-info {
      margin-bottom: 15px;
    }

    .room-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 15px;
      padding: 10px 0;

      .room-card {
        border: 2px solid #e4e7ed;
        border-radius: 8px;
        padding: 15px;
        text-align: center;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          border-color: #409eff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        &.status-available {
          border-color: #67c23a;
          background-color: #f0f9eb;

          &:hover {
            border-color: #67c23a;
            box-shadow: 0 4px 12px rgba(103, 194, 58, 0.2);
          }

          .status-text-available { color: #67c23a; }
        }

        &.status-tight {
          border-color: #e6a23c;
          background-color: #fdf6ec;

          &:hover {
            border-color: #e6a23c;
            box-shadow: 0 4px 12px rgba(230, 162, 60, 0.2);
          }

          .status-text-tight { color: #e6a23c; }
        }

        &.status-booked {
          border-color: #f56c6c;
          background-color: #fef0f0;

          &:hover {
            border-color: #f56c6c;
            box-shadow: 0 4px 12px rgba(245, 108, 108, 0.2);
          }

          .status-text-booked { color: #f56c6c; }
        }

        &.status-maintenance {
          border-color: #909399;
          background-color: #f4f4f5;
          cursor: not-allowed;

          &:hover {
            transform: none;
            box-shadow: none;
          }

          .status-text-maintenance { color: #909399; }
        }

        .room-number {
          font-size: 20px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;
        }

        .room-price {
          font-size: 16px;
          color: #fa541c;
          font-weight: bold;
          margin-bottom: 5px;
        }

        .room-status {
          font-size: 12px;
        }
      }
    }

    .quick-actions {
      margin-top: 20px;

      .quick-action-item {
        padding: 10px;
        background-color: #f5f7fa;
        border-radius: 4px;

        .action-label {
          font-size: 12px;
          color: #909399;
          margin-bottom: 5px;
        }

        .action-value {
          font-size: 16px;
          font-weight: bold;
          color: #303133;
        }
      }
    }

    .amount-text {
      color: #fa541c;
      font-weight: bold;
    }
  }
}

:deep(.detail-dialog) {
  .el-dialog__body {
    padding-top: 20px !important;
    padding-bottom: 20px;
  }
}

:deep(.el-tabs__content) {
  padding: 0;
}
</style>
