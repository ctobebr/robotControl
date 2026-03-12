<template>
  <div class="toolbar">
    <div class="toolbar-buttons">
      <el-button 
        :type="camera.follow ? 'primary' : 'info'"
        class="toolbar-btn"
        :title="t('viewFollow')"
        @click="toggleCameraFollow"
      >
        <PhNavigationArrow size="30" />
      </el-button>

      <el-popover placement="right" :width="160" trigger="click" :show-arrow="false">
        <template #reference>
          <span>
            <el-button
              type="info"
              class="toolbar-btn"
              :title="t('switchView')"
            >
              <PhPerspective size="30" />
            </el-button>
          </span>
        </template>
        <div class="popover-menu">
          <div 
            class="menu-item" 
            :class="{ active: camera.isFirstPerson }"
            @click="setFirstPerson"
          >
            <PhUserFocus size="20" />
            <span>{{ t('firstPerson') }}</span>
          </div>
          <div 
            class="menu-item" 
            :class="{ active: !camera.isFirstPerson }"
            @click="setThirdPerson"
          >
            <PhCube size="20" />
            <span>{{ t('thirdPerson') }}</span>
          </div>
        </div>
      </el-popover>

      <el-button 
        type="info"
        class="toolbar-btn"
        :title="t('commonSettings')"
        @click="handleOpenCommonSettings"
      >
        <PhGearFine size="30" />
      </el-button>

      <el-button 
        type="info"
        class="toolbar-btn"
        :title="t('dataList')"
        @click="handleOpenDataListModal"
      >
        <PhDatabase size="30" />
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingStore } from '@/stores/setting'
import { PhNavigationArrow, PhPerspective, PhUserFocus, PhCube, PhGearFine, PhDatabase } from '@phosphor-icons/vue'

const { t } = useI18n()
const settingStore = useSettingStore()

defineProps({
  openCommonSettings: Boolean,
  openDataListModal: Boolean
})
const emit = defineEmits(['update:openCommonSettings', 'update:openDataListModal'])

const camera = computed(() => settingStore.camera)
const appearance = computed(() => settingStore.appearance)

function handleOpenCommonSettings() {
  emit('update:openCommonSettings', true)
}

function handleOpenDataListModal() {
  emit('update:openDataListModal', true)
}

function toggleCameraFollow() {
  settingStore.setCamera({
    ...camera.value,
    follow: !camera.value.follow
  })
}

function setFirstPerson() {
  settingStore.setCamera({
    ...camera.value,
    isFirstPerson: true
  })
  settingStore.setAppearance({
    ...appearance.value,
    footprint: {
      ...appearance.value.footprint,
      visible: false
    },
    location: {
      ...appearance.value.location,
      visible: false
    }
  })
}

function setThirdPerson() {
  settingStore.setCamera({
    ...camera.value,
    isFirstPerson: false
  })
}
</script>

<style scoped>
.toolbar {
  position: absolute;
  top: 50%;
  left: 20px;
  transform: translateY(-50%);
  z-index: 100;
}

.toolbar-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.toolbar-btn {
  width: 60px;
  height: 60px;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: none;
  flex-shrink: 0;
}

.toolbar-btn :deep(.el-button__content) {
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar-btn :deep(.el-icon) {
  margin: 0;
}

:deep(.el-popover) {
  padding: 0;
  border: none;
}

:deep(.el-popover .el-popover__content) {
  padding: 0;
}

.popover-menu {
  padding: 0;
  border-radius: 4px;
  border: none;
  overflow: hidden;
}

.menu-item {
  color: #ffffff;
  padding: 10px 12px;
  margin: 0;
  cursor: pointer;
  opacity: 0.6;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.menu-item:hover {
  opacity: 1;
  background-color: rgba(255, 255, 255, 0.1);
}

.menu-item.active {
  opacity: 1;
  background-color: rgba(255, 255, 255, 0.15);
}
</style>
