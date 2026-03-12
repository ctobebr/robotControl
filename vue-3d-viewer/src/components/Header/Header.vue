<template>
  <div class="header">
    <div class="header-left">
      <el-popover
        v-model:visible="statusPopoverVisible"
        placement="bottom-start"
        :width="200"
        trigger="click"
      >
        <template #reference>
          <div class="status-badge">
            <div class="status-icons">
              <div :style="{ color: netColor, fontSize: '18px', display: 'flex', alignItems: 'center' }">
                <PhWifiHigh size="18" weight="bold" :color="netColor" />
              </div>
              <div
                class="status-icon-container"
                :class="{ 'rotating': status === 'mapping' }"
              >
                <PhTarget size="18" :color="status === 'mapping' ? '#10b981' : '#6b7280'" />
              </div>
              <div
                class="status-icon-container"
                :class="{ 'rotating': recording }"
              >
                <PhVinylRecord size="18" :color="recording ? '#10b981' : '#6b7280'" />
              </div>
              <PhCaretDown size="10" />
            </div>
          </div>
        </template>
        <div class="status-popover">
          <div class="status-item">
            <span>{{ t('networkStatus') }}</span>
            <span
              class="status-dot"
              :style="{ backgroundColor: status !== 'offline' ? '#10b981' : '#6b7280' }"
            />
          </div>
          <div class="status-item">
            <span>{{ t('mappingStatus') }}</span>
            <span
              class="status-dot"
              :style="{ backgroundColor: status === 'mapping' ? '#10b981' : '#6b7280' }"
            />
          </div>
          <div class="status-item">
            <span>{{ t('recordingStatus') }}</span>
            <span
              class="status-dot"
              :style="{ backgroundColor: recording ? '#10b981' : '#6b7280' }"
            />
          </div>
        </div>
      </el-popover>
    </div>

    <div class="header-center">
      <div class="usage-item">
        <div class="usage-label">{{ t('cpu') }}: {{ usage.cpu }}%</div>
      </div>
      <div class="usage-item">
        <div class="usage-label">{{ t('memory') }}: {{ usage.memory }}%</div>
      </div>
      <div class="usage-item">
        <div class="usage-label">{{ t('disk') }}: {{ usage.disk }}%</div>
      </div>
    </div>

    <div class="header-right">
      <div class="icon-button" @click="handleToggleLanguage" :title="t('toggleLanguage')">
        <PhTranslate color="#ffffff" size="18" />
      </div>
      <div class="icon-button" @click="handleOpenNetworkModal" :title="t('networkSettings')">
        <PhShareNetwork color="#ffffff" size="18" />
      </div>
      <div class="icon-button" @click="handleToggleSidebar" :title="t('moreSettings')">
        <PhList color="#ffffff" size="20" />
      </div>
      <el-button
        :type="recording ? 'success' : 'primary'"
        size="default"
        class="header-action-btn recording-btn"
        @click="recording ? handleStopRecording : handleOpenRecordingModal"
      >
        <template #icon>
          <PhPower v-if="recording" size="18" />
          <PhPlay v-else size="18" weight="fill" />
        </template>
        <span class="btn-text">{{ recording ? `${t('stopRecording')} (${formatSecondsToMinutes(recordingTime)})` : t('startRecording') }}</span>
      </el-button>
      <el-button
        type="warning"
        size="default"
        class="header-action-btn reset-btn"
        @click="handleOpenResetMappingModal"
      >
        <template #icon>
          <PhArrowClockwise size="18" />
        </template>
        <span class="btn-text">{{ t('resetMapping') }}</span>
      </el-button>
    </div>

    <el-dialog
      v-model="recordingDialogVisible"
      :title="t('enterRecordedPacketName')"
      width="500px"
      centered
    >
      <el-input
        :label="t('dataPacketName')"
        v-model="dataName"
        :placeholder="defaultDataName"
      />
      <template #footer>
        <el-button @click="recordingDialogVisible = false">{{ t('cancel') }}</el-button>
        <el-button type="primary" @click="handleConfirmRecording">{{ t('confirm') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="resetMappingDialogVisible"
      :title="t('resetMapBuilding')"
      width="500px"
      centered
    >
      <p>{{ t('resetMapBuildingConfirm') }}</p>
      <template #footer>
        <el-button @click="resetMappingDialogVisible = false">{{ t('cancel') }}</el-button>
        <el-button type="primary" @click="handleConfirmResetMapping">{{ t('confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDeviceStore } from '@/stores/device'
import { useSocket } from '@/composables/useSocket'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import axios from 'axios'
import { PhWifiHigh, PhTarget, PhVinylRecord, PhCaretDown, PhTranslate, PhShareNetwork, PhList, PhPower, PhPlay, PhArrowClockwise } from '@phosphor-icons/vue'

dayjs.extend(duration)

defineProps({
  openSidebar: Boolean
})
const emit = defineEmits(['toggle-sidebar'])

const { t, locale } = useI18n()
const deviceStore = useDeviceStore()
useSocket()

const recordingDialogVisible = ref(false)
const resetMappingDialogVisible = ref(false)
const statusPopoverVisible = ref(false)
const dataName = ref('')

const status = computed(() => deviceStore.status)
const recording = computed(() => deviceStore.recording)
const recordingTime = computed(() => deviceStore.recordingTime)
const usage = computed(() => deviceStore.usage)
const networks = computed(() => deviceStore.networks)

const defaultDataName = dayjs().format('YYYYMMDDHHmmss')

const netColor = computed(() => {
  if (status.value !== 'offline') {
    return '#10b981'
  }
  return '#6b7280'
})

function formatSecondsToMinutes(seconds) {
  const formattedDuration = dayjs.duration(seconds, 'seconds')
  const minutes = formattedDuration.minutes()
  const remainingSeconds = formattedDuration.seconds()
  return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`
}

function handleToggleLanguage() {
  const newLang = locale.value === 'zh' ? 'en' : 'zh'
  locale.value = newLang
  localStorage.setItem('lang', newLang)
}

function handleOpenRecordingModal() {
  dataName.value = defaultDataName
  recordingDialogVisible.value = true
}

function handleStopRecording() {
  axios.post(
    `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN}/record_stop`,
    {}
  )
}

function handleOpenResetMappingModal() {
  resetMappingDialogVisible.value = true
}

function handleToggleSidebar() {
  emit('toggle-sidebar')
}

function handleConfirmRecording() {
  const finalDataName = dataName.value ? `${defaultDataName}_${dataName.value}` : defaultDataName
  axios.get(`http://${window.location.hostname}:8000/api/dataDetails`)
    .then((response) => {
      const data = response.data.data
      const repetitiveName = data.every((item) => item.name !== finalDataName)

      if (!repetitiveName) {
        console.error('Data name duplicate')
      } else {
        axios.post(
          `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN}/record_start`,
          {
            name: finalDataName
          }
        )
        recordingDialogVisible.value = false
      }
    })
}

function handleConfirmResetMapping() {
  axios.post(
    `http://${window.location.hostname}:8000/api/devices/${import.meta.env.VITE_DEVICE_SN}/mapping_reset`,
    {}
  )
  resetMappingDialogVisible.value = false
  window.location.reload()
}
</script>

<style scoped>
.header {
  position: absolute;
  display: flex;
  align-items: center;
  z-index: 100;
  width: 100%;
  height: 40px;
  top: 0;
  left: 0;
  justify-content: space-between;
  background-color: #141414;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  padding: 0 20px;
  user-select: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 180px;
}

.header-center,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-badge {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  padding: 4px 12px;
  cursor: pointer;
}

.status-icons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-icon-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.status-icon-container.rotating {
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.usage-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.usage-label {
  font-size: 14px;
  color: #9ca3af;
  font-weight: 500;
}

.icon-button {
  padding: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  opacity: 0.8;
  cursor: pointer;
  transition: opacity 0.2s;
  font-size: 18px;
}

.icon-button:hover {
  opacity: 1;
}

.status-popover {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.status-item span:first-child {
  font-size: 14px;
  color: #9ca3af;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.header-action-btn {
  height: 28px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 500;
  border-radius: 6px;
  transition: all 0.2s ease;
  border: none;
}

.header-action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.recording-btn {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.recording-btn:hover {
  background: rgba(59, 130, 246, 0.25);
}

.recording-btn.el-button--success {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.recording-btn.el-button--success:hover {
  background: rgba(16, 185, 129, 0.25);
}

.reset-btn {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
}

.reset-btn:hover {
  background: rgba(245, 158, 11, 0.25);
}

.btn-text {
  margin-left: 6px;
}
</style>
