<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { search } from '../assets/stuff.ts'

const props = defineProps({
  sjimg: String,
})

const data = reactive({
  text: '',
  proxy: '',
})

function go() {
  const url = search(data.text)
  window.location.href = '/Iframe' + '/sj/' + encodeURIComponent(url)
}
</script>
<template>
  <div>
    <div class="flex justify-center p-5">
      <img
        :src="props.sjimg"
        alt="scramjet logo"
        style="width: 30%; height: 30%"
      />
    </div>
    <div class="flex justify-center">
      <form @submit.prevent="go">
        <input
          v-model="data.text"
          type="text"
          class="w-96 md:w-180 lg:w-textw h-16 m-2 font-poppins rounded-3xl text-2xl placeholder:text-gray-500"
          placeholder="Search the web freely"
        />
      </form>
    </div>
  </div>
</template>
