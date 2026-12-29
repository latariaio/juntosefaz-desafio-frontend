<script setup lang="ts">
import { Check, Copy } from '@lucide/vue'
import { toDataURL } from 'qrcode'
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'

const props = defineProps<{ code: string }>()

const qrCode = ref('')
const copied = ref(false)
const copyError = ref(false)

watch(
  () => props.code,
  async (code) => {
    copied.value = false
    // sem o QR Code o cliente ainda paga pelo copia e cola
    qrCode.value = await toDataURL(code, { width: 440, margin: 1 }).catch(() => '')
  },
  { immediate: true },
)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    copyError.value = false
  } catch {
    copyError.value = true
  }
}
</script>

<template>
  <div class="grid w-full max-w-64 justify-items-center gap-3 justify-self-center">
    <img v-if="qrCode" :src="qrCode" alt="QR Code do Pix" width="220" height="220" class="rounded-lg border bg-white p-2" />
    <p class="text-sm font-medium">Pix copia e cola</p>
    <code class="max-h-20 w-full overflow-y-auto rounded-lg border bg-muted p-3 text-xs break-all">{{ code }}</code>
    <Button size="lg" class="h-11 w-full" @click="copyCode">
      <Check v-if="copied" aria-hidden="true" />
      <Copy v-else aria-hidden="true" />
      {{ copied ? 'Código copiado' : 'Copiar código' }}
    </Button>
    <p class="sr-only" role="status">{{ copied ? 'Código copiado' : '' }}</p>
    <p v-if="copyError" class="text-sm text-destructive" role="alert">
      Não foi possível copiar. Selecione o código e copie manualmente.
    </p>
  </div>
</template>
