<script setup lang="ts">
import { Check } from '@lucide/vue'

// current: etapa atual; 4 significa que todas foram concluídas
defineProps<{ current: number }>()

const steps = ['Seus dados', 'Pagamento', 'Confirmação']
</script>

<template>
  <ol class="flex items-center gap-2 text-xs sm:text-sm" aria-label="Etapas da compra">
    <li
      v-for="(step, index) in steps"
      :key="step"
      class="flex items-center gap-2 not-last:flex-1 not-last:after:h-px not-last:after:flex-1 not-last:after:bg-border"
      :class="index + 1 > current ? 'text-muted-foreground' : 'text-foreground'"
      :aria-current="index + 1 === current ? 'step' : undefined"
    >
      <span
        class="grid size-6 place-items-center rounded-full border text-xs font-medium"
        :class="index + 1 <= current && 'border-primary bg-primary text-primary-foreground'"
      >
        <Check v-if="index + 1 < current" class="size-3.5" aria-hidden="true" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      {{ step }}
    </li>
  </ol>
</template>
