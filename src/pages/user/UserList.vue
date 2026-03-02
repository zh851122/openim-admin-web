<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>用户列表</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" :loading="loading" @click="load">查询</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px">
      <el-input v-model="keyword" placeholder="关键词（userID/账号/手机号/邮箱/昵称）" style="max-width: 360px" />

      <el-select v-model="normal" style="width: 140px">
        <el-option :value="0" label="全部用户" />
        <el-option :value="1" label="正常用户" />
      </el-select>

      <el-select v-model="genders" style="width: 140px">
        <el-option :value="0" label="全部性别" />
        <el-option :value="1" label="男" />
        <el-option :value="2" label="女" />
      </el-select>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column label="头像" width="64">
        <template #default="{ row }">
          <el-avatar :size="32" :src="row.faceURL" />
        </template>
      </el-table-column>
      <el-table-column prop="userID" label="UserID" min-width="190" />
      <el-table-column prop="nickname" label="昵称" min-width="150" />
      <el-table-column prop="account" label="账号" min-width="160" />
      <el-table-column prop="phoneNumber" label="手机号" min-width="160">
        <template #default="{ row }">{{ (row.areaCode || '') + (row.phoneNumber || '') }}</template>
      </el-table-column>
      <el-table-column prop="email" label="邮箱" min-width="200" show-overflow-tooltip />
      <el-table-column prop="gender" label="性别" width="90">
        <template #default="{ row }">
          <span v-if="row.gender === 1">男</span>
          <span v-else-if="row.gender === 2">女</span>
          <span v-else>未知</span>
        </template>
      </el-table-column>
      <el-table-column prop="level" label="Level" width="90" />
      <el-table-column label="操作" width="130" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="toResetPwd(row.userID)">重置密码</el-button>
        </template>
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
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { searchUserFullInfo, type UserFullInfo } from '@/api/users'

const router = useRouter()

const keyword = ref('')
const normal = ref(0)
const genders = ref(0)

const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const loading = ref(false)
const rows = ref<UserFullInfo[]>([])
const selected = ref<UserFullInfo[]>([])

const onSelectionChange = (v: UserFullInfo[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchUserFullInfo({
      keyword: keyword.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
      genders: genders.value,
      normal: normal.value,
    })
    rows.value = resp.users || []
    total.value = resp.total || 0
  } catch {
    // errors are handled by axios interceptor toast; avoid unhandled promise in console
  } finally {
    loading.value = false
  }
}

onMounted(load)

const toResetPwd = (userID: string) => {
  router.push({ path: '/user/password-reset', query: { userID } })
}
</script>
