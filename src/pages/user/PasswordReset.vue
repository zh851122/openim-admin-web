<template>
  <el-card>
    <template #header>重置用户密码</template>
    <el-form :model="form" label-width="110px" style="max-width: 520px">
      <el-form-item label="用户 UserID">
        <el-input v-model="form.userID" />
      </el-form-item>
      <el-form-item label="新密码">
        <el-input v-model="form.newPassword" type="password" show-password />
        <el-text size="small" type="info" style="margin-left: 8px">将以 md5 提交</el-text>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="onSubmit">提交</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import md5 from 'md5'
import { resetUserPassword } from '@/api/chat'

const route = useRoute()

const loading = ref(false)
const form = reactive({
  userID: String(route.query.userID || ''),
  newPassword: '',
})

const onSubmit = async () => {
  if (!form.userID || !form.newPassword) return
  loading.value = true
  try {
    await resetUserPassword({ userID: form.userID, currentPassword: '', newPassword: md5(form.newPassword) })
    ElMessage.success('重置成功（已强制下线）')
    form.newPassword = ''
  } finally {
    loading.value = false
  }
}
</script>
