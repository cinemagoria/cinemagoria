<script setup>
const props = defineProps({ error: { type: Object, default: () => ({}) } })

const code = computed(() => props.error?.statusCode || props.error?.status || 500)
const is404 = computed(() => code.value === 404)
const digits = computed(() => String(code.value).split(''))

useHead({
  title: () => (is404.value ? 'Página no encontrada' : 'Algo salió mal'),
  meta: [{ name: 'robots', content: 'noindex' }],
})

// Nav, footer and search links change the URL but leave the error shown until it is cleared.
const route = useRoute()
watch(() => route.fullPath, () => clearError())

// Each digit is cut into horizontal bands shifted along a sine: it waves without changing height.
const BANDS = 20
const bands = Array.from({ length: BANDS }, (_, j) => {
  const y = (j + 0.5) / BANDS
  const top = j ? (j / BANDS) * 100 - 0.4 : -30
  const bottom = j < BANDS - 1 ? ((j + 1) / BANDS) * 100 + 0.4 : 130
  const rgb = [183, 243, 255].map((v, k) => Math.round(v + ([53, 167, 196][k] - v) * y))
  return { y, clip: `polygon(-30% ${top}%, 130% ${top}%, 130% ${bottom}%, -30% ${bottom}%)`, color: `rgb(${rgb})` }
})
const wave = (i, y) => `translateX(${(0.087 * Math.sin(2 * Math.PI * 1.2 * y + i * 2)).toFixed(3)}em)`
</script>

<template>
  <NuxtLayout>
    <main class="err">
      <div class="err__card">
        <div class="err__code" aria-hidden="true">
          <div class="err__digits">
            <span v-for="(d, i) in digits" :key="i" class="err__digit">
              <span
                v-for="(b, j) in bands"
                :key="j"
                class="err__band"
                :style="{ clipPath: b.clip, transform: wave(i, b.y), color: b.color }"
              >{{ d }}</span>
            </span>
          </div>
        </div>
        <span class="err__eyebrow">Error {{ code }}</span>
        <h1 class="err__title">{{ is404 ? 'No hay nada acá' : 'Algo salió mal' }}</h1>
        <p class="err__lead">{{ is404 ? 'Puede que el enlace esté roto.' : 'Probá de nuevo en un momento.' }}</p>
        <NuxtLink to="/" class="err__btn">Volver al inicio</NuxtLink>
      </div>
    </main>
  </NuxtLayout>
</template>

<style lang="scss" scoped>
@use 'sass:math';
@use '~/assets/css/utilities/variables' as *;

$depth: ();
@for $k from 1 through 12 {
  $depth: append($depth, #{$k * 0.0055}em #{$k * 0.0055}em 0 mix(#040e13, $primary-color, math.div($k, 12) * 100%), comma);
}

.err {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--page-header-space-top) 1.5rem 6rem;
  text-align: center;
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background:
    radial-gradient(ellipse 70% 55% at 50% 30%, rgba(31, 84, 103, 0.28) 0%, transparent 60%),
    radial-gradient(ellipse 50% 40% at 85% 0%, rgba(139, 233, 253, 0.07) 0%, transparent 55%);
}

// Same surface as the contact form card.
.err__card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 48rem;
  padding: 4rem 2.4rem 3.6rem;
  background: rgba(3, 4, 6, 0.7);
  background-image:
    radial-gradient(circle at 15% 0%, rgba(31, 84, 103, 0.18), transparent 50%),
    radial-gradient(circle at 90% 95%, rgba(139, 233, 253, 0.06), transparent 40%);
  border: 1px solid rgba(139, 233, 253, 0.18);
  border-radius: 18px;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, #8BE9FD, #1F5467, transparent);
    opacity: 0.85;
    pointer-events: none;
  }
}

.err__eyebrow {
  font-size: var(--page-eyebrow-size);
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: $cyan-color;
  font-weight: 700;
  padding: 6px 14px;
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 999px;
  background: rgba(139, 233, 253, 0.08);
  margin-bottom: 1.4rem;
}

.err__code {
  display: flex;
  justify-content: center;
  perspective: 700px;
  margin-bottom: 2.4rem;
}

.err__digits {
  display: flex;
  align-items: flex-end;
  gap: 0.13em;
  font: 600 clamp(6.4rem, 4rem + 6vw, 9.2rem) / 1 'Outfit', sans-serif;
  transform: rotateX(18deg);
  filter: drop-shadow(0 0 14px rgba(139, 233, 253, 0.18));
}

.err__digit {
  position: relative;
  display: inline-block;
}

.err__band {
  display: block;
  position: relative;
  text-shadow: $depth;

  & + & {
    position: absolute;
    inset: 0;
  }
}

.err__title {
  font-family: var(--font-display);
  font-size: clamp(2.6rem, 2.2rem + 1vw, 3.2rem);
  font-weight: var(--page-title-weight);
  letter-spacing: var(--page-title-tracking);
  line-height: var(--page-title-leading);
  color: var(--page-title-color);
  text-shadow: var(--page-title-glow);
  margin: 0 0 0.8rem;
}

.err__lead {
  font-size: var(--page-subtitle-size);
  line-height: var(--page-subtitle-leading);
  color: var(--page-subtitle-color);
  margin: 0 0 2.8rem;
}

.err__btn {
  padding: 0.8rem 1.8rem;
  font-size: 1.3rem;
  font-weight: 600;
  color: #04202a;
  text-decoration: none;
  border-radius: 999px;
  background:
    radial-gradient(120% 140% at 12% 0%, rgba(255, 255, 255, 0.5), transparent 58%),
    linear-gradient(145deg, #B7F3FF 0%, #8BE9FD 34%, #5CCBE6 68%, #35A7C4 100%);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover,
  &:focus-visible {
    box-shadow: 0 6px 24px rgba(139, 233, 253, 0.35);
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid $cyan-color;
    outline-offset: 3px;
  }
}
</style>
