<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

defineProps<{ message: string; retry?: boolean }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <Alert variant="destructive">
    <AlertTitle>Algo deu errado</AlertTitle>
    <AlertDescription>
      <p>{{ message }}</p>
      <Button v-if="retry" variant="outline" size="sm" class="mt-2" @click="$emit('retry')">Tentar novamente</Button>
    </AlertDescription>
  </Alert>
</template>
