<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>统计</div>
        <el-button type="primary" :loading="loading" @click="load">查询</el-button>
      </div>
    </template>

    <div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 12px">
      <el-date-picker
        v-model="range"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="x"
      />
      <el-text size="small" type="info">按天统计（时间戳：毫秒）</el-text>
    </div>

    <el-row :gutter="12" style="margin-bottom: 12px">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card>
          <template #header>新增用户总数</template>
          <div style="font-size: 22px; font-weight: 600">{{ newUserTotal }}</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card>
          <template #header>登录用户数</template>
          <div style="font-size: 22px; font-weight: 600">{{ loginCount }}</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card>
          <template #header>未登录用户数</template>
          <div style="font-size: 22px; font-weight: 600">{{ unloginCount }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-table :data="dailyRows" v-loading="loading">
      <el-table-column prop="date" label="日期" min-width="160" />
      <el-table-column prop="newUsers" label="新增" width="120" />
      <el-table-column prop="loginUsers" label="登录" width="120" />
    </el-table>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loginUserCount, newUserCount } from '@/api/chat'

type DailyRow = { date: string; newUsers: number; loginUsers: number }

const today = new Date()
const start = new Date(today)
start.setDate(today.getDate() - 6)
start.setHours(0, 0, 0, 0)
const end = new Date(today)
end.setHours(23, 59, 59, 999)

// value-format="x" makes these strings of ms in ElementPlus
const range = ref<[string, string]>([String(start.getTime()), String(end.getTime())])

const loading = ref(false)
const newUserTotal = ref(0)
const loginCount = ref(0)
const unloginCount = ref(0)
const dailyRows = ref<DailyRow[]>([])

function toNumber(s: string) {
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}

const load = async () => {
  const [s, e] = range.value
  const startMs = toNumber(s)
  const endMs = toNumber(e)
  loading.value = true
  try {
    const [nuc, luc] = await Promise.all([newUserCount({ start: startMs, end: endMs }), loginUserCount({ start: startMs, end: endMs })])
    newUserTotal.value = nuc.total || 0
    loginCount.value = luc.loginCount || 0
    unloginCount.value = luc.unloginCount || 0

    const newMap = nuc.date_count || {}
    const loginMap = luc.count || {}
    const keys = Array.from(new Set([...Object.keys(newMap), ...Object.keys(loginMap)])).sort()
    dailyRows.value = keys.map((k) => ({
      date: k,
      newUsers: Number(newMap[k] || 0),
      loginUsers: Number(loginMap[k] || 0),
    }))
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

