<template>
  <div class="user-management-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增用户
          </el-button>
        </div>
      </template>

      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="用户名">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入姓名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门">
          <el-tree-select
            v-model="searchForm.departmentId"
            :data="departmentTree"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择部门"
            clearable
            check-strictly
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
        :data="userList"
        style="width: 100%"
        v-loading="loading"
        stripe
        row-key="id"
      >
        <el-table-column prop="avatar" label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatar">
              <el-icon><UserFilled /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="email" label="邮箱" width="200" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="departmentName" label="部门" width="100" />
        <el-table-column prop="roles" label="角色" width="200">
          <template #default="{ row }">
            <el-tag
              v-for="role in row.roles"
              :key="role.id"
              type="primary"
              size="small"
              style="margin-right: 5px; margin-bottom: 5px"
            >
              {{ role.name }}
            </el-tag>
            <span v-if="!row.roles || row.roles.length === 0" style="color: #909399">
              未分配
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="handleEdit(row)">编辑</el-button>
            <el-button type="text" @click="handleAssignRole(row)">
              分配角色
            </el-button>
            <el-button
              type="text"
              class="text-danger"
              @click="handleDelete(row)"
              :disabled="row.id === '1'"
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
      v-model="formDialogVisible"
      :title="formType === 'add' ? '新增用户' : '编辑用户'"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="formData.username"
            placeholder="请输入用户名"
            :disabled="formType === 'edit'"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="部门" prop="departmentId">
          <el-tree-select
            v-model="formData.departmentId"
            :data="departmentTree"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择部门"
            check-strictly
            style="width: 100%"
            @change="handleDepartmentChange"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="assignRoleDialogVisible"
      title="分配角色"
      width="500px"
      destroy-on-close
    >
      <div class="assign-role-content">
        <div class="user-info" v-if="currentUser">
          <span>用户名：<strong>{{ currentUser.username }}</strong></span>
          <span style="margin-left: 20px">姓名：<strong>{{ currentUser.name }}</strong></span>
        </div>
        <el-divider />
        <el-checkbox-group v-model="checkedRoleIds">
          <el-checkbox
            v-for="role in allRoles"
            :key="role.id"
            :value="role.id"
            style="display: block; margin-bottom: 10px; line-height: 2"
          >
            <strong>{{ role.name }}</strong>
            <span style="color: #909399; margin-left: 10px; font-size: 12px">
              ({{ role.description || '暂无描述' }})
            </span>
          </el-checkbox>
        </el-checkbox-group>
      </div>
      <template #footer>
        <el-button @click="assignRoleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitAssignRole" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Plus, UserFilled } from "@element-plus/icons-vue";
import {
  getUserList,
  getUserDetail,
  createUser,
  updateUser,
  deleteUser,
  assignUserRoles,
  getAllRoles,
  getDepartmentTree,
} from "@/api/rolePermission";

export default {
  name: "UserManagement",
  components: {
    Search,
    Plus,
    UserFilled,
  },
  data() {
    return {
      loading: false,
      submitLoading: false,
      formDialogVisible: false,
      assignRoleDialogVisible: false,
      formType: "add",
      currentUser: null,
      currentUserId: "",
      userList: [],
      allRoles: [],
      departmentTree: [],
      searchForm: {
        username: "",
        name: "",
        status: "",
        departmentId: "",
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      formData: {
        id: "",
        username: "",
        name: "",
        email: "",
        phone: "",
        departmentId: "",
        departmentName: "",
        roles: [],
        status: 1,
      },
      formRules: {
        username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
        name: [{ required: true, message: "请输入姓名", trigger: "blur" }],
        email: [
          { required: true, message: "请输入邮箱", trigger: "blur" },
          { type: "email", message: "请输入正确的邮箱地址", trigger: "blur" },
        ],
        departmentId: [{ required: true, message: "请选择部门", trigger: "change" }],
      },
      checkedRoleIds: [],
    };
  },
  created() {
    this.fetchList();
    this.loadRelatedData();
  },
  methods: {
    async fetchList() {
      this.loading = true;
      try {
        const res = await getUserList({
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
          username: this.searchForm.username,
          name: this.searchForm.name,
          status: this.searchForm.status,
          departmentId: this.searchForm.departmentId,
        });
        if (res.code === 200) {
          this.userList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取用户列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async loadRelatedData() {
      try {
        const [roleRes, deptRes] = await Promise.all([
          getAllRoles(),
          getDepartmentTree(),
        ]);
        if (roleRes.code === 200) {
          this.allRoles = roleRes.data;
        }
        if (deptRes.code === 200) {
          this.departmentTree = deptRes.data;
        }
      } catch (error) {
        console.error("加载相关数据失败:", error);
      }
    },
    handleDepartmentChange(value) {
      const findDepartment = (tree, id) => {
        for (const node of tree) {
          if (node.id === id) return node;
          if (node.children) {
            const found = findDepartment(node.children, id);
            if (found) return found;
          }
        }
        return null;
      };
      const dept = findDepartment(this.departmentTree, value);
      if (dept) {
        this.formData.departmentName = dept.name;
      }
    },
    handleSearch() {
      this.pagination.pageNo = 1;
      this.fetchList();
    },
    handleReset() {
      this.searchForm = {
        username: "",
        name: "",
        status: "",
        departmentId: "",
      };
      this.handleSearch();
    },
    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.fetchList();
    },
    handleCurrentChange(page) {
      this.pagination.pageNo = page;
      this.fetchList();
    },
    handleAdd() {
      this.formType = "add";
      this.formData = {
        id: "",
        username: "",
        name: "",
        email: "",
        phone: "",
        departmentId: "",
        departmentName: "",
        roles: [],
        status: 1,
      };
      this.formDialogVisible = true;
    },
    async handleEdit(row) {
      this.formType = "edit";
      try {
        const res = await getUserDetail({ id: row.id });
        if (res.code === 200) {
          this.formData = { ...res.data };
          this.formDialogVisible = true;
        }
      } catch (error) {
        console.error("获取用户详情失败:", error);
      }
    },
    async handleDelete(row) {
      try {
        await this.$confirm(`确定要删除用户"${row.username}"吗？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });
        const res = await deleteUser({ id: row.id });
        if (res.code === 200) {
          this.$message.success("删除成功");
          this.fetchList();
        } else {
          this.$message.error(res.msg || "删除失败");
        }
      } catch (error) {
        if (error !== "cancel") {
          console.error("删除失败:", error);
          this.$message.error("删除失败");
        }
      }
    },
    async handleSubmit() {
      await this.$refs.formRef.validate();
      this.submitLoading = true;
      try {
        let res;
        if (this.formType === "add") {
          res = await createUser(this.formData);
        } else {
          res = await updateUser(this.formData);
        }
        if (res.code === 200) {
          this.$message.success(this.formType === "add" ? "创建成功" : "更新成功");
          this.formDialogVisible = false;
          this.fetchList();
        } else {
          this.$message.error(res.msg || "操作失败");
        }
      } catch (error) {
        console.error("操作失败:", error);
        this.$message.error("操作失败");
      } finally {
        this.submitLoading = false;
      }
    },
    async handleAssignRole(row) {
      this.currentUser = row;
      this.currentUserId = row.id;
      this.checkedRoleIds = [];

      try {
        const res = await getUserDetail({ id: row.id });
        if (res.code === 200) {
          const { roles } = res.data;
          if (roles && roles.length > 0) {
            if (typeof roles[0] === "object") {
              this.checkedRoleIds = roles.map((r) => r.id);
            } else {
              this.checkedRoleIds = roles;
            }
          }
        }
      } catch (error) {
        console.error("获取用户角色失败:", error);
      }

      this.assignRoleDialogVisible = true;
    },
    async handleSubmitAssignRole() {
      this.submitLoading = true;
      try {
        const res = await assignUserRoles({
          id: this.currentUserId,
          roles: this.checkedRoleIds,
        });
        if (res.code === 200) {
          this.$message.success("角色分配成功");
          this.assignRoleDialogVisible = false;
          this.fetchList();
        } else {
          this.$message.error(res.msg || "角色分配失败");
        }
      } catch (error) {
        console.error("角色分配失败:", error);
        this.$message.error("角色分配失败");
      } finally {
        this.submitLoading = false;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.user-management-container {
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

  .text-danger {
    color: #f56c6c !important;
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }

  .assign-role-content {
    .user-info {
      font-size: 14px;
      color: #606266;
    }
  }

  :deep(.el-dialog) {
    .el-dialog__header {
      padding: 20px 20px 0;
    }
    .el-dialog__body {
      padding: 20px;
    }
    .el-dialog__footer {
      padding: 10px 20px 20px;
    }
  }
}
</style>
