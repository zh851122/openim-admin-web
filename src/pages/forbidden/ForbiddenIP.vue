<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>IP 禁止（注册/登录）</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="openAdd">新增</el-button>
          <el-button type="danger" :disabled="selected.length === 0" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px">
      <el-input v-model="keyword" placeholder="关键词" style="max-width: 260px" />
      <el-select v-model="status" style="width: 160px">
        <el-option :value="0" label="全部" />
        <el-option :value="1" label="不限制" />
        <el-option :value="2" label="仅限制登录" />
        <el-option :value="3" label="仅限制注册" />
        <el-option :value="6" label="限制注册+登录" />
      </el-select>
      <el-button @click="load">搜索</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="ip" label="IP" min-width="160" />
      <el-table-column prop="limitRegister" label="限制注册" width="110">
        <template #default="{ row }">
          <el-tag :type="row.limitRegister ? 'danger' : 'info'">{{ row.limitRegister ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="limitLogin" label="限制登录" width="110">
        <template #default="{ row }">
          <el-tag :type="row.limitLogin ? 'danger' : 'info'">{{ row.limitLogin ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" min-width="180">
        <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
      </el-table-column>
    </el-table>
    <div style="display: flex; justify-content: flex-end; margin-top: 12px">
      <el-pagination
        background
        layout="total, prev, pager, next, sizes"
        :total="total"
        v-model:current-page="pageNumber"
        v-model:page-size="showNumber"
        @change="load"
      />
    </div>
  </el-card>

  <el-dialog v-model="addVisible" title="新增 IP 禁止" width="520px">
    <el-form :model="addForm" label-width="90px">
      <el-form-item label="IP">
        <el-input v-model="addForm.ip" placeholder="例如 192.168.0.1" />
      </el-form-item>
      <el-form-item label="限制注册">
        <el-switch v-model="addForm.limitRegister" />
      </el-form-item>
      <el-form-item label="限制登录">
        <el-switch v-model="addForm.limitLogin" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="addVisible = false">取消</el-button>
      <el-button type="primary" :loading="addLoading" @click="onAdd">添加</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { addIPForbidden, delIPForbidden, searchIPForbidden, type IPForbidden } from '@/api/admin'

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : '-')

const keyword = ref('')
const status = ref(0)
const pageNumber = ref(1)
const showNumber = ref(10)

const loading = ref(false)
const total = ref(0)
const rows = ref<IPForbidden[]>([])
const selected = ref<IPForbidden[]>([])

const onSelectionChange = (v: IPForbidden[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchIPForbidden({
      keyword: keyword.value,
      status: status.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
    })
    rows.value = resp.forbiddens || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(load)

const addVisible = ref(false)
const addLoading = ref(false)
const addForm = reactive({ ip: '', limitRegister: true, limitLogin: true })

const openAdd = () => {
  addForm.ip = ''
  addForm.limitRegister = true
  addForm.limitLogin = true
  addVisible.value = true
}

const onAdd = async () => {
  if (!addForm.ip) return
  addLoading.value = true
  try {
    await addIPForbidden({ forbiddens: [{ ip: addForm.ip, limitRegister: addForm.limitRegister, limitLogin: addForm.limitLogin }] })
    addVisible.value = false
    await load()
  } finally {
    addLoading.value = false
  }
}

const onDeleteSelected = async () => {
  const ips = selected.value.map((x) => x.ip)
  if (ips.length === 0) return
  await ElMessageBox.confirm(`确认删除选中的 ${ips.length} 条记录？`, '提示', { type: 'warning' })
  await delIPForbidden({ ips })
  selected.value = []
  await load()
}
</script>
