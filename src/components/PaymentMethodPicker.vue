<script setup lang="ts">
import { CreditCard, QrCode } from '@lucide/vue'
import { methodNames } from '@/lib/payment'
import type { PaymentMethod } from '@/lib/types'

const selected = defineModel<PaymentMethod>({ required: true })
const methods = Object.keys(methodNames) as PaymentMethod[]
</script>

<template>
  <!-- botões de opção nativos: setas do teclado e leitor de tela já funcionam -->
  <fieldset>
    <legend class="font-semibold">Forma de pagamento</legend>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <label
        v-for="method in methods"
        :key="method"
        class="flex cursor-pointer items-center gap-3 rounded-xl border border-input p-3 text-sm font-medium has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
      >
        <input v-model="selected" type="radio" name="payment-method" :value="method" class="accent-primary size-4 shrink-0" />
        {{ methodNames[method] }}
        <component :is="method === 'PIX' ? QrCode : CreditCard" class="ml-auto size-4 shrink-0" aria-hidden="true" />
      </label>
    </div>
  </fieldset>
</template>
