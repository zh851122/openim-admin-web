<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between">
        <div>允许注册</div>
        <el-button :loading="loading" @click="load">刷新</el-button>
      </div>
    </template>

    <el-form label-width="110px">
      <el-form-item label="AllowRegister">
        <el-switch v-model="allowRegister" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="saveLoading" @click="onSave">保存</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getAllowRegister, setAllowRegister } from '@/api/admin'

const allowRegister = ref(false)
const loading = ref(false)
const saveLoading = ref(false)

const load = async () => {
  loading.value = true
  try {
    const resp = await getAllowRegister({})
    allowRegister.value = !!resp.allowRegister
  } finally {
    loading.value = false
  }
}

onMounted(load)

const onSave = async () => {
  saveLoading.value = true
  try {
    await setAllowRegister({ allowRegister: allowRegister.value })
  } finally {
    saveLoading.value = false
  }
}
</script>

