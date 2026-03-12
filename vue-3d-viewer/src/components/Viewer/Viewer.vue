<template>
  <div ref="containerRef" class="viewer-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { useSettingStore } from '@/stores/setting'

const settingStore = useSettingStore()
const { appearance } = settingStore

const containerRef = ref(null)
let scene
let camera
let renderer
let controls
let animationId

let axesHelper = null
let gridHelper = null

onMounted(() => {
  if (!containerRef.value) return

  scene = new THREE.Scene()
  // 设置场景背景色与渐变终点颜色一致
  scene.background = new THREE.Color('#001122')

  camera = new THREE.PerspectiveCamera(70, containerRef.value.clientWidth / containerRef.value.clientHeight, 0.1, 1000)
  camera.position.set(10, 10, 10)
  camera.up.set(0, 0, 1)

  renderer = new THREE.WebGLRenderer({ antialias: false })
  renderer.setPixelRatio(Math.max(window.devicePixelRatio, 2))
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  containerRef.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
  scene.add(ambientLight)

  createAxes()
  createScaleplate()

  animate()

  window.addEventListener('resize', handleResize)
})

function createAxes() {
  if (axesHelper) {
    scene.remove(axesHelper)
    axesHelper.dispose()
  }
  axesHelper = new THREE.AxesHelper(appearance.axes.size)
  axesHelper.visible = appearance.axes.visible
  scene.add(axesHelper)
}

function createScaleplate() {
  if (gridHelper) {
    scene.remove(gridHelper)
    gridHelper.dispose()
  }
  
  if (appearance.scaleplate.shape === 'grid') {
    gridHelper = new THREE.GridHelper(appearance.scaleplate.size, appearance.scaleplate.division)
    gridHelper.rotation.x = Math.PI / 2
  } else {
    gridHelper = new THREE.PolarGridHelper(appearance.scaleplate.size, appearance.scaleplate.division)
    gridHelper.rotation.x = Math.PI / 2
  }
  
  const material = gridHelper.material
  material.transparent = true
  material.opacity = appearance.scaleplate.alpha
  material.color.set(appearance.scaleplate.color)
  gridHelper.visible = appearance.scaleplate.visible
  
  scene.add(gridHelper)
}

function animate() {
  animationId = requestAnimationFrame(animate)
  controls.update()
  renderer.render(scene, camera)
}

function handleResize() {
  if (!containerRef.value) return
  camera.aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
}

watch(
  () => appearance.axes,
  () => {
    createAxes()
  },
  { deep: true }
)

watch(
  () => appearance.scaleplate,
  () => {
    createScaleplate()
  },
  { deep: true }
)

onUnmounted(() => {
  cancelAnimationFrame(animationId)
  window.removeEventListener('resize', handleResize)
  
  if (axesHelper) {
    scene.remove(axesHelper)
    axesHelper.dispose()
  }
  if (gridHelper) {
    scene.remove(gridHelper)
    gridHelper.dispose()
  }
  
  renderer.dispose()
})
</script>

<style scoped>
.viewer-container {
  width: 100%;
  height: 100%;
}

:deep(canvas) {
  display: block;
  background: radial-gradient(#223344, #001122) !important;
}
</style>
