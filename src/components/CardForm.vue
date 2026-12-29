<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
import { computed, nextTick, reactive, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cardSummary, maskCvv, maskExpiry, maskNumber, testCard, validateCard, type CardForm } from '@/lib/card'
import type { PaymentChoice } from '@/lib/types'

defineProps<{ busy: boolean; label: string }>()
// o formulário só entrega a bandeira e os 4 últimos dígitos
const emit = defineEmits<{ pay: [card: NonNullable<PaymentChoice['card']>] }>()

const card = reactive<CardForm>({ number: '', name: '', expiry: '', cvv: '' })
const errors = ref<Partial<CardForm>>({})
const form = ref<HTMLFormElement>()

// sem autocomplete, para o navegador não sugerir um cartão de verdade
const fields = computed(() => [
  { key: 'number', label: 'Número do cartão', mask: maskNumber, inputmode: 'numeric', class: 'col-span-2' },
  { key: 'name', label: 'Nome impresso no cartão', mask: (v: string) => v.toUpperCase(), inputmode: 'text', class: 'col-span-2' },
  { key: 'expiry', label: 'Validade (MM/AA)', mask: maskExpiry, inputmode: 'numeric', class: '' },
  { key: 'cvv', label: 'CVV', mask: maskCvv, inputmode: 'numeric', class: '' },
] as const)

function type(event: Event, key: keyof CardForm, mask: (value: string) => string) {
  const input = event.target as HTMLInputElement
  card[key] = mask(input.value)
  // o valor do campo acompanha a máscara mesmo quando ela descarta o que foi digitado
  input.value = card[key]
}

function fill() {
  Object.assign(card, testCard)
  errors.value = {}
}

async function submit() {
  errors.value = validateCard(card)
  if (!Object.keys(errors.value).length) return emit('pay', cardSummary(card.number))

  await nextTick()
  const field = form.value?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
  field?.scrollIntoView?.({ block: 'center' })
  field?.focus({ preventScroll: true })
}
</script>

<template>
  <form ref="form" class="grid max-w-md grid-cols-2 gap-4" novalidate autocomplete="off" @submit.prevent="submit">
    <div class="col-span-2 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">
      <p><strong>Ambiente de testes: não use um cartão de verdade.</strong> O número e o CVV não saem do seu navegador.</p>
      <Button type="button" variant="outline" size="lg" class="mt-2 text-foreground" @click="fill">Preencher com cartão fictício</Button>
    </div>

    <div v-for="field in fields" :key="field.key" class="grid content-start gap-2" :class="field.class">
      <Label :for="`card-${field.key}`">{{ field.label }}</Label>
      <Input
        :id="`card-${field.key}`"
        class="h-11"
        :model-value="card[field.key]"
        :inputmode="field.inputmode"
        autocomplete="off"
        spellcheck="false"
        :aria-invalid="!!errors[field.key]"
        :aria-describedby="`card-${field.key}-error`"
        @input="type($event, field.key, field.mask)"
      />
      <p :id="`card-${field.key}-error`" class="text-sm text-destructive" aria-live="polite">{{ errors[field.key] }}</p>
    </div>

    <Button type="submit" size="lg" class="col-span-2 h-12 text-base" :disabled="busy">
      <LoaderCircle v-if="busy" class="animate-spin" aria-hidden="true" />
      {{ busy ? 'Processando' : label }}
    </Button>
  </form>
</template>
