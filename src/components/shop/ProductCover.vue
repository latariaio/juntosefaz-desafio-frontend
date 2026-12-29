<script setup lang="ts">
import { Bell, Camera, Cloud, Heart, House, Lock, Mail, Search, Settings, ShoppingCart, Star, User } from '@lucide/vue'
import { computed } from 'vue'
import { productExtra } from '@/lib/catalog'

// capas desenhadas em HTML e CSS (a API não tem imagem). Tudo é medido em cqw, então escala junto.
const props = defineProps<{ slug: string }>()

const cover = computed(() => productExtra(props.slug).cover)
const icons = [House, Search, Bell, Heart, User, Mail, Settings, Star, Camera, Lock, Cloud, ShoppingCart]
</script>

<template>
  <div class="@container aspect-[4/3] overflow-hidden select-none" :style="{ background: cover?.bg }" aria-hidden="true">
    <div v-if="!cover" class="grid h-full place-items-center bg-muted font-heading text-[8cqw] font-bold text-muted-foreground">
      Produto digital
    </div>

    <div v-else-if="cover.type === 'book'" class="grid h-full place-items-center">
      <div
        class="cover-art flex h-[64cqw] w-[46cqw] flex-col justify-between rounded-r-[2cqw] border-l-[2.5cqw] border-black/35 p-[4cqw] text-white shadow-[3cqw_3cqw_6cqw_-2cqw_rgb(20_33_61/0.55)]"
        :style="{ backgroundColor: cover.color }"
      >
        <span class="text-[3.2cqw] text-white/80">Guia prático</span>
        <span class="font-heading text-[6.8cqw] leading-none font-bold">{{ cover.title }}</span>
        <span class="font-mono text-[3cqw] text-highlight">{{ cover.tag }}</span>
      </div>
    </div>

    <div v-else-if="cover.type === 'course'" class="grid h-full place-items-center">
      <div class="cover-art w-[78cqw] overflow-hidden rounded-[2.5cqw] bg-brand shadow-[0_4cqw_7cqw_-3cqw_rgb(20_33_61/0.6)]">
        <div class="flex items-center gap-[1.5cqw] border-b border-white/10 px-[3cqw] py-[2.5cqw]">
          <span v-for="n in 3" :key="n" class="size-[2cqw] rounded-full bg-white/25" />
          <span class="ml-[2cqw] font-heading text-[3.8cqw] font-semibold text-white">{{ cover.title }}</span>
        </div>
        <div class="p-[4cqw] font-mono text-[3.8cqw] leading-[1.7] whitespace-pre text-slate-200">
          <p v-for="line in cover.lines" :key="line">{{ line }}</p>
        </div>
        <div class="h-[1.2cqw] bg-white/10"><div class="h-full w-2/5 bg-highlight" /></div>
      </div>
    </div>

    <div v-else-if="cover.type === 'screens'" class="relative h-full">
      <div
        v-for="(screen, i) in ['left-[9cqw] top-[18cqw] -rotate-8', 'left-[31cqw] top-[10cqw]', 'left-[53cqw] top-[18cqw] rotate-8']"
        :key="i"
        class="cover-art absolute flex h-[52cqw] w-[38cqw] flex-col gap-[2cqw] rounded-[2.5cqw] bg-white p-[3cqw] shadow-[0_3cqw_6cqw_-2cqw_rgb(120_90_0/0.4)]"
        :class="screen"
      >
        <span class="h-[2.5cqw] w-1/2 rounded-full bg-brand" />
        <span class="h-[18cqw] rounded-[1.5cqw]" :class="['bg-[#dcefe6]', 'bg-[#dde3f5]', 'bg-[#fbe0d8]'][i]" />
        <span class="h-[2cqw] rounded-full bg-slate-200" />
        <span class="h-[2cqw] w-2/3 rounded-full bg-slate-200" />
        <span class="mt-auto h-[6cqw] rounded-[1.5cqw] bg-primary" />
      </div>
    </div>

    <div v-else-if="cover.type === 'landing'" class="grid h-full place-items-center">
      <div class="cover-art flex w-[76cqw] flex-col gap-[3cqw] rounded-[2.5cqw] bg-white p-[4cqw] shadow-[0_4cqw_7cqw_-3cqw_rgb(20_33_61/0.5)]">
        <div class="flex justify-between">
          <span class="h-[2.5cqw] w-[14cqw] rounded-full bg-brand" />
          <span class="h-[2.5cqw] w-[24cqw] rounded-full bg-slate-200" />
        </div>
        <div class="grid justify-items-center gap-[2.5cqw] rounded-[2cqw] bg-brand py-[6cqw]">
          <span class="h-[3.5cqw] w-[46cqw] rounded-full bg-white" />
          <span class="h-[2cqw] w-[34cqw] rounded-full bg-white/40" />
          <span class="h-[5cqw] w-[18cqw] rounded-[1.5cqw] bg-highlight" />
        </div>
        <div class="grid grid-cols-3 gap-[2.5cqw]">
          <span v-for="n in 3" :key="n" class="h-[12cqw] rounded-[1.5cqw] bg-slate-100" />
        </div>
      </div>
    </div>

    <div v-else-if="cover.type === 'icons'" class="grid h-full place-items-center">
      <div class="cover-art grid grid-cols-4 gap-[3cqw]">
        <span v-for="(icon, i) in icons" :key="i" class="grid size-[16cqw] place-items-center rounded-[3cqw] bg-white text-brand shadow-sm">
          <component :is="icon" class="size-[8cqw]" />
        </span>
      </div>
    </div>

    <div v-else class="grid h-full place-items-center">
      <div class="cover-art w-[76cqw] overflow-hidden rounded-[2.5cqw] bg-white shadow-[0_4cqw_7cqw_-3cqw_rgb(6_63_48/0.5)]">
        <p class="bg-primary px-[4cqw] py-[2.5cqw] font-heading text-[4cqw] font-semibold text-white">Controle financeiro</p>
        <div class="grid grid-cols-3 gap-px bg-slate-200 font-mono text-[3.4cqw] text-brand">
          <span v-for="(cell, i) in ['Mês', 'Entrada', 'Saída', 'Jan', '5.200', '3.100', 'Fev', '5.400', '2.900']" :key="i" class="bg-white px-[3cqw] py-[1.8cqw]">
            {{ cell }}
          </span>
        </div>
        <div class="flex h-[18cqw] items-end gap-[3cqw] px-[5cqw] pt-[3cqw]">
          <span v-for="h in ['40%', '65%', '50%', '85%', '70%', '100%']" :key="h" class="flex-1 rounded-t-[1cqw] bg-primary/70" :style="{ height: h }" />
        </div>
      </div>
    </div>
  </div>
</template>
