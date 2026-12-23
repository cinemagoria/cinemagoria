<template>
  <div class="card" :class="{ 'card--festival': media === 'festival' }">
    <nuxt-link
      class="card__link"
      :to="getRouteLink()">
      
      <CardActions v-if="context === 'list'" :item="item" :currentList="list" />

      <div class="card__img">        
        <div v-if="isLoading" class="card-loader">
          <Loader :size="40" />
        </div>

        <QuickFav v-if="media !== 'production' && media !== 'person' && media !== 'streaming' && media !== 'festival'" :item="item" />

        <img
          v-if="poster"
          ref="posterImage"
          :src="poster"
          loading="lazy"
          :class="{ 'card__img--logo': media === 'production' || media === 'streaming' }"
          :alt="name"
          :style="{ opacity: isLoading ? 0 : 1, transition: 'opacity 0.5s ease' }"
          @load="onImageLoaded"
          @error="$event.target.src = '/placeholders/image_not_found_yet_es.webp'; onImageLoaded($event)">

        <img
          v-else
          ref="posterImage"
          src="/placeholders/image_not_found_yet_es.webp"
          alt="Imagen no encontrada"
          class="card__img--poster"
          style="width: 100%; height: 100%; object-fit: cover;"
          @load="onImageLoaded"
          @error="onImageLoaded">

          <div v-if="media === 'streaming'" class="card__badge">Plataforma de Streaming</div>
          <div v-if="media === 'production'" class="card__badge">Productora</div>
      </div>

      <!-- Festival backdrops already carry the name, year and dates. -->
      <div v-if="media !== 'festival'" :class="knownFor ? 'card__person-meta' : null">
        <h2
          class="card__name"
          :class="{ 'card__name--rounded': !year && !hasRating && !knownFor }">
          {{ name }}
        </h2>

        <div v-if="knownFor" class="card__known-for">
          <span v-if="knownFor.department" class="card__known-for-dept">{{ knownFor.department }}</span>
          <span v-if="knownFor.title" class="card__known-for-title">{{ knownFor.title }}</span>
        </div>
      </div>

      <div
        v-if="year"
        class="card__release-year"
        :class="{ 'card__release-year--rounded': !hasRating }">
        {{ year }}
      </div>
      

      <div
        v-if="hasRating"
        class="card__rating">
        <template v-if="hasRealRating">
          <div
            v-if="stars"
            class="card__stars">
            <div :style="{ width: `${stars}%` }" />
          </div>

          <div
            v-if="item.rating_source === 'imdb' && item.imdb_rating"
            class="card__vote">
            {{ item.imdb_rating.toFixed(1) }}
          </div>
          <div
            v-else-if="item.vote_average"
            class="card__vote">
            {{ parseFloat(item.vote_average).toFixed(1) }}
          </div>
        </template>

        <!-- eslint-disable-next-line -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.5"
          stroke="#26C4D9"
          class="card__no-rating-yet"
          role="img"
          aria-label="Próximamente"
          tabindex="0">
          <title>Próximamente</title>
          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 2.994v2.25m10.5-2.25v2.25m-14.252 13.5V7.491a2.25 2.25 0 0 1 2.25-2.25h13.5a2.25 2.25 0 0 1 2.25 2.25v11.251m-18 0a2.25 2.25 0 0 0 2.25 2.25h13.5a2.25 2.25 0 0 0 2.25-2.25m-18 0v-7.5a2.25 2.25 0 0 1 2.25-2.25h13.5a2.25 2.25 0 0 1 2.25 2.25v7.5m-6.75-6h2.25m-9 2.25h4.5m.002-2.25h.005v.006H12v-.006Zm-.001 4.5h.006v.006h-.006v-.005Zm-2.25.001h.005v.006H9.75v-.006Zm-2.25 0h.005v.005h-.006v-.005Zm6.75-2.247h.005v.005h-.005v-.005Zm0 2.247h.006v.006h-.006v-.006Zm2.25-2.248h.006V15H16.5v-.005Z" />
        </svg>
      </div>
    </nuxt-link>
  </div>
</template>

<script>
import { apiImgUrl } from '~/utils/api';
import { name, stars, poster as posterMixin } from '~/mixins/Details';
import QuickFav from '~/components/global/QuickFav';
import CardActions from '~/components/global/CardActions.vue';
import Loader from '~/components/Loader.vue';

export default {
  components: {
    QuickFav,
    CardActions,
    Loader,
  },
  mixins: [
    name,
    stars,
    posterMixin,
  ],

  props: {
    item: {
      type: Object,
      required: true,
    },
    context: {
      type: String,
      default: 'home'
    },
    list: {
      type: Object,
      default: null
    }
  },

  data() {
    return {
      isLoading: true,
    };
  },

  mounted() {
    this.checkImageLoaded();
  },

  watch: {
    item: {
      immediate: true,
      handler() {
        this.isLoading = true;
        this.$nextTick(() => {
           this.checkImageLoaded();
        });
      }
    }
  },

  methods: {
    checkImageLoaded() {
      const img = this.$refs.posterImage;
      if (img && img.complete && img.naturalHeight !== 0) {
        this.onImageLoaded();
      }
    },
    onImageLoaded() {
      this.isLoading = false;
    },
    formatDepartment(department) {
      if (!department) return '';
      const labels = {
        'Acting': 'Actuación',
        'Directing': 'Dirección',
        'Writing': 'Guion',
        'Production': 'Producción',
        'Editing': 'Edición',
        'Camera': 'Cámara',
        'Art': 'Arte',
        'Sound': 'Sonido',
        'Visual Effects': 'Efectos Visuales',
        'Costume & Make-Up': 'Vestuario y Maquillaje',
        'Lighting': 'Iluminación',
        'Crew': 'Equipo',
        'Creator': 'Creador'
      };
      return labels[department] || department;
    },

    getRouteLink() {
        if (this.item.media_type === 'production') {
            return { name: 'production-slug', params: { slug: this.item.slug } };
        }
        if (this.item.media_type === 'streaming') {
            return { name: 'streaming-slug', params: { slug: this.item.slug } };
        }
        if (this.item.media_type === 'festival') {
            return { name: `festival-${this.item.slug}` };
        }
        return { name: `${this.media}-id`, params: { id: this.item.id } };
    }
  },

  computed: {
    hasRating() {
      return !['person', 'streaming', 'production', 'festival'].includes(this.media) && (this.stars || this.item.vote_average || this.item.imdb_rating);
    },
    hasRealRating() {
      if (this.item.rating_source === 'imdb') {
        return typeof this.item.imdb_rating === 'number' && this.item.imdb_rating > 0;
      }
      const va = parseFloat(this.item.vote_average);
      return !isNaN(va) && va > 0;
    },
    poster () {
      if (this.media === 'festival') return this.item.backdrop_path;
      if (this.poster_path) return this.poster_path;
      if (this.item.profile_path) {
        return `${apiImgUrl}/w500${this.item.profile_path}`;
      } else if (this.item.logo_path) {
        return `${apiImgUrl}/w500${this.item.logo_path}`;
      } else {
        return false;
      }
    },

    knownFor () {
      if (this.media !== 'person') return null;
      const department = this.formatDepartment(this.item.known_for_department);
      const credits = Array.isArray(this.item.known_for) ? this.item.known_for : [];
      const title = credits.map(credit => credit.title || credit.name).find(Boolean) || '';
      if (!department && !title) return null;
      return { department, title };
    },

    media () {
      if (this.item.media_type) {
        return this.item.media_type;
      } else if (this.item.name) {
        return 'tv';
      } else {
        return 'movie';
      }
    },

    year () {
      const date = this.item.release_date || this.item.first_air_date;
      if (!date) return null;
      
      const startYear = new Date(date).getFullYear();
      
      if (this.media === 'tv') {
        const lastDate = this.item.last_air_date || this.item.end_date;
        const endYear = lastDate ? new Date(lastDate).getFullYear() : null;
        const isFinished = ['Ended', 'Canceled'].includes(this.item.status);
        if (isFinished && endYear && endYear !== startYear) {
          return `${startYear}-${endYear}`;
        }
      }
      
      return startYear;
    },
  },
};
</script>

<style lang="scss" scoped>
.card__link {
  display: block;
  position: relative;
}

.card__name--rounded {
  border-bottom-left-radius: 15px;
  border-bottom-right-radius: 15px;
}

.card__img {
  position: relative;
  overflow: hidden;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  transform: translateZ(0);
}
.card__img img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card__img--logo {
  object-fit: contain !important;
  padding: 20px;
  background-color: #8BE9FD;
  width: 100%;
  height: 100%;
}

.card--festival .card__img {
  padding-top: 0;
  height: auto;
  aspect-ratio: 1392 / 768;
  border: 1px solid rgba(139, 233, 253, 0.2);
  border-radius: 15px;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.card--festival .card__link:focus-visible .card__img {
  border-color: #8BE9FD;
}

@media (hover: hover) {
  .card--festival .card__link:hover .card__img {
    border-color: #8BE9FD;
    box-shadow: 0 0 16px rgba(139, 233, 253, 0.25);
  }
}

.card-loader {
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  background-color: #0000004e;
  z-index: 2;
}

.card__indicator {
  font-size: 0.8rem;
  color: #8BE9FD;
  margin-top: 0.2rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card__badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(0, 0, 0, 0.75);
  color: #8BE9FD;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  z-index: 5;
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 4px rgba(0,0,0,0.3);

  @media (max-width: 500px) {
    font-size: 0.6rem;
    padding: 2px 4px;
    top: 5px;
    right: 5px;
  }
}

.card__release-year {
  font-family: var(--font-display);
  font-size: 1.3rem;
  color: #fff !important;
  text-align: center;
  font-weight: 600;
  background-color: #000;
  position: relative;
  top: -29px;
  padding-bottom: 5px;
  display: block;
  z-index: 5;
}

.card__release-year--rounded {
  border-bottom-left-radius: 15px;
  border-bottom-right-radius: 15px;
}

.card__person-meta {
  position: relative;
  top: -20px;
  margin-bottom: -20px;
  padding: 0 0.6rem 0.8rem;
  background: #000;
  text-align: center;
  border-bottom-left-radius: 15px;
  border-bottom-right-radius: 15px;
}

.card__person-meta .card__name {
  position: static;
  top: auto;
  margin-top: 0;
  margin-bottom: 0.2rem;
  padding-top: 0.4rem;
  background: transparent;
  text-align: center;
}

.card__known-for {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.card__known-for-dept {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #8BE9FD;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__known-for-title {
  font-size: 1.1rem;
  font-weight: 300;
  line-height: 1.3;
  color: #a0aab2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__rating {
  display: flex !important;
  align-items: center;
  justify-content: center;
  margin-top: 0;
}

.card__no-rating-yet {
  width: 1.6rem;
  height: 1.6rem;
  display: block;
}

@media (min-width: 1200px) {
  .card__no-rating-yet {
    width: 1.8rem;
    height: 1.8rem;
  }
}
</style>