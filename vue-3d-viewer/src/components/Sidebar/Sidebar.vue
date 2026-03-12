<template>
  <div class="sidebar" :class="{ 'sidebar-opened': opened }">
    <div class="sidebar-header">
      <div class="sidebar-title">
        <span class="title-text">{{ t('moreSettings') }}</span>
      </div>
      <el-button 
        link
        class="close-button"
        @click="onClose"
      >
        <PhX size="16" weight="bold" />
      </el-button>
    </div>
    <el-tabs v-model="activeTab" class="sidebar-tabs">
      <el-tab-pane :label="t('appearance')" name="appearance">
        <AppearanceTab />
      </el-tab-pane>
      <el-tab-pane :label="t('perspective')" name="perspective">
        <CameraTab />
      </el-tab-pane>
      <el-tab-pane :label="t('tools')" name="advanced">
        <ToolsTab />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { PhX } from '@phosphor-icons/vue'
import AppearanceTab from './Tabs/AppearanceTab.vue'
import CameraTab from './Tabs/CameraTab.vue'
import ToolsTab from './Tabs/ToolsTab.vue'

const { t } = useI18n()

defineProps({
  opened: Boolean
})
const emit = defineEmits(['close'])

const activeTab = ref('appearance')

function onClose() {
  emit('close')
}
</script>

<style scoped>
.sidebar {
  position: absolute;
  top: 50px;
  bottom: 50px;
  width: 320px;
  right: 20px;
  z-index: 100;
  transition: transform 300ms ease;
  transform: translateY(-200vh);
  user-select: none;
  background-color: #141414;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.sidebar-opened {
  transform: translateY(0);
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
}

.title-text {
  font-size: 18px;
  font-weight: bold;
  background: linear-gradient(90deg, white, cyan);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.close-button {
  color: #ffffff;
  opacity: 0.5;
  padding: 0;
  min-width: auto;
  height: auto;
}

.close-button:hover {
  opacity: 1;
}

.sidebar-tabs {
  height: calc(100% - 70px);
}

.sidebar-tabs :deep(.el-tabs__header) {
  margin: 0 16px 10px 16px;
  border-bottom: 1px solid #333;
}

.sidebar-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: transparent;
}

.sidebar-tabs :deep(.el-tabs__item) {
  color: #888;
  padding: 0 6px;
  margin: 0 4px;
}

.sidebar-tabs :deep(.el-tabs__item.is-active) {
  color: #fff;
}

.sidebar-tabs :deep(.el-tabs__active-bar) {
  background-color: #fff;
}

.sidebar-tabs :deep(.el-tabs__content) {
  height: calc(100% - 60px);
  overflow-y: auto;
  padding: 0;
  background-color: #141414;
}
</style>
