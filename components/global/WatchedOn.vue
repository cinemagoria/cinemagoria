<template>
  <div class="watched-on" role="group" aria-label="¿Cuándo la viste?">
    <span v-if="active !== 'date'" class="watched-on__label">La viste</span>
    <template v-if="active === 'date'">
      <input type="date" class="watched-on__input" min="1900-01-01" :max="today" :value="date" aria-label="Fecha en que la viste" @input="pick($event, 'date')" />
      <span>o</span>
      <input type="number" class="watched-on__input watched-on__input--year" min="1900" :max="today.slice(0, 4)" step="1" :value="year" placeholder="Año" aria-label="Año en que la viste" @input="pick($event, 'year')" />
      <button type="button" class="watched-on__option" aria-label="Quitar fecha" @click="choose('date')">×</button>
    </template>
    <template v-else>
      <button
        v-for="option in options"
        :key="option.id"
        type="button"
        class="watched-on__option"
        :class="{ 'watched-on__option--active': active === option.id }"
        :aria-pressed="active === option.id"
        :title="option.title"
        @click="choose(option.id)">{{ option.label }}</button>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

// 'YYYY-MM-DD', 'YYYY', 'before', null (no data) or undefined (not loaded: the API keeps what it has).
const props = defineProps({ modelValue: { type: String, default: undefined } })
const emit = defineEmits(['update:modelValue'])

const options = [
  { id: 'today', label: 'Hoy' },
  { id: 'before', label: 'Antes', title: 'Ya la había visto, sin fecha' },
  { id: 'date', label: 'Fecha' },
]

const now = new Date()
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

const picking = ref(false)
const date = ref('')
const year = ref('')

const active = computed(() => {
  if (picking.value) return 'date'
  if (!props.modelValue) return ''
  if (props.modelValue === today) return 'today'
  return props.modelValue === 'before' ? 'before' : 'date'
})

// Half-typed dates emit null, so the fields keep their own text and only follow real values.
watch(() => props.modelValue, (value) => {
  if (!value) return
  date.value = value.length === 10 ? value : ''
  year.value = value.length === 4 ? value : ''
}, { immediate: true })

function choose(id) {
  const clear = active.value === id
  picking.value = id === 'date' && !clear
  if (picking.value && props.modelValue === today) return
  date.value = ''
  year.value = ''
  emit('update:modelValue', clear || id === 'date' ? null : id === 'today' ? today : id)
}

function pick(event, field) {
  const { value, validity } = event.target
  picking.value = true
  date.value = field === 'date' ? value : ''
  year.value = field === 'year' ? value : ''
  emit('update:modelValue', value && validity.valid ? value : null)
}
</script>

<style scoped>
.watched-on {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  width: 100%;
  min-height: 26px;
  margin-bottom: 12px;
  font-size: 12px;
  color: #a0aab2;
}

.watched-on__label {
  margin-right: auto;
}

.watched-on__option,
.watched-on__input {
  height: 26px;
  min-height: 0;
  padding: 0 9px;
  border-radius: 999px;
  background: transparent;
  border: 1px solid transparent;
  color: #cfd6dc;
  font-family: inherit;
  font-size: 12px;
  line-height: 1;
  box-sizing: border-box;
}

.watched-on__option {
  cursor: pointer;
}

.watched-on__option:hover,
.watched-on__option--active {
  color: #8BE9FD;
}

.watched-on__option:focus-visible,
.watched-on__input:focus,
.watched-on__option--active {
  outline: none;
  border-color: rgba(139, 233, 253, 0.6);
}

.watched-on__input {
  width: 122px;
  min-width: 0;
  border-color: rgba(139, 233, 253, 0.2);
  color-scheme: dark;
}

.watched-on__input--year {
  width: 58px;
  appearance: textfield;
}
</style>
