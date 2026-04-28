<template>
  <div class="role-management-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增角色
          </el-button>
        </div>
      </template>

      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="角色名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入角色名称"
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
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="roleList"
        style="width: 100%"
        v-loading="loading"
        stripe
        row-key="id"
      >
        <el-table-column prop="name" label="角色名称" width="180" />
        <el-table-column prop="code" label="角色编码" width="180" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="dataScope" label="数据权限" width="150">
          <template #default="{ row }">
            <el-tag :type="getDataScopeType(row.dataScope)" size="small">
              {{ getDataScopeLabel(row.dataScope) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button type="text" @click="handleEdit(row)">编辑</el-button>
            <el-button type="text" @click="handleAssignPermission(row)">
              分配权限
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
      :title="formType === 'add' ? '新增角色' : '编辑角色'"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input
            v-model="formData.code"
            placeholder="请输入角色编码"
            :disabled="formType === 'edit'"
          />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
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
      v-model="permissionDialogVisible"
      title="分配权限"
      width="800px"
      destroy-on-close
    >
      <el-tabs v-model="activePermissionTab">
        <el-tab-pane label="菜单权限" name="menu">
          <el-tree
            ref="menuTreeRef"
            :data="menuPermissionTree"
            :props="treeProps"
            show-checkbox
            node-key="id"
            default-expand-all
            :check-strictly="false"
            class="permission-tree"
          />
        </el-tab-pane>
        <el-tab-pane label="按钮权限" name="button">
          <div class="button-permissions">
            <el-checkbox-group v-model="checkedButtonPermissions">
              <div class="button-group" v-for="(group, parentId) in buttonPermissionGroups" :key="parentId">
                <div class="group-title">{{ parentId }}</div>
                <div class="group-items">
                  <el-checkbox
                    v-for="item in group"
                    :key="item.id"
                    :value="item.id"
                    style="margin-right: 16px; margin-bottom: 8px"
                  >
                    {{ item.name }}
                  </el-checkbox>
                </div>
              </div>
            </el-checkbox-group>
          </div>
        </el-tab-pane>
        <el-tab-pane label="数据权限" name="data">
          <el-radio-group v-model="currentRoleDataScope" size="large">
            <el-radio
              v-for="option in dataScopeOptions"
              :key="option.value"
              :value="option.value"
              style="display: block; margin-bottom: 16px; line-height: 1.8"
            >
              <span style="font-weight: bold">{{ option.label }}</span>
              <p style="margin: 4px 0 0 24px; color: #909399; font-size: 13px">
                {{ option.description }}
              </p>
            </el-radio>
          </el-radio-group>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitPermission" :loading="submitLoading">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { Search, Plus } from "@element-plus/icons-vue";
import {
  getRoleList,
  getRoleDetail,
  createRole,
  updateRole,
  deleteRole,
  assignRolePermissions,
  getMenuPermissionTree,
  getButtonPermissionList,
  getDataScopeOptions,
} from "@/api/rolePermission";

export default {
  name: "RoleManagement",
  components: {
    Search,
    Plus,
  },
  data() {
    return {
      loading: false,
      submitLoading: false,
      formDialogVisible: false,
      permissionDialogVisible: false,
      formType: "add",
      currentRoleId: "",
      activePermissionTab: "menu",
      roleList: [],
      searchForm: {
        name: "",
        status: "",
      },
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
      formData: {
        id: "",
        name: "",
        code: "",
        description: "",
        status: 1,
      },
      formRules: {
        name: [{ required: true, message: "请输入角色名称", trigger: "blur" }],
        code: [{ required: true, message: "请输入角色编码", trigger: "blur" }],
      },
      menuPermissionTree: [],
      buttonPermissionList: [],
      buttonPermissionGroups: {},
      checkedButtonPermissions: [],
      dataScopeOptions: [],
      currentRoleDataScope: "self",
      treeProps: {
        children: "children",
        label: "name",
      },
    };
  },
  computed: {
    menuTreeRef() {
      return this.$refs.menuTreeRef;
    },
  },
  created() {
    this.fetchList();
    this.loadPermissionData();
  },
  methods: {
    async fetchList() {
      this.loading = true;
      try {
        const res = await getRoleList({
          pageNo: this.pagination.pageNo,
          pageSize: this.pagination.pageSize,
          name: this.searchForm.name,
          status: this.searchForm.status,
        });
        if (res.code === 200) {
          this.roleList = res.data;
          this.pagination.total = res.totalCount;
        }
      } catch (error) {
        console.error("获取角色列表失败:", error);
      } finally {
        this.loading = false;
      }
    },
    async loadPermissionData() {
      try {
        const [menuRes, buttonRes, dataScopeRes] = await Promise.all([
          getMenuPermissionTree(),
          getButtonPermissionList(),
          getDataScopeOptions(),
        ]);
        if (menuRes.code === 200) {
          this.menuPermissionTree = menuRes.data;
        }
        if (buttonRes.code === 200) {
          this.buttonPermissionList = buttonRes.data;
          this.buttonPermissionGroups = this.groupButtonPermissions(buttonRes.data);
        }
        if (dataScopeRes.code === 200) {
          this.dataScopeOptions = dataScopeRes.data;
        }
      } catch (error) {
        console.error("加载权限数据失败:", error);
      }
    },
    groupButtonPermissions(permissions) {
      const groups = {};
      permissions.forEach((item) => {
        if (!groups[item.parentId]) {
          groups[item.parentId] = [];
        }
        groups[item.parentId].push(item);
      });
      return groups;
    },
    handleSearch() {
      this.pagination.pageNo = 1;
      this.fetchList();
    },
    handleReset() {
      this.searchForm = {
        name: "",
        status: "",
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
        name: "",
        code: "",
        description: "",
        status: 1,
      };
      this.formDialogVisible = true;
    },
    async handleEdit(row) {
      this.formType = "edit";
      this.formData = { ...row };
      this.formDialogVisible = true;
      try {
        const res = await getRoleDetail({ id: row.id });
        if (res.code === 200) {
          this.formData = { ...res.data };
        }
      } catch (error) {
        console.error("获取角色详情失败:", error);
      }
    },
    async handleDelete(row) {
      try {
        await this.$confirm(`确定要删除角色"${row.name}"吗？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        });
        const res = await deleteRole({ id: row.id });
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
          res = await createRole(this.formData);
        } else {
          res = await updateRole(this.formData);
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
    async handleAssignPermission(row) {
      this.currentRoleId = row.id;
      this.activePermissionTab = "menu";
      this.checkedButtonPermissions = [];
      this.currentRoleDataScope = "self";

      try {
        const res = await getRoleDetail({ id: row.id });
        if (res.code === 200) {
          const { menuPermissions, buttonPermissions, dataScope } = res.data;

          if (menuPermissions && menuPermissions.length > 0) {
            this.$nextTick(() => {
              if (this.menuTreeRef) {
                this.menuTreeRef.setCheckedKeys(menuPermissions, false);
              }
            });
          } else {
            this.$nextTick(() => {
              if (this.menuTreeRef) {
                this.menuTreeRef.setCheckedKeys([], false);
              }
            });
          }

          this.checkedButtonPermissions = buttonPermissions || [];
          this.currentRoleDataScope = dataScope || "self";
        }
      } catch (error) {
        console.error("获取角色权限失败:", error);
      }

      this.permissionDialogVisible = true;
    },
    async handleSubmitPermission() {
      this.submitLoading = true;
      try {
        const checkedMenuKeys = this.menuTreeRef
          ? this.menuTreeRef.getCheckedKeys()
          : [];

        const res = await assignRolePermissions({
          id: this.currentRoleId,
          menuPermissions: checkedMenuKeys,
          buttonPermissions: this.checkedButtonPermissions,
          dataScope: this.currentRoleDataScope,
        });

        if (res.code === 200) {
          this.$message.success("权限分配成功");
          this.permissionDialogVisible = false;
        } else {
          this.$message.error(res.msg || "权限分配失败");
        }
      } catch (error) {
        console.error("权限分配失败:", error);
        this.$message.error("权限分配失败");
      } finally {
        this.submitLoading = false;
      }
    },
    getDataScopeType(value) {
      const typeMap = {
        all: "primary",
        department: "success",
        departmentWithChildren: "warning",
        self: "info",
        custom: "danger",
      };
      return typeMap[value] || "info";
    },
    getDataScopeLabel(value) {
      const labelMap = {
        all: "全部数据",
        department: "本部门数据",
        departmentWithChildren: "本部门及下级",
        self: "仅本人数据",
        custom: "自定义",
      };
      return labelMap[value] || value;
    },
  },
};
</script>

<style lang="scss" scoped>
.role-management-container {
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

  .permission-tree {
    max-height: 400px;
    overflow-y: auto;
  }

  .button-permissions {
    max-height: 400px;
    overflow-y: auto;

    .button-group {
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid #ebeef5;

      &:last-child {
        border-bottom: none;
        margin-bottom: 0;
      }

      .group-title {
        font-weight: bold;
        line-height: normal;
        color: #303133;
        font-size: 14px;
      }

      .group-items {
        display: flex;
        flex-wrap: wrap;
      }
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
