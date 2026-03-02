<template>
  <el-row :gutter="12">
    <el-col :xs="24" :sm="12" :md="6">
      <el-card>
        <template #header>当前管理员</template>
        <div style="display: flex; align-items: center; gap: 12px">
          <el-avatar :size="42" :src="auth.faceURL" />
          <div>
            <div style="font-weight: 600">{{ auth.nickname || auth.adminAccount || '-' }}</div>
            <el-text size="small">Level: {{ auth.level || 0 }}</el-text>
          </div>
        </div>
      </el-card>
    </el-col>
    <el-col :xs="24" :sm="12" :md="6">
      <el-card>
        <template #header>服务端</template>
        <div>
          <el-text size="small">可在“配置中心”查看运行环境与版本</el-text>
        </div>
      </el-card>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()
</script>

