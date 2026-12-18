<template>
  <div class="list-search" :class="{ 'list-search--open': open, 'list-search--boxed': boxed }">
    <div class="list-search__label">
      <slot />
    </div>

    <button ref="toggleRef" type="button" class="list-search__btn list-search__toggle" aria-label="Buscar colecciones" @click="openSearch">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    </button>

    <div v-if="open" class="list-search__field">
      <input
        ref="inputRef"
        v-model="query"
        type="text"
        class="list-search__input"
        placeholder="Buscar colecciones…"
        aria-label="Buscar colecciones"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="search"
        @keydown.esc.stop="closeSearch"
      >
      <!-- .stop: this button leaves the DOM, so an outside-click handler on the host would close it too. -->
      <button type="button" class="list-search__btn" aria-label="Cancelar búsqueda" @click.stop="closeSearch">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </button>
    </div>
  </div>
</template>

<script setup>
// Header of a list picker that turns into a search field. It only holds the
// text: the host filters the lists it already loaded, so typing makes no request.
import { ref, nextTick, onBeforeUnmount } from 'vue';

// boxed: framed field, aligned with a 36px close button next to it.
defineProps({ boxed: { type: Boolean, default: false } });
const query = defineModel({ type: String, default: '' });
const open = ref(false);
const inputRef = ref(null);
const toggleRef = ref(null);

function openSearch () {
  open.value = true;
  nextTick(() => inputRef.value?.focus());
}
function closeSearch () {
  open.value = false;
  query.value = '';
  nextTick(() => toggleRef.value?.focus());
}

// Closing the picker mid-search must not leave it filtered the next time.
onBeforeUnmount(() => { query.value = ''; });
</script>

<style lang="scss" scoped>
$cyan: #8BE9FD;

// The field covers the label and icon instead of replacing them, so opening never moves the host.
.list-search {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}

.list-search__label {
  min-width: 0;
}

.list-search--open {
  .list-search__label,
  .list-search__toggle { visibility: hidden; }
}

.list-search__btn {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: none;
  border: none;
  border-radius: 4px;
  color: $cyan;
  cursor: pointer;
  opacity: 0.85;
  transition: opacity 0.2s ease;

  svg {
    display: block;
    width: 14px;
    height: 14px;
  }

  // Tiny icon, finger-sized target.
  &::after {
    content: '';
    position: absolute;
    inset: -12px;
  }

  &:hover { opacity: 1; }

  &:focus-visible {
    outline: 2px solid $cyan;
    outline-offset: 3px;
  }
}

.list-search__field {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: inherit;
  animation: listSearchIn 0.2s ease;
}

.list-search__input {
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  background: none;
  border: none;
  outline: none;
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  letter-spacing: normal;

  &::placeholder { color: rgba(255, 255, 255, 0.4); }

  // iOS zooms the page into any focused field under 16px.
  @media (pointer: coarse) { font-size: 16px; }
}

.list-search--boxed {
  .list-search__toggle {
    align-self: flex-start;
    height: 36px;

    svg {
      width: 17px;
      height: 17px;
    }
  }

  .list-search__field {
    bottom: auto;
    height: 36px;
    padding: 0 12px;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba($cyan, 0.25);
    border-radius: 10px;
    box-sizing: border-box;
    transition: border-color 0.2s ease;

    &:focus-within { border-color: rgba($cyan, 0.6); }
  }
}

@keyframes listSearchIn {
  from { opacity: 0; }
}
</style>
