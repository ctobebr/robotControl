<template>
  <group v-if="tools.clip.enabled">
    <group :visible="tools.clip.visible">
    </group>
    <mesh ref="boxRef" :position="clipPosition" :rotation="clipRotation" :scale="clipScale">
      <boxGeometry :args="[1, 1, 1]" />
      <meshBasicMaterial transparent :opacity="0" depthWrite="false" />
      <lineSegments :geometry="edgesGeometry">
        <lineBasicMaterial :color="tools.clip.visible ? 'hotpink' : 'black'" />
      </lineSegments>
    </mesh>
  </group>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import * as THREE from 'three'
import { useSettingStore } from '@/stores/setting'

const settingStore = useSettingStore()
const { tools, setTools } = settingStore

const boxRef = ref(null)
const edgesGeometry = ref(null)

const clipPosition = computed(() => new THREE.Vector3(...tools.clip.position))
const clipRotation = computed(() => new THREE.Euler(...tools.clip.rotation))
const clipScale = computed(() => new THREE.Vector3(...tools.clip.scale))

onMounted(() => {
  if (boxRef.value) {
    edgesGeometry.value = new THREE.EdgesGeometry(boxRef.value.geometry)
  }
})

watch(
  () => boxRef.value,
  (box) => {
    if (box) {
      const { position, rotation, scale } = box
      setTools({
        ...tools,
        clip: {
          ...tools.clip,
          position: [position.x, position.y, position.z],
          rotation: [rotation.x, rotation.y, rotation.z],
          scale: [scale.x, scale.y, scale.z]
        }
      })
    }
  },
  { deep: true }
)
</script>
