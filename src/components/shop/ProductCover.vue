<script setup lang="ts">
// capas desenhadas em HTML e CSS (a API não tem imagem). Tudo é medido em cqw, então escala junto.
defineProps<{ slug: string }>()

const query = ['select nome, total', 'from pedidos', "where status = 'PAID'", 'order by total desc;']
</script>

<template>
  <div class="@container aspect-[4/3] overflow-hidden select-none" aria-hidden="true">
    <div v-if="slug === 'ebook-node'" class="grid h-full place-items-center bg-[#dcefe6]">
      <div class="cover-art flex h-[64cqw] w-[46cqw] flex-col justify-between rounded-r-[2cqw] border-l-[2.5cqw] border-[#063f30] bg-[#0b7a5b] p-[4cqw] text-white shadow-[3cqw_3cqw_6cqw_-2cqw_rgb(6_63_48/0.55)]">
        <span class="text-[3.2cqw] text-emerald-100">Guia prático</span>
        <span class="font-heading text-[7.5cqw] leading-[0.95] font-bold">APIs com Node.js</span>
        <span class="font-mono text-[3cqw] text-highlight">app.get('/api')</span>
      </div>
    </div>

    <div v-else-if="slug === 'curso-sql'" class="grid h-full place-items-center bg-[#dde3f5]">
      <div class="cover-art w-[78cqw] overflow-hidden rounded-[2.5cqw] bg-brand shadow-[0_4cqw_7cqw_-3cqw_rgb(20_33_61/0.6)]">
        <div class="flex items-center gap-[1.5cqw] border-b border-white/10 px-[3cqw] py-[2.5cqw]">
          <span v-for="n in 3" :key="n" class="size-[2cqw] rounded-full bg-white/25" />
          <span class="ml-[2cqw] font-heading text-[3.8cqw] font-semibold text-white">SQL na prática</span>
        </div>
        <div class="p-[4cqw] font-mono text-[3.8cqw] leading-[1.7] text-slate-200">
          <p v-for="line in query" :key="line">{{ line }}</p>
        </div>
        <div class="h-[1.2cqw] bg-white/10"><div class="h-full w-2/5 bg-highlight" /></div>
      </div>
    </div>

    <div v-else-if="slug === 'templates-ui'" class="relative h-full bg-[#fdeec2]">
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

    <div v-else class="grid h-full place-items-center bg-muted font-heading text-[8cqw] font-bold text-muted-foreground">
      Produto digital
    </div>
  </div>
</template>
