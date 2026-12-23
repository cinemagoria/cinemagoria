<template>
  <div class="pg-section">
    <div class="pg-label">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      Viewing progress
    </div>

    <div class="pg-row">
      <div class="pg-dial">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <linearGradient id="viewingProgressRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#8BE9FD"/>
              <stop offset="100%" stop-color="#1F5467"/>
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(139,233,253,0.12)" stroke-width="8"/>
          <circle
            cx="60" cy="60" r="52" fill="none" stroke="url(#viewingProgressRing)" stroke-width="8" stroke-linecap="round"
            :stroke-dasharray="2 * Math.PI * 52"
            :stroke-dashoffset="2 * Math.PI * 52 * (1 - progressPercentage / 100)"
            class="pg-ring" />
        </svg>
        <span class="pg-pct">{{ progressPercentage }}<em>%</em></span>
      </div>

      <div class="pg-controls">
        <input
          v-if="runtime"
          type="range"
          class="pg-slider"
          min="0"
          :max="runtime"
          step="1"
          v-model.number="watchedMinutes"
          aria-label="Minutes watched" />
        <input v-else type="range" class="pg-slider" min="0" max="100" step="1" v-model.number="progressPercentage" aria-label="Percent watched" />

        <div v-if="runtime" class="pg-times">
          <div class="pg-time">
            <span class="pg-time-label">Watched</span>
            <span class="pg-entry">
              <input type="number" min="0" :max="Math.floor(runtime / 60)" v-model.number="watchedHours" aria-label="Hours watched" />
              <em>h</em>
              <input type="number" min="0" max="59" v-model.number="watchedMins" aria-label="Minutes watched" />
              <em>m</em>
            </span>
          </div>
          <div class="pg-time pg-time--right">
            <span class="pg-time-label">Remaining</span>
            <span class="pg-time-value">{{ progressRemaining }}</span>
          </div>
        </div>
        <p v-else class="pg-no-duration">Duration not available</p>
      </div>
    </div>
  </div>
</template>

<script>
import { getMovieRuntime } from '~/utils/api'

// shortcut: Hero.vue and pages/lists/[slug].vue still carry their own copy, replace them when either changes.
export default {
  props: {
    userEmail: { type: String, required: true },
    details: { type: Object, required: true },
  },

  data() {
    return { loaded: false, percentage: 0, watchedMinutes: 0, runtime: Number(this.details.runtime) || 0 }
  },

  computed: {
    url() {
      return `/api/progress/${encodeURIComponent(this.userEmail)}/movie/${this.details.idForDb}`
    },
    progressPercentage: {
      get() {
        if (!this.runtime) return this.percentage
        return Math.min(100, Math.round(this.watchedMinutes / this.runtime * 100))
      },
      set(value) {
        this.percentage = Math.min(100, Math.max(0, Number(value) || 0))
        this.watchedMinutes = Math.round(this.runtime * this.percentage / 100)
      },
    },
    watchedHours: {
      get() { return Math.floor(this.watchedMinutes / 60) },
      set(value) { this.setWatched((Number(value) || 0) * 60 + this.watchedMinutes % 60) },
    },
    watchedMins: {
      get() { return this.watchedMinutes % 60 },
      set(value) { this.setWatched(this.watchedHours * 60 + (Number(value) || 0)) },
    },
    progressRemaining() {
      const rest = Math.max(0, this.runtime - this.watchedMinutes)
      return rest < 60 ? `${rest}m` : `${Math.floor(rest / 60)}h${rest % 60 ? ` ${rest % 60}m` : ''}`
    },
  },

  async mounted() {
    try {
      const [stored, runtime] = await Promise.all([
        fetch(`${this.url}?_t=${Date.now()}`).then(response => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          return response.json()
        }),
        this.runtime || getMovieRuntime(this.details.idForDb),
      ])
      this.runtime = runtime || Number(stored.total_duration_minutes) || 0
      if (stored.found) {
        this.progressPercentage = stored.progress_percentage
        if (this.runtime && Number(stored.elapsed_minutes) > 0) this.setWatched(stored.elapsed_minutes)
      }
      this.loaded = true
    } catch (error) {
      console.error('Error loading progress:', error)
    }
  },

  methods: {
    setWatched(value) {
      this.watchedMinutes = Math.min(this.runtime, Math.max(0, Math.round(Number(value) || 0)))
    },

    // Never saves over progress that failed to load.
    async save(rated) {
      if (!this.loaded) return
      // A rating marks the movie watched unless progress is partway (same rule as the hero).
      if (rated && (this.progressPercentage === 0 || this.progressPercentage >= 80)) this.progressPercentage = 100
      try {
        const response = await fetch(this.url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            progress_percentage: this.progressPercentage,
            elapsed_minutes: this.watchedMinutes,
            total_duration_minutes: this.runtime,
          }),
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        window.dispatchEvent(new CustomEvent('progress-updated'))
      } catch (error) {
        console.error('Error saving progress:', error)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.pg-section {
  width: 100%;
  margin-bottom: 16px;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(139, 233, 253, 0.14);
}

.pg-label {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(139, 233, 253, 0.9);

  svg { width: 13px; height: 13px; }
}

.pg-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pg-dial {
  position: relative;
  flex-shrink: 0;
  width: 76px;
  height: 76px;

  svg { width: 100%; height: 100%; }
}

.pg-ring {
  transform: rotate(-90deg);
  transform-origin: center;
  transition: stroke-dashoffset 0.35s ease;
}

.pg-pct {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 19px;
  font-weight: 800;
  line-height: 1;
  color: #fff;
  font-variant-numeric: tabular-nums;

  em {
    margin-left: 1px;
    font-size: 11px;
    font-style: normal;
    font-weight: 700;
    color: rgba(139, 233, 253, 0.8);
  }
}

.pg-controls { flex: 1; min-width: 0; }

.pg-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  margin: 0 0 14px;
  border-radius: 999px;
  background: rgba(139, 233, 253, 0.14);
  outline: none;
  cursor: pointer;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: linear-gradient(135deg, #8BE9FD, #5cc4d8);
    border: 2px solid rgba(3, 4, 6, 0.9);
    box-shadow: 0 0 10px rgba(139, 233, 253, 0.45);
    cursor: pointer;
  }

  &::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: linear-gradient(135deg, #8BE9FD, #5cc4d8);
    border: 2px solid rgba(3, 4, 6, 0.9);
    box-shadow: 0 0 10px rgba(139, 233, 253, 0.45);
    cursor: pointer;
  }

  &:focus-visible { box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.25); }
}

.pg-times {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}

.pg-time {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;

  &.pg-time--right { text-align: right; }
}

.pg-time-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.4);
}

.pg-time-value {
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.pg-entry {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  padding: 5px 9px;
  border-radius: 9px;
  border: 1px solid rgba(139, 233, 253, 0.2);
  background: rgba(0, 0, 0, 0.3);
  transition: border-color 0.2s ease, background 0.2s ease;

  &:focus-within {
    border-color: rgba(139, 233, 253, 0.6);
    background: rgba(0, 0, 0, 0.4);
  }

  input {
    width: 2.4ch;
    padding: 0;
    border: 0;
    background: transparent;
    color: #fff;
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    text-align: center;
    outline: none;
    -moz-appearance: textfield;
    appearance: textfield;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
  }

  em {
    margin-right: 3px;
    font-size: 10px;
    font-style: normal;
    font-weight: 700;
    color: #8BE9FD;
  }
}

.pg-no-duration {
  margin: 0;
  font-size: 12px;
  font-style: italic;
  color: rgba(255, 255, 255, 0.35);
}

@media (max-width: 480px) {
  .pg-row { gap: 12px; }
  .pg-dial { width: 64px; height: 64px; }
}
</style>
