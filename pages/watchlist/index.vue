<template>
  <div>
    <main class="main">
      <section class="watchlist-section">
        <UserNav @show-rated-modal="showRatedItems" />
        <nav class="navbar">
          <div class="header-title-container">
            <h1 class="page-title">Watchlist</h1>
            <p class="page-subtitle">Movies and shows saved to watch later.</p>
          </div>
        </nav>
        
        <div v-if="isLoadingFavorites" class="loading-state">
          <Loader />
        </div>

        <div v-else-if="showEmptyState" class="empty-state-container">
          <img src="/ui/cinema-popcorn.svg" alt="No favorites" class="empty-state-icon">
          <h3>No favorites added yet</h3>
          <p>
            Start building your watchlist by adding 
            <nuxt-link to="/movie" class="empty-state-link">Movies</nuxt-link> 
            and 
            <nuxt-link to="/tv" class="empty-state-link">TV shows</nuxt-link> 
            you want to watch!
          </p>
        </div>

        <div v-else class="wl-panel">
          <div class="column">
            <h2 class="title-secondary" style="color: #acafb5; font-size: 16px;">Favorite {{ filterText }}</h2>
            
             <div class="new-controls-container">
              <label class="switch">
                <input type="checkbox" :checked="filter === 'tvShows'" @change="toggleFilterType">
                <span>Movies</span>
                <span>TV Shows</span>
              </label>
              
              
              <div class="pagination" v-if="filteredItems.length > itemsPerPage">
                <button @click="goToFirst" :disabled="currentPage === 1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skip-back-icon lucide-skip-back"><path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M3 20V4"/></svg>
                </button>
                <button @click="prevPage" :disabled="currentPage === 1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-step-back-icon lucide-step-back"><path d="M13.971 4.285A2 2 0 0 1 17 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M21 20V4"/></svg>
                </button>
                <span class="pagination-text-container">
                  <label for="pageTop" class="pagination-label">Page</label>
                  <input type="number" id="pageTop" class="pagination-input" v-model.number="currentPage" min="1" :max="totalPages" @change="validatePageInput">
                </span>
                <span class="pagination-text">of <span class="pagination-number">{{ totalPages }}</span></span>
                <button @click="nextPage" :disabled="currentPage === totalPages">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-step-forward-icon lucide-step-forward"><path d="M10.029 4.285A2 2 0 0 0 7 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/><path d="M3 4v16"/></svg>
                </button>
                <button @click="goToLast" :disabled="currentPage === totalPages">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skip-forward-icon lucide-skip-forward"><path d="M21 4v16"/><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/></svg>
                </button>
              </div>

              <div class="action-buttons">
                <button class="control-btn" @click="openFiltersModal">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/>
                  </svg>
                </button>



                <button class="control-btn bulk-actions-btn" @click="toggleAiSelectionMode" :class="{ 'active': aiSelectionMode }">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <polyline points="9 11 12 14 22 4"></polyline>
                  </svg>
                  <span class="btn-label">Select</span>
                </button>
              </div>
            </div>

            <div v-if="hasActiveFilters" class="active-filters-indicator">
              <div class="filter-chips">
                <div 
                  v-for="(chip, index) in activeFilterChips" 
                  :key="index" 
                  class="filter-chip"
                >
                  <span>{{ chip.label }}</span>
                  <button @click="removeFilter(chip.value)" class="chip-remove">×</button>
                </div>
              </div>
              <button @click="clearAllFilters" class="clear-all-inline">Clear All</button>
            </div>
          </div>

          <div v-if="showTabEmptyState" class="empty-state-container">
            <img src="/ui/cinema-popcorn.svg" alt="No content" class="empty-state-icon">
            <h3>{{ emptyStateMessage }}</h3>
            <p>Switch tabs to see your {{ filter === 'movies' ? 'TV shows' : 'movies' }}!</p>
          </div>
          
          <div v-else-if="(filteredItems.length === 0 || itemsToShow.length === 0) && hasActiveFilters" class="no-results-state">
            <img src="/ui/cinema-popcorn.svg" alt="No results" class="no-results-icon">
            <h3>No Results Found</h3>
            <p>We couldn't find any content matching your current filters.</p>
            <p class="suggestion">Try adjusting or clearing some filters to see more results.</p>
            <button @click="clearAllFilters" class="refine-filters-btn">Clear All Filters</button>
          </div>
          
          <div v-else>
            <div v-if="aiSelectionMode" class="ai-selection-banner">
              <div class="banner-content">
                <div class="selection-info">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09 3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z"/>
                  </svg>
                  <span>
                    Selected: {{ selectedMoviesCount }} {{ selectedMoviesCount === 1 ? 'movie' : 'movies' }}, {{ selectedTvShowsCount }} {{ selectedTvShowsCount === 1 ? 'TV show' : 'TV shows' }}
                    <span class="limit-text">(max 50 each)</span>
                  </span>

                </div>
                <div class="banner-actions">
                  <button 
                    @click="openBulkAddModal" 
                    class="banner-btn send-btn" 
                    :disabled="selectedItems.length === 0"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;">
                        <path d="M12 5v14M5 12h14"/>
                    </svg>
                    Add to...
                  </button>
                  <button 
                    @click="openBulkMoveModal" 
                    class="banner-btn send-btn" 
                    :disabled="selectedItems.length === 0"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                    Move to...
                  </button>
                  <button 
                    @click="openBulkDeleteModal" 
                    class="banner-btn remove-btn" 
                    :disabled="selectedItems.length === 0"
                    style="background: rgba(255, 107, 107, 0.2); color: #ff6b6b; border-color: rgba(255, 107, 107, 0.4);"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    Delete...
                  </button>
                  <button @click="cancelSelection" class="banner-btn cancel-btn">
                    Cancel
                  </button>
                </div>
              </div>
            </div>

            <transition name="slide-up">
              <div v-if="undoBannerVisible" class="undo-banner">
                <div class="undo-content">
                   <span>Removed "{{ undoItem?.details?.nameForDb }}"</span>
                   <button @click="restoreFavorite" class="undo-btn">Undo</button>
                </div>
                <div class="timer-line"></div>
              </div>
            </transition>

            
            <div class="movie-grid">
              <div v-for="(item, index) in itemsToShow" :key="'item-' + index" class="movie-card" :class="{ 'selection-mode': aiSelectionMode, 'selected': aiSelectionMode && isItemSelected(item), 'disabled': aiSelectionMode && !canSelectItem(item) && !isItemSelected(item) }">
                <div v-if="aiSelectionMode" class="selection-checkbox" @click.stop="toggleSelection(item)">
                  <div class="checkbox-wrapper">
                    <input type="checkbox" :checked="isItemSelected(item)" :disabled="!canSelectItem(item)" @click.prevent>
                    <span class="checkmark"></span>
                  </div>
                </div>

                <div class="card-background">
                  <div class="user-rating-badge" v-if="!aiSelectionMode && item.details.userRatingForDb && item.details.userRatingForDb !== '-'" 
                    @click.stop="openRatingModal(item)"
                    :class="{ 'has-review': item.details.userReview }" 
                    :title="item.details.userReview ? 'Tiene Reseña' : ''">
                    {{ item.details.userRatingForDb }}
                    <span v-if="item.details.userReview" class="review-indicator"></span>
                  </div>

                  
                  <div v-if="aiSelectionMode" class="item-link" @click="toggleSelection(item)" style="cursor: pointer;">
                    <div class="poster-container">
                      <div v-show="!imageLoadStates[item.details.idForDb]" class="poster-loader">
                        <Loader :size="44" />
                      </div>
                      <img 
                        :ref="'poster-' + item.details.idForDb"
                        :src="resolvedPoster(item)"
                        alt="Poster" 
                        class="poster" 
                        :class="{ 'loaded': imageLoadStates[item.details.idForDb] }"
                        @load="handleImageLoad(item.details.idForDb)"
                        @error="onImageError($event, item.details.idForDb)"
                      />
                    </div>
                  </div>
                  <nuxt-link v-else :to="getLink(item)" class="item-link">
                    <div class="poster-container">
                      <div v-show="!imageLoadStates[item.details.idForDb]" class="poster-loader">
                        <Loader :size="44" />
                      </div>
                      <img 
                        :ref="'poster-' + item.details.idForDb"
                        :src="resolvedPoster(item)"
                        alt="Poster" 
                        class="poster" 
                        :class="{ 'loaded': imageLoadStates[item.details.idForDb] }"
                        @load="handleImageLoad(item.details.idForDb)"
                        @error="onImageError($event, item.details.idForDb)"
                      />
                    </div>
                  </nuxt-link>

                  <div class="movie-info-container">
                    <div class="item-link" @click="handleItemClick(item)" style="text-decoration: none; cursor: pointer;">
                      <h3>{{ item.details.nameForDb }}</h3>
                    </div>
                    <p class="year-text">
                      {{
                        item.details.yearStartForDb === item.details.yearEndForDb
                        ? item.details.yearEndForDb
                        : (item.details.yearStartForDb + (item.details.yearEndForDb ? `-${item.details.yearEndForDb}` : ''))
                      }}
                    </p>

                    <div class="card__content">
                      <div class="card___rating">
                        <div v-if="item.details.rating_source === 'imdb' && item.details.imdb_rating" class="rating-item">
                          <svg class="rating-logo imdb" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" enable-background="new 0 0 48 48">
                            <g>
                              <path fill="#FFC107" d="M44,13H4c-2.2,0-4,1.8-4,4v16c0,2.2,1.8,4,4,4h40c2.2,0,4-1.8,4-4V17C48,14.8,46.2,13,44,13z"/>
                            </g>
                            <g>
                              <path fill="#263238" d="M28.1,18h-3.7v13.1h3.7c2,0,2.8-0.4,3.3-0.7c0.6-0.4,0.9-1.1,0.9-1.8v-7.9c0-0.9-0.4-1.7-0.9-2   C30.6,18.2,30.3,18,28.1,18z M28.8,28.3c0,0.6-0.7,0.6-1.3,0.6V20c0.6,0,1.3,0,1.3,0.6V28.3z"/>
                              <path fill="#263238" d="M33.8,18v13.3h2.8c0,0,0.2-0.9,0.4-0.7c0.4,0,1.5,0.6,2.2,0.6s1.1,0,1.5-0.2c0.6-0.4,0.7-0.7,0.7-1.3v-7.8   c0-1.1-1.1-1.8-2-1.8s-1.8,0.6-2.2,0.9v-3H33.8z M37.4,22.2c0-0.4,0-0.6,0.4-0.6c0.2,0,0.4,0.2,0.4,0.6v6.6c0,0.4,0,0.6-0.4,0.6   c-0.2,0-0.4-0.2-0.4-0.6V22.2z"/>
                              <polygon fill="#263238" points="22.7,31.3 22.7,18 18.3,18 17.5,24.3 16.4,18 12.4,18 12.4,31.3 15.3,31.3 15.3,23.9 16.6,31.3    18.6,31.3 19.9,23.9 19.9,31.3  "/>
                              <rect x="7.6" y="18" fill="#263238" width="3.1" height="13.3"/>
                            </g>
                          </svg>
                          <span class="rating-score">{{ item.details.imdb_rating.toFixed(1) }}</span>
                          <span class="vote-count" v-if="item.details.imdb_votes">({{ formatVoteCount(item.details.imdb_votes) }})</span>
                        </div>
                        <div v-else-if="item.details.starsForDb" class="rating-item">
                          <img src="/logos/platforms/tmdb.svg" alt="TMDB" class="rating-logo tmdb">
                          <span class="rating-score">{{ formatRating(item.details.starsForDb) }}</span>
                           <span class="vote-count" v-if="item.details.vote_count">({{ formatVoteCount(item.details.vote_count) }})</span>
                        </div>
                        <p v-else style="font-size: 11px; opacity: 0.7;">Not specified</p>
                      </div>
                    </div>
                  </div>

                  <div v-if="!aiSelectionMode" class="card-actions-menu" :class="{ 'menu-open': activeCardMenuId === item.details.idForDb }">
                    <div class="dropdown-trigger" @click.prevent.stop="toggleCardMenu(item.details.idForDb)">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </div>
                    
                    <transition name="fade">
                      <div v-if="activeCardMenuId === item.details.idForDb" class="action-dropdown" @click.stop>
                        <div v-if="!item.details.userRatingForDb || item.details.userRatingForDb === '-'" class="dropdown-item" @click="openRatingModal(item); activeCardMenuId = null">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                          </svg>
                          Rate
                        </div>
                        <div class="dropdown-item" @click="openAddToListModal(item); activeCardMenuId = null">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;">
                             <path d="M12 5v14M5 12h14"/>
                          </svg>
                          Add to...
                        </div>
                        <div class="dropdown-item remove-action" @click="removeFavorite(item); activeCardMenuId = null">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                          Remove
                        </div>
                      </div>
                    </transition>
                  </div>
                </div>
              </div>
            </div>
            <br>
            <div class="pagination-footer" v-if="filteredItems.length > itemsPerPage">
              <button @click="goToFirst" :disabled="currentPage === 1">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skip-back-icon lucide-skip-back"><path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M3 20V4"/></svg>
              </button>
              <button @click="prevPage" :disabled="currentPage === 1">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-step-back-icon lucide-step-back"><path d="M13.971 4.285A2 2 0 0 1 17 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M21 20V4"/></svg>
              </button>
              <span class="pagination-text-container">
                <label for="page" class="pagination-label">Page</label>
                <input type="number" id="page" class="pagination-input" v-model.number="currentPage" min="1" :max="totalPages" @change="validatePageInput">
              </span>
              <span class="pagination-text">of <span class="pagination-number">{{ totalPages }}</span></span>
              <button @click="nextPage" :disabled="currentPage === totalPages">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-step-forward-icon lucide-step-forward"><path d="M10.029 4.285A2 2 0 0 0 7 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/><path d="M3 4v16"/></svg>
              </button>
              <button @click="goToLast" :disabled="currentPage === totalPages">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skip-forward-icon lucide-skip-forward"><path d="M21 4v16"/><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/></svg>
              </button>
            </div>
          </div>
        </div>
        
        <div v-if="ratingModalVisible" class="modal-overlay">
          <div class="rating-modal">
            <div class="modal-header">
              <h3>Rate '{{ currentRatingItem?.details?.nameForDb }}'</h3>
              <button class="close-btn" @click="closeRatingModal">×</button>
            </div>

            <div class="rating-content">
              <div class="rating-selector">
                <div class="rating-numbers">
                  <button
                    v-for="n in 10"
                    :key="n"
                    @click="setRating(n)"
                    @mouseover="previewRating(n)"
                    @mouseout="resetPreview()"
                    :class="[
                      'rating-btn',
                      { 'rating-btn-active': n <= (hoverRating || selectedRating) }
                    ]"
                  >
                    {{ n }}
                  </button>
                </div>
              </div>

              <ViewingProgress v-if="currentRatingItem?.details?.typeForDb === 'movie'" ref="progress" :user-email="userEmail" :details="currentRatingItem.details" />

              <WatchedOn v-if="selectedRating > 0" v-model="watchedOn" />

              <div class="review-section">
                <textarea
                  v-model="userReview"
                  :placeholder="selectedRating > 0 ? 
                    ratingDescriptions[selectedRating - 1] : 'Select a rating first'"
                  class="review-textarea"
                  maxlength="500"
                  :disabled="selectedRating === 0"
                ></textarea>
                <div class="char-count">{{ userReview.length }}/500</div>
              </div>

              <div class="rating-modal-buttons">
                <button 
                  v-if="currentRatingItem && currentRatingItem.details.userRatingForDb && currentRatingItem.details.userRatingForDb !== '-'"
                  @click="removeRating" 
                  class="remove-rating-btn"
                >
                  <span style="position:relative; margin:0 auto;">Remove Rating</span>
                </button>
                
                <button 
                  @click="saveRatingAndReview" 
                  class="save-btn"
                  :disabled="selectedRating === 0"
                >
                  <span style="position:relative; margin:0 auto;">Save</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="filtersModalVisible" class="modal-overlay" @click="closeFiltersModal">
          <div class="filters-modal" @click.stop>
            <div class="modal-header">
              <h3>Filters & Sorting</h3>
              <button class="close-btn" @click="closeFiltersModal">×</button>
            </div>
            
            <div class="filters-content">
              <div class="filter-group">
                <label class="filter-label">Genre</label>
                <div class="custom-select" @click="toggleGenreDropdown">
                  <div class="select-display">
                    <span>{{ selectedGenre || 'All genres' }}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" :class="{ 'rotate-180': genreDropdownOpen }">
                      <path d="M7 10l5 5 5-5z"/>
                    </svg>
                  </div>
                  <div v-if="genreDropdownOpen" class="dropdown-options">
                    <div 
                      class="dropdown-option" 
                      :class="{ selected: selectedGenre === '' }"
                      @click.stop="selectGenre('')"
                    >
                      All genres
                    </div>
                    
                    <div 
                      v-for="genre in uniqueSortedGenres" 
                      :key="genre" 
                      class="dropdown-option"
                      :class="{ selected: selectedGenre === genre }"
                      @click.stop="selectGenre(genre)"
                    >
                      {{ genre }}
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="filter-group">
                <label class="filter-label">Years</label>
                <div class="year-inputs">
                  <input 
                    type="number" 
                    v-model.number="customYearStart" 
                    :min="1880" 
                    :max="currentYear"
                    placeholder="From"
                    class="year-input"
                  >
                  <span class="year-separator">-</span>
                  <input 
                    type="number" 
                    v-model.number="customYearEnd" 
                    :min="1880" 
                    :max="currentYear"
                    placeholder="To"
                    class="year-input"
                  >
                </div>
                <div class="quick-year-options">
                  <button 
                    v-for="range in yearRanges" 
                    :key="range" 
                    @click="setYearRange(range)"
                    class="year-quick-btn"
                  >
                    {{ range }}
                  </button>
                </div>
              </div>
              
                
              <div class="filter-group">
                <label class="filter-label">IMDB Rating Range</label>
                <div class="year-inputs">
                  <input 
                    type="number" 
                    v-model.number="minImdbRating" 
                    min="0" 
                    max="10"
                    placeholder="Min"
                    class="year-input"
                  >
                  <span class="year-separator">-</span>
                  <input 
                    type="number" 
                    v-model.number="maxImdbRating" 
                    min="0" 
                    max="10"
                    placeholder="Max"
                    class="year-input"
                  >
                </div>
              </div>

              <div class="filter-group">
                <label class="filter-label">IMDB Votes Range</label>
                <div class="year-inputs">
                  <input 
                    type="number" 
                    v-model.number="minImdbVotes" 
                    min="0"
                    placeholder="Min"
                    class="year-input"
                  >
                  <span class="year-separator">-</span>
                  <input 
                    type="number" 
                    v-model.number="maxImdbVotes" 
                    min="0"
                    placeholder="Max"
                    class="year-input"
                  >
                </div>
              </div>

              <div class="filter-group">
                <label class="filter-label">Sort By</label>
                <select v-model="orderMode" class="filter-input">
                  <option v-for="option in sortOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </option>
                </select>
              </div>

              
              <div class="filter-group">
                <label class="filter-label">My Rating</label>
                <select v-model="selectedUserRating" class="filter-input">
                  <option value="">All my ratings</option>
                  <option value="not-rated">Not Rated</option>
                  <option value="10">My Rating: 10</option>
                  <option value="9">My Rating: 9</option>
                  <option value="8">My Rating: 8</option>
                  <option value="7">My Rating: 7</option>
                  <option value="6">My Rating: 6</option>
                  <option value="5">My Rating: 5</option>
                  <option value="1-4">My Rating: < 5</option>
                </select>
              </div>
              
              <div class="filter-actions">
                <button @click="clearAllFilters" class="clear-btn">Clear</button>
                <button @click="closeFiltersModal" class="apply-btn">Apply</button>
              </div>
            </div>
          </div>
        </div>



        <div v-if="notificationModalVisible" class="modal-overlay" @click="closeNotificationModal">
          <div class="rating-modal" @click.stop style="max-width: 400px;">
            <div class="modal-header">
              <h3>{{ notificationTitle || 'Notification' }}</h3>
              <button class="close-btn" @click="closeNotificationModal">×</button>
            </div>
            <div class="rating-content" style="text-align: center; padding: 20px; display: flex; flex-direction: column; align-items: center;">
              <p style="font-size: 1.2rem; margin-bottom: 20px; color: #fff;">{{ notificationMessage }}</p>
              <button @click="closeNotificationModal" class="save-btn" style="padding: 10px 30px; width: auto;">OK</button>
            </div>
          </div>
        </div>



      </section>
      <transition name="fade">
        <div v-if="addedBannerVisible" class="added-banner">
          <div class="added-content">
             <div class="selection-info">
               <span>{{ addedBannerMessage }}</span>
             </div>
          </div>
          <div class="timer-line"></div>
        </div>
      </transition>
    </main>
  </div>
</template>

<script>

import UserNav from '@/components/global/UserNav';
import WatchedOn from '~/components/global/WatchedOn.vue';
import ViewingProgress from '~/components/global/ViewingProgress.vue';
import { resolveItemPoster } from '@/utils/api';


async function getUserName(userEmail) {
  try {
    const supabase = useSupabaseClient();
    const { data, error } = await supabase
      .from('user_data')
      .select('first_name')
      .eq('email', userEmail);
      
    if (error) {
      throw new Error('Error fetching user first name:', error.message);
    }

    const userName = data[0]?.first_name|| '';
    return userName;
    
  } catch (error) {
    console.error('Error fetching user first_name:', error);
  }
}

export default {
  components: {
    UserNav,
    WatchedOn,
    ViewingProgress,
    Loader: () => import('@/components/Loader'),
  },

  head () {
    return {
      title: 'Cinemagoria - Watchlist.',
      meta: [
        { hid: 'og:title', property: 'og:title', content: 'Watchlist' },
        { hid: 'og:url', property: 'og:url', content: `${process.env.FRONTEND_URL}${this.$route.path}` },
      ],
    };
  },
  props: {
    item: Object,
  },

  directives: {
    'click-outside': {
      mounted(el, binding) {
        el.clickOutsideEvent = function (event) {
          if (!(el == event.target || el.contains(event.target))) {
            binding.value(event);
          }
        };
        document.body.addEventListener('click', el.clickOutsideEvent);
      },
      beforeUnmount(el) {
        document.body.removeEventListener('click', el.clickOutsideEvent);
      }
    }
  },

  data() {
    return {
      tursoBackendUrl: process.env.TURSO_BACKEND_URL || 'https://cinemagoria-favorites-746175915741.us-east1.run.app/api',
      isLoadingFavorites: false, 
      orderMode: 'latest-added',
      genreDropdownOpen: false,
      filteredSeriesDetails: [],
      filtersModalVisible: false,
      customYearStart: null,
      customYearEnd: null,
      currentYear: new Date().getFullYear(),
      selectedLanguage: 'english',
      fallbackImageUrl: "/placeholders/image_not_found_yet.webp",
      handleImageError: "this.src='/placeholders/image_not_found_yet.webp'",
      userEmail: '',
      accessToken: '',
      isLoggedIn: false,
      favorites: [],
      moviesFetched: [],
      notificationModalVisible: false,
      notificationTitle: '',
      notificationMessage: '',
      tvFetched: [],
      currentPage: 1,
      itemsPerPage: 20,
      itemsPerRow: 4,
      userFirstName: '', 
      isMenuOpen: false,
      filter: 'movies',
      selectedGenre: '',
      selectedYearRange: '',
      selectedYearRange: '',
      genres: [],
      movieGenres: [],
      tvGenres: [],
      years: [],
      resizeObserver: null,
      ratingModalVisible: false,
      currentRatingItem: null,
      userReview: '',
      watchedOn: undefined,
      selectedRating: 0,
      hoverRating: 0,
      ratingDescriptions: [
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        ''
      ],
      minImdbRating: null,
      maxImdbRating: null,
      minImdbVotes: null,
      maxImdbVotes: null,
      selectedUserRating: '',
      tmdbRatingRanges: [
        '9-10', '8-8.9', '7-7.9', '6-6.9', '5-5.9', '0-4.9'
      ],
      userRatingRanges: [
        '10', '9', '8', '7', '6', '5', '1-4'
      ],
      aiSelectionMode: false,
      selectedItems: [],

      imageLoadStates: {},
      // Resolved poster per item (title_overrides force/fallback + hero/noir + snapshot).
      // Keyed by item.details.idForDb. Populado por loadPosterOverrides() después de checkData.
      posterOverrideMap: {},
      activeCardMenuId: null,
      undoBannerVisible: false,
      undoItem: null,
      undoTimer: null,
      addedBannerVisible: false,
      addedBannerMessage: '', 
      addedBannerTimer: null,
      userCustomLists: [],
      lastBulkAction: null,
      undoAction: null,
      undoPayload: null
    };
  },
  setup() {
    return { supabase: useSupabaseClient() }
  },
  async mounted() {
    const email = localStorage.getItem('email');
    const accessToken = localStorage.getItem('access_token');
    this.userEmail = email || '';
    this.hasAccessToken = accessToken !== null;
    this.isLoggedIn = accessToken !== null;
    this.restoreState(); 
    this.checkData();
    await this.fetchUserFirstName();
    await this.fetchUserCustomLists();
    
    this.$nextTick(() => {
      this.calculateItemsPerRow();

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(this.handleResize);
        const gridElement = document.querySelector('.movie-grid');
        if (gridElement) {
          this.resizeObserver.observe(gridElement);
        }
      } else {
        window.addEventListener('resize', this.handleResize);
      }
      document.addEventListener('click', this.closeCardMenu);
    });

    const detailsArray = this.tvFetched.map(({ details }) => details);
    const currentYear = new Date().getFullYear();
    const pastYearsLimit = currentYear - 5;

    const filteredArray = detailsArray.filter(item => item.yearEndForDb >= pastYearsLimit);

    const additionalSeries = detailsArray.filter(item => item.nextEpisode !== null && item.nextEpisode !== undefined);

    const uniqueSeries = [...new Set([...filteredArray, ...additionalSeries])];

    const seriesIds = uniqueSeries.map(item => item.idForDb);

    const config = this.$config.public;

    async function fetchSeriesDetails(seriesId) {
        const apiKey = config.apiKey;
        const apiLang = config.apiLang;
        const url = `https://api.themoviedb.org/3/tv/${seriesId}?api_key=${apiKey}&language=${apiLang}`;
        const options = {
            method: 'GET',
            headers: {
                accept: 'application/json'
            }
        };

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error('Error en la respuesta de la API');
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error al obtener detalles de la serie:', error);
            return null;
        }
    }

    async function fetchSeriesDetailsForIds(seriesIds) {
        const seriesPromises = seriesIds.map(async id => await fetchSeriesDetails(id));
        const seriesDetails = await Promise.all(seriesPromises);

        function filterSeriesDetails(seriesDetails) {
            return seriesDetails
                .map(series => ({
                    name: series.name,
                    genres: series.genres.map(genre => ({ id: genre.id, name: genre.name })),
                    nextEpisode: series.next_episode_to_air,
                    stillPath: series.still_path,
                    numberOfEpisodes: series.number_of_episodes,
                    numberOfSeasons: series.number_of_seasons,
                    firstAirDate: series.first_air_date,
                    lastEpisode: series.last_episode_to_air
                }))
                .filter(series => series.nextEpisode !== undefined && series.nextEpisode !== null);
        }

        return filterSeriesDetails(seriesDetails);
    }

    const filteredSeriesDetails = await fetchSeriesDetailsForIds(seriesIds).catch(err => {
        console.error('Error al obtener y filtrar detalles de las series:', err);
        return [];
    });

    this.filteredSeriesDetails = filteredSeriesDetails;
    
    try {
      const { data, error } = await this.supabase
        .from('notifications') 
        .upsert([{
          user_email: this.userEmail,
          series_releases_details: this.filteredSeriesDetails, 
        }], { 
          onConflict: ['user_email'], 
        });

      if (error) {
        throw new Error('Error al guardar en la base de datos: ' + error.message);
      }
    } catch (error) {
      console.error('Error al guardar en la base de datos:', error.message);
    }
    this.$bus.$on('rated-items-updated', this.checkData);
    this.$bus.$on('favorites-updated', this.checkData);
    this.$bus.$on('lists-updated', this.onListsUpdated);
    this.$bus.$on('open-add-to-list-modal', this.openAddToListModal);
    this.$bus.$on('bulk-items-added', this.showAddedBanner);
  },

  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    } else {
      window.removeEventListener('resize', this.handleResize);
    }
    this.$bus.$off('rated-items-updated', this.checkData);
    this.$bus.$off('favorites-updated', this.checkData);
    this.$bus.$off('lists-updated', this.onListsUpdated);
    this.$bus.$off('open-add-to-list-modal', this.openAddToListModal);
    this.$bus.$off('bulk-items-added', this.showAddedBanner);
    document.removeEventListener('click', this.closeCardMenu);
  },
  
  watch: {
    selectedGenre() {
      this.currentPage = 1;
      this.saveState();
    },
    filter() {
      this.saveState();
    },
    minImdbRating(newVal) {
      if (newVal !== null && this.maxImdbRating !== null && newVal > this.maxImdbRating) {
        const temp = this.maxImdbRating;
        this.maxImdbRating = newVal;
        this.minImdbRating = temp;
      }
      this.currentPage = 1;
      this.saveState();
    },
    maxImdbRating(newVal) {
      if (newVal !== null && this.minImdbRating !== null && newVal < this.minImdbRating) {
        const temp = this.minImdbRating;
        this.minImdbRating = newVal;
        this.maxImdbRating = temp;
      }
      this.currentPage = 1;
      this.saveState();
    },
    selectedUserRating() {
      this.currentPage = 1;
      this.saveState();
    },
    minImdbVotes() {
      this.currentPage = 1;
      this.saveState();
    },
    maxImdbVotes() {
      this.currentPage = 1;
      this.saveState();
    },

    customYearStart() {
      this.currentPage = 1;
      this.saveState();
    },
    customYearEnd() {
      this.currentPage = 1;
      this.saveState();
    },
    orderMode() {
      this.currentPage = 1;
      this.saveState();
    },
    totalPages(newTotal) {
      if (newTotal === 0) {
        this.currentPage = 1;
      } else if (this.currentPage > newTotal) {
        this.currentPage = newTotal;
      }
    },
    currentPage(newPage) {
      if (this.totalPages === 0) {
        this.currentPage = 1;
      } else if (newPage > this.totalPages) {
        this.$nextTick(() => {
          this.currentPage = this.totalPages;
        });
      }
    },
    itemsToShow: {
      immediate: true,
      handler(newItems) {
        if (newItems && newItems.length) {
          newItems.forEach(item => {
            if (item.details && item.details.idForDb) {
              this.imageLoadStates[item.details.idForDb] = false;
            }
          });
          
          this.$nextTick(() => {
            this.checkAlreadyLoadedImages();
          });
        }
      }
    }
  },
  
  methods: {
    showAddedBanner({ elementCount, listCount }) {
        if (this.lastBulkAction === 'move') {
             const fullItems = this.getSelectedItemsFull();
             this.undoPayload = { items: fullItems };

             this.handleBulkDelete(this.selectedItems, true);
             
             this.addedBannerMessage = `Moved ${elementCount} elements to ${listCount} list${listCount !== 1 ? 's' : ''}`;
             this.undoAction = 'bulk-move';
             
             this.aiSelectionMode = false;
             this.selectedItems = [];
             
             this.undoBannerVisible = true;
             this.undoTimer = setTimeout(() => {
                 this.undoBannerVisible = false;
                 this.undoAction = null;
                 this.undoPayload = null;
             }, 5000);

        } else {
            this.addedBannerMessage = `${elementCount} elements added to ${listCount} list${listCount !== 1 ? 's' : ''}`;
            this.addedBannerVisible = true;
            
            this.aiSelectionMode = false;
            this.selectedItems = [];
            
            if (this.addedBannerTimer) clearTimeout(this.addedBannerTimer);
            this.addedBannerTimer = setTimeout(() => {
                this.addedBannerVisible = false;
            }, 4000);
        }
        
        this.lastBulkAction = null;
    },

    toggleCardMenu(id) {
      if (this.activeCardMenuId === id) {
        this.activeCardMenuId = null;
      } else {
        this.activeCardMenuId = id;
      }
    },
    closeCardMenu(e) {
      if (this.activeCardMenuId) {
        this.activeCardMenuId = null;
      }
    },
    handleImageLoad(itemId) {
      this.imageLoadStates[itemId] = true;
    },

    onImageError(event, itemId) {
      if (event.target.src !== this.fallbackImageUrl) {
        event.target.src = this.fallbackImageUrl;
      } else {
        this.imageLoadStates[itemId] = true;
      }
    },

    checkAlreadyLoadedImages() {
      this.itemsToShow.forEach(item => {
        if (item.details && item.details.idForDb) {
          const imgRef = this.$refs['poster-' + item.details.idForDb];
          if (imgRef && imgRef[0] && imgRef[0].complete) {
            this.imageLoadStates[item.details.idForDb] = true;
          }
        }
      });
    },



    toggleFilterType(event) {
      this.filter = event.target.checked ? 'tvShows' : 'movies';
      this.currentPage = 1;
      this.saveState();
    },
    toggleGenreDropdown() {
      this.genreDropdownOpen = !this.genreDropdownOpen;
    },

    selectGenre(genre) {
      this.selectedGenre = genre;
      this.genreDropdownOpen = false;
    },
    openFiltersModal() {
      this.filtersModalVisible = true;
    },

    closeFiltersModal() {
      this.filtersModalVisible = false;
    },

    removeFilter(filterValue) {
      if (filterValue === 'orderMode') {
        this.orderMode = 'latest-added';
      } else if (filterValue === 'imdbRating') {
        this.minImdbRating = null;
        this.maxImdbRating = null;
      } else if (filterValue === 'imdbVotes') {
        this.minImdbVotes = null;
        this.maxImdbVotes = null;
      } else {
        this[filterValue] = filterValue.includes('Year') ? null : '';
      }
      this.saveState();
    },

    setYearRange(range) {
      const [start, end] = range.split('-').map(Number);
      this.customYearStart = start;
      this.customYearEnd = end;
      this.saveState();
    },

    clearAllFilters() {
      this.selectedGenre = '';
      this.minImdbRating = null;
      this.maxImdbRating = null;
      this.minImdbVotes = null;
      this.maxImdbVotes = null;
      this.selectedUserRating = '';
      this.customYearStart = null;
      this.customYearEnd = null;
      this.orderMode = 'latest-added';
      this.saveState();
    },
    
    toggleAiSelectionMode() {
      this.aiSelectionMode = !this.aiSelectionMode;
      if (!this.aiSelectionMode) {
        this.selectedItems = [];
      }
    },
    
    isItemSelected(item) {
      return this.selectedItems.some(
        selected => selected.tmdb_id === item.details.idForDb && selected.media_type === item.details.typeForDb
      );
    },
    
    canSelectItem(item) {
      if (!this.aiSelectionMode) return true;
      
      if (this.isItemSelected(item)) return true;
      
      const mediaType = item.details.typeForDb;
      if (mediaType === 'movie') {
        return this.selectedMoviesCount < 50;
      } else if (mediaType === 'tv') {
        return this.selectedTvShowsCount < 50;
      }
      return false;
    },
    
    toggleSelection(item) {
      if (!this.aiSelectionMode) return;
      
      const details = item.details || item;
      
      const itemIndex = this.selectedItems.findIndex(i => i.tmdb_id === details.idForDb);
      
      if (itemIndex > -1) {
        this.selectedItems.splice(itemIndex, 1);
      } else {
        this.selectedItems.push({
          tmdb_id: details.idForDb,
          media_type: details.typeForDb,
          imdb_score: details.imdb_rating || null,
          title: details.nameForDb,
          year: details.yearStartForDb,
          poster_path: details.posterForDb,
          rating_source: details.rating_source,
          tmdb_rating: details.starsForDb || null,
          imdb_votes: details.imdb_votes || null,
          user_rating: details.userRatingForDb && details.userRatingForDb !== '-' ? parseFloat(details.userRatingForDb) : null
        });
      }
    },
    
    cancelSelection() {
      this.aiSelectionMode = false;
      this.selectedItems = [];
    },
    
    closeNotificationModal() {
      this.notificationModalVisible = false;
      this.notificationTitle = '';
      this.notificationMessage = '';
    },



    onListsUpdated() {
      if (this.selectedItems.length > 0) {
          this.selectedItems = [];
          this.aiSelectionMode = false;
          this.$bus.$emit('show-toast', 'Items added correctly');
      }
    },

    getSelectedItemsFull() {
        return this.selectedItems.map(sel => {
             let original = null;
             if (sel.media_type === 'movie') {
                 original = this.moviesFetched.find(m => m.details.idForDb == sel.tmdb_id);
             } else {
                 original = this.tvFetched.find(t => t.details.idForDb == sel.tmdb_id);
             }

             if (original && original.details) {
                 return { ...original.details };
             }
             
             return {
                idForDb: sel.tmdb_id,
                typeForDb: sel.media_type,
                nameForDb: sel.title,
                posterForDb: sel.poster_path,
                imdb_votes: sel.imdb_votes,
                imdb_rating: sel.imdb_score,
                starsForDb: sel.tmdb_rating,
                yearStartForDb: sel.year,
             };
        });
    },

    async openBulkAddModal() {
        if (this.selectedItems.length === 0) return;
        this.lastBulkAction = 'add';
        const items = this.getSelectedItemsFull();
        this.$bus.$emit('show-add-to-list-modal', items, null, 'add');
    },

    async openBulkMoveModal() {
        if (this.selectedItems.length === 0) return;
        this.lastBulkAction = 'move';
        const items = this.getSelectedItemsFull();
        this.$bus.$emit('show-add-to-list-modal', items, null, 'move');
    },
    
    async openBulkDeleteModal() {
        if (this.selectedItems.length === 0) return;
        
        const itemsToDelete = this.getSelectedItemsFull();
        this.undoPayload = { items: itemsToDelete };
        
        await this.handleBulkDelete(this.selectedItems);
        
        this.undoItem = { details: { nameForDb: `${itemsToDelete.length} items` } }; 
        this.undoAction = 'bulk-delete';
        this.undoBannerVisible = true;
        
        this.aiSelectionMode = false;
        this.selectedItems = [];

        if (this.undoTimer) clearTimeout(this.undoTimer);
        this.undoTimer = setTimeout(() => {
            this.undoBannerVisible = false;
            this.undoAction = null;
            this.undoPayload = null;
        }, 5000);
    },
    
    async handleBulkDelete(items, silent = false) {
          const payload = {
              userEmail: this.userEmail,
              items: items.map(i => ({ id: i.tmdb_id, type: i.media_type }))
          };
          
          try {
              const res = await fetch(`${this.tursoBackendUrl}/favorites/bulk`, {
                  method: 'DELETE',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload)
              });
              
              if (res.ok) {
                  await this.checkData();
                  if (!silent) this.$bus.$emit('favorites-updated'); 
              }
          } catch (e) {
              console.error('Bulk delete failed', e);
          }
    },
    
    async restoreFavorite() {
      if (this.undoAction === 'bulk-delete' || this.undoAction === 'bulk-move') {
           if (!this.undoPayload || !this.undoPayload.items) return;
           
           try {
               const itemsToRestore = this.undoPayload.items;
               const promises = itemsToRestore.map(item => {
                   const safeItem = {
                       idForDb: item.idForDb || item.tmdb_id,
                       typeForDb: item.typeForDb || item.media_type,
                       nameForDb: item.nameForDb || item.title || item.name,
                       posterForDb: item.posterForDb || item.poster_path,
                       yearStartForDb: item.yearStartForDb || item.year,
                       ...item
                   };
                   
                   return fetch(`${this.tursoBackendUrl}/favorites`, {
                       method: 'POST',
                       headers: { 'Content-Type': 'application/json' },
                       body: JSON.stringify({ item: safeItem, userEmail: this.userEmail })
                   });
               });
               
               await Promise.all(promises);
               await this.checkData();
               
               this.undoBannerVisible = false;
               this.undoAction = null;
               this.undoPayload = null;
           } catch(e) {
               console.error("Undo failed", e);
            }
           return;
      }
      
      const itemToRestore = this.undoItem; 
      if (!itemToRestore) return;

      if (!itemToRestore.details || (!itemToRestore.details.idForDb && !itemToRestore.details.tmdb_id)) {
          console.warn('DEBUG: Attempted to restore placeholder item. Aborting.', itemToRestore);
          this.undoBannerVisible = false;
          return;
      }

      this.isLoadingFavorites = true;
      try {
        const response = await fetch(`${this.tursoBackendUrl}/favorites`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userEmail: this.userEmail,
            item: itemToRestore.details,
          }),
        });
        
        if (!response.ok) {
           throw new Error('Error restoring favorite');
        }
        
        await this.checkData();
        this.undoBannerVisible = false;
        this.undoItem = null;

      } catch (error) {
        console.error('Error restoring favorite:', error);
      } finally {
        this.isLoadingFavorites = false;
      }
    },

    async openAddToListModal(item) {
      if (!this.hasAccessToken) {
         this.$bus.$emit('show-auth-modal');
         return;
      }
      this.$bus.$emit('show-add-to-list-modal', item.details);
    },
    
    openRatingModal(item) {
      this.currentRatingItem = item;
      this.watchedOn = item.details.watchedOn;
      
      if (item.details.userRatingForDb && item.details.userRatingForDb !== '-') {
        this.selectedRating = parseInt(item.details.userRatingForDb);
        this.userReview = item.details.userReview || '';
      } else {
        this.selectedRating = 0;
        this.userReview = '';
      }
      
      this.hoverRating = 0;
      this.ratingModalVisible = true;
    },

    closeRatingModal() {
      this.ratingModalVisible = false;
      this.currentRatingItem = null;
      this.selectedRating = 0;
      this.hoverRating = 0;
      this.userReview = '';
      this.watchedOn = undefined;
    },

    setRating(rating) {
      this.selectedRating = rating;
    },

    previewRating(rating) {
      this.hoverRating = rating;
    },

    filterByTmdbRating(event) {
      this.selectedTmdbRating = event.target.value;
    },
    
    filterByUserRating(event) {
      this.selectedUserRating = event.target.value;
    },

    resetPreview() {
      this.hoverRating = 0;
    },


    async saveRatingAndReview() {
    if (this.selectedRating === 0) {
        alert('Please select a rating between 1 and 10');
        return;
      }



      try {
        const item = this.currentRatingItem;
        const { typeForDb, idForDb } = item.details;

        const response = await fetch(
          `${this.tursoBackendUrl}/favorites/rating/${this.userEmail}/${typeForDb}/${idForDb}`,
          {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json' 
            },
            body: JSON.stringify({
              rating: this.selectedRating,
              review: this.userReview.trim(),
              watched_on: this.watchedOn
            })
          }
        );

        if (!response.ok) {
          throw new Error('Error updating rating');
        }

        item.details.userRatingForDb = this.selectedRating.toString();
        item.details.userReview = this.userReview.trim();
        item.details.watchedOn = this.watchedOn;
        await this.$refs.progress?.save(this.selectedRating > 0);

        this.closeRatingModal();
        await this.checkData();

      } catch (error) {
        console.error('Error saving rating and review:', error);
        alert('There was an error saving your rating. Please try again.');
      }
    },

    async removeRating() {
      try {
        const item = this.currentRatingItem;
        const { typeForDb, idForDb } = item.details;

        const response = await fetch(
          `${this.tursoBackendUrl}/favorites/rating/${this.userEmail}/${typeForDb}/${idForDb}`,
          {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ 
              rating: null, 
              review: '' 
            })
          }
        );

        if (!response.ok) {
          throw new Error('Error removing rating');
        }

        item.details.userRatingForDb = '-';
        item.details.userReview = '';
        item.details.watchedOn = null;

        this.closeRatingModal();
        await this.checkData();

      } catch (error) {
        console.error('Error removing rating:', error);
        alert('There was an error removing your rating. Please try again.');
      }
    },

    showRatedItems() {
      this.$bus.$emit('show-rated-modal');
    },

    handleResize() {
      this.calculateItemsPerRow();
      this.adjustItemsPerPage();
    },

    calculateItemsPerRow() {
      const gridElement = document.querySelector('.movie-grid');
      if (!gridElement) return;
      
      const gridWidth = gridElement.offsetWidth;
      const isMobile = window.innerWidth <= 600;
      const cardWidth = isMobile ? 115 : 158;
      const gap = 20;
      
      const calculatedItemsPerRow = Math.floor(gridWidth / (cardWidth + gap));
      
      this.itemsPerRow = Math.max(1, calculatedItemsPerRow);
      
      this.adjustItemsPerPage();
    },

    adjustItemsPerPage() {
      const minItems = 30;
      const rowsNeeded = Math.ceil(minItems / this.itemsPerRow);
      const newItemsPerPage = rowsNeeded * this.itemsPerRow;

      if (this.itemsPerPage !== newItemsPerPage) {
        this.itemsPerPage = newItemsPerPage;
        
        if (this.currentPage > this.totalPages && this.totalPages > 0) {
          this.currentPage = this.totalPages;
        }
      }
    },
    
    async checkData() {
      this.isLoadingFavorites = true;
      try {
        const response = await fetch(`${this.tursoBackendUrl}/favorites/${this.userEmail}`);
        
        if (!response.ok) {
          throw new Error('Error connecting to database: ' + response.statusText);
        }

        const data = await response.json();

        const moviesFetched = [];
        const tvFetched = [];
        const genres = new Set();
        const movieGenresSet = new Set();
        const tvGenresSet = new Set();
        const years = new Set();
        
        const fetchImdbPromises = [];

        if (data.favorites_json.movies) {
          for (const movie of data.favorites_json.movies) {
            const movieKey = Object.keys(movie)[0];
            const movieData = movie[movieKey];
            
            if (!movieData || !movieData.details) {
              console.warn('Skipping invalid movie entry:', movie);
              continue;
            }
            
            moviesFetched.push(movieData);
            
            if (movieData.details.external_ids?.imdb_id && !movieData.details.rating_source) {
              const fetchPromise = fetch(`/api/imdb-rating/${movieData.details.external_ids.imdb_id}`)
                .then(res => res.json())
                .then(imdbData => {
                  if (imdbData.found) {
                    movieData.details.imdb_rating = imdbData.score;
                    movieData.details.imdb_votes = imdbData.votes;
                    movieData.details.rating_source = 'imdb';
                  } else {
                    movieData.details.rating_source = 'tmdb';
                  }
                })
                .catch(err => {
                  console.error('Error fetching IMDb rating:', err);
                  movieData.details.rating_source = 'tmdb';
                });
                
              fetchImdbPromises.push(fetchPromise);
            } else if (!movieData.details.rating_source) {
              movieData.details.rating_source = movieData.details.imdb_rating ? 'imdb' : 'tmdb';
            }
            
            if (movieData.details.genresForDb) {
              const genresList = movieData.details.genresForDb.split(', ');
              genresList.forEach(g => {
                genres.add(g);
                movieGenresSet.add(g);
              });
            }
            
            if (movieData.details.yearStartForDb) {
              years.add(movieData.details.yearStartForDb);
            }
          }
        }

        if (data.favorites_json.tv) {
          for (const tvShow of data.favorites_json.tv) {
            const tvKey = Object.keys(tvShow)[0];
            const tvData = tvShow[tvKey];
            
            if (!tvData || !tvData.details) {
              console.warn('Skipping invalid TV entry:', tvShow);
              continue;
            }
            
            tvFetched.push(tvData);
            
            if (tvData.details.external_ids?.imdb_id && !tvData.details.rating_source) {
              const fetchPromise = fetch(`/api/imdb-rating/${tvData.details.external_ids.imdb_id}`)
                .then(res => res.json())
                .then(imdbData => {
                  if (imdbData.found) {
                    tvData.details.imdb_rating = imdbData.score;
                    tvData.details.imdb_votes = imdbData.votes;
                    tvData.details.rating_source = 'imdb';
                  } else {
                    tvData.details.rating_source = 'tmdb';
                  }
                })
                .catch(err => {
                  console.error('Error fetching IMDb rating:', err);
                  tvData.details.rating_source = 'tmdb';
                });

              fetchImdbPromises.push(fetchPromise);
            } else if (!tvData.details.rating_source) {
              tvData.details.rating_source = tvData.details.imdb_rating ? 'imdb' : 'tmdb';
            }
            
            if (tvData.details.genresForDb) {
              const genresList = tvData.details.genresForDb.split(', ');
              genresList.forEach(g => {
                genres.add(g);
                tvGenresSet.add(g);
              });
            }
            
            if (tvData.details.yearStartForDb) {
              years.add(tvData.details.yearStartForDb);
            }
          }
        }

        if (fetchImdbPromises.length > 0) {
          await Promise.all(fetchImdbPromises);
        }

        this.moviesFetched = moviesFetched;
        this.tvFetched = tvFetched;
        this.genres = Array.from(genres);
        this.movieGenres = Array.from(movieGenresSet);
        this.tvGenres = Array.from(tvGenresSet);
        this.years = Array.from(years).sort();

        // Resolver overrides en background — el primer render usa posterForDb
        // (snapshot) y se actualiza reactivamente cuando este Promise termina.
        this.loadPosterOverrides([...moviesFetched, ...tvFetched]);

      } catch (error) {
        console.error(error.message);
      } finally {
        this.isLoadingFavorites = false;
      }
    },

    async loadPosterOverrides(items) {
      const newMap = {};
      await Promise.all(items.map(async (item) => {
        const d = item?.details;
        if (!d?.idForDb) return;
        try {
          const url = await resolveItemPoster({
            id: Number(d.idForDb),
            media_type: d.typeForDb,
            posterSnapshot: d.posterForDb || null,
          });
          if (url) newMap[d.idForDb] = url;
        } catch {}
      }));
      this.posterOverrideMap = newMap;
    },

    resolvedPoster(item) {
      return this.posterOverrideMap[item?.details?.idForDb]
        || item?.details?.posterForDb
        || this.fallbackImageUrl;
    },

    removeFavorite(item) {
      if (!item || !item.details) {
        console.error('Item or item details are undefined:', item);
        return;
      }
      
      this.undoItem = JSON.parse(JSON.stringify(item));
      this.undoBannerVisible = true;
      
      if (this.undoTimer) clearTimeout(this.undoTimer);
      
      this.undoTimer = setTimeout(() => {
        this.undoBannerVisible = false;
        this.undoItem = null;
      }, 10000);

      try {
        const { typeForDb, idForDb } = item.details;
        const keyToDelete = `${typeForDb}/${idForDb}`;
        this.deleteFavorite(keyToDelete);
      } catch (error) {
        console.error('Error removing favorite:', error.message);
      }
    },
    
    async deleteFavorite(keyToDelete) {
      try {
        const [itemType, itemId] = keyToDelete.split('/');
        
        const response = await fetch(
          `${this.tursoBackendUrl}/favorites/${this.userEmail}/${itemType}/${itemId}`,
          { 
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        if (!response.ok) {
          throw new Error('Error deleting favorite');
        }

        await this.checkData();

        return Promise.resolve();
      } catch (error) {
        console.error('Error deleting favorite:', error.message);
        return Promise.reject(error);
      }
    },

    toggleOrder(event) {
      this.orderText = event.target.value === 'asc' ? 'Order Asc' : 'Order Desc';
      if (this.orderText === 'Order Asc') {
        this.moviesFetched.reverse();
        this.tvFetched.reverse();
      } else {
        this.moviesFetched.reverse();
        this.tvFetched.reverse();
      }
    },

    filterByGenre(event) {
      this.selectedGenre = event.target.value;
    },
    filterByYear(event) {
      this.selectedYearRange = event.target.value;
    },

    toggleFilter(event) {
      this.filter = event.target.value;
      this.currentPage = 1;
    },

    formatRating(stars) {
      if (!stars) return '0.0';
      return (parseFloat(stars) / 10).toFixed(1);
    },
    formatVoteCount(count) {
      if (!count) return '0 votes';
      if (count >= 1000000) {
        return (count / 1000000).toFixed(1) + 'M votes';
      }
      if (count >= 1000) {
        return (count / 1000).toFixed(1) + 'K votes';
      }
      return count + ' votes';
    },
    calculateStarsWidth(rating) {
      const maxRating = 10;
      const starWidth = 100 / maxRating;
      const ratingInteger = Math.floor(rating);
      const ratingDecimal = rating - ratingInteger;
      let width = ratingInteger * starWidth;
      if (ratingDecimal > 0) {
        width += starWidth * ratingDecimal;
      }
      return width;
    },

    goToFirst() {
      this.currentPage = 1;
    },

    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    },

    goToLast() {
      this.currentPage = this.totalPages;
    },

    goToLogin() {
        this.$router.push('/login');
      },

    getLink(item) {
      if (item.details.typeForDb === 'movie') {
        return `/movie/${item.details.idForDb}`;
      } else if (item.details.typeForDb === 'tv') {
        return `/tv/${item.details.idForDb}`;
      } else {
        return '#'; 
      }
    },

    handleItemClick(item) {
      if (this.aiSelectionMode) {
        this.toggleItemSelection(item);
        return;
      }
      const link = this.getLink(item);
      if (link && link !== '#') {
        this.$router.push(link);
      }
    },
    async fetchUserFirstName() {
      try {
        const { data, error } = await this.supabase
          .from('auth_user')
          .select('first_name')
          .eq('email', this.userEmail);
        
        if (error) {
          throw new Error('Error connecting to the database: ' + error.message);
        }
        
        this.userFirstName = data.length > 0 ? data[0].first_name : null;
      } catch (error) {
        console.error('Error fetching user first name:', error);
      }
    },

    async fetchUserCustomLists() {
      if (!this.userEmail) return;
      try {
        const response = await fetch(`${this.tursoBackendUrl}/lists/user/${encodeURIComponent(this.userEmail)}`);
        if (response.ok) {
          const data = await response.json();
          this.userCustomLists = data.lists || [];
        }
      } catch (error) {
        console.error('Error fetching user custom lists:', error);
      }
    },


    
    saveState() {
      const state = {
        filter: this.filter,
        orderMode: this.orderMode,
        selectedGenre: this.selectedGenre,
        minImdbRating: this.minImdbRating,
        maxImdbRating: this.maxImdbRating,
        minImdbVotes: this.minImdbVotes,
        maxImdbVotes: this.maxImdbVotes,
        selectedUserRating: this.selectedUserRating,
        customYearStart: this.customYearStart,
        customYearEnd: this.customYearEnd
      };
      localStorage.setItem('watchlistState', JSON.stringify(state));
    },

    restoreState() {
      const savedState = localStorage.getItem('watchlistState');
      if (savedState) {
        try {
          const state = JSON.parse(savedState);
          if (state.filter) this.filter = state.filter;
          if (state.orderMode) this.orderMode = state.orderMode;
          if (state.selectedGenre) this.selectedGenre = state.selectedGenre;
          if (state.minImdbRating) this.minImdbRating = state.minImdbRating;
          if (state.maxImdbRating) this.maxImdbRating = state.maxImdbRating;
          if (state.minImdbVotes) this.minImdbVotes = state.minImdbVotes;
          if (state.maxImdbVotes) this.maxImdbVotes = state.maxImdbVotes;
          if (state.selectedUserRating) this.selectedUserRating = state.selectedUserRating;
          if (state.customYearStart) this.customYearStart = state.customYearStart;
          if (state.customYearEnd) this.customYearEnd = state.customYearEnd;
        } catch (e) {
          console.error('Error restoring watchlist state:', e);
        }
      }
    },
    
    
    validatePageInput() {
      if (!this.currentPage || this.currentPage < 1) {
        this.currentPage = 1;
      } else if (this.currentPage > this.totalPages) {
        this.currentPage = this.totalPages;
      }
    },
    
  },

  computed: {
    selectedMoviesCount() {
      return this.selectedItems.filter(item => item.media_type === 'movie').length;
    },
    selectedTvShowsCount() {
      return this.selectedItems.filter(item => item.media_type === 'tv').length;
    },
    visibleCustomLists() {
      if (!this.userCustomLists) return [];
      const start = (this.listSelectorPage - 1) * 5;
      const end = start + 5;
      return this.userCustomLists.slice(start, end);
    },
    selectorTotalPages() {
      if (!this.userCustomLists) return 0;
      return Math.ceil(this.userCustomLists.length / 5);
    },
    showEmptyState() {
      return !this.isLoadingFavorites && 
            this.moviesFetched.length === 0 && 
            this.tvFetched.length === 0;
    },
    
    showTabEmptyState() {
      if (this.isLoadingFavorites) return false;
      
      const currentItems = this.filter === 'movies' ? this.moviesFetched : this.tvFetched;
      
      return currentItems.length === 0 && (this.moviesFetched.length > 0 || this.tvFetched.length > 0);
    },
    
    emptyStateMessage() {
      if (this.showEmptyState) {
        return 'No favorites added yet';
      }
      if (this.showTabEmptyState) {
        return this.filter === 'movies' 
          ? 'No movies added yet' 
          : 'No TV shows added yet';
      }
      return '';
    },
    hasActiveFilters() {
      return this.selectedGenre !== '' || 
            this.minImdbRating !== null ||
            this.maxImdbRating !== null ||
            this.minImdbVotes !== null ||
            this.maxImdbVotes !== null ||
            this.selectedUserRating !== '' || 
            this.customYearStart !== null || 
            this.customYearEnd !== null ||
            this.orderMode !== 'latest-added';
    },
    
    activeFilterChips() {
      const chips = [];
      
      if (this.selectedGenre) {
        chips.push({ type: 'genre', label: this.selectedGenre, value: 'selectedGenre' });
      }
      
      if (this.customYearStart) {
        chips.push({ type: 'year', label: `From ${this.customYearStart}`, value: 'customYearStart' });
      }
      
      if (this.customYearEnd) {
        chips.push({ type: 'year', label: `To ${this.customYearEnd}`, value: 'customYearEnd' });
      }
      
      if (this.minImdbRating !== null || this.maxImdbRating !== null) {
        let label = '';
        if (this.minImdbRating !== null && this.maxImdbRating !== null) {
           if (this.minImdbRating === this.maxImdbRating) {
             label = `IMDB: ${this.minImdbRating}`;
           } else {
             label = `IMDB: ${this.minImdbRating}-${this.maxImdbRating}`;
           }
        } else if (this.minImdbRating !== null) {
          label = `IMDB: ≥ ${this.minImdbRating}`;
        } else if (this.maxImdbRating !== null) {
          label = `IMDB: ≤ ${this.maxImdbRating}`;
        }

        chips.push({ 
          type: 'imdbRating', 
          label: label, 
          value: 'imdbRating' 
        });
      }

      if (this.minImdbVotes !== null || this.maxImdbVotes !== null) {
        let label = '';
        if (this.minImdbVotes !== null && this.maxImdbVotes !== null) {
           label = `Votes: ${this.minImdbVotes}-${this.maxImdbVotes}`;
        } else if (this.minImdbVotes !== null) {
          label = `Votes: ≥ ${this.minImdbVotes}`;
        } else if (this.maxImdbVotes !== null) {
          label = `Votes: ≤ ${this.maxImdbVotes}`;
        }

        chips.push({ 
          type: 'imdbVotes', 
          label: label, 
          value: 'imdbVotes' 
        });
      }
      
      if (this.selectedUserRating) {
        const label = this.selectedUserRating === 'not-rated' 
          ? 'Not Rated' 
          : `My Rating: ${this.selectedUserRating}`;
        chips.push({ type: 'user', label, value: 'selectedUserRating' });
      }
      
      if (this.orderMode !== 'latest-added') {
        chips.push({ 
          type: 'sort', 
          label: `Sorted by: ${this.currentSortLabel}`, 
          value: 'orderMode' 
        });
      }
      
      return chips;
    },
    sortOptions() {
      return [
        { value: 'latest-added', label: 'Latest Added' },
        { value: 'earliest-added', label: 'Earliest Added' },
        { value: 'newer-releases', label: 'Newer Releases' },
        { value: 'older-releases', label: 'Older Releases' },
        { value: 'imdb-high', label: 'Highest Rated (IMDB)' },
        { value: 'imdb-low', label: 'Lowest Rated (IMDB)' },
        { value: 'votes-high', label: 'Highest Vote Count' },
        { value: 'votes-low', label: 'Lowest Vote Count' },
        { value: 'shortest-first', label: 'Shortest first' },
        { value: 'longest-first', label: 'Longest first' }
      ];
    },
    
    currentSortLabel() {
      const option = this.sortOptions.find(opt => opt.value === this.orderMode);
      return option ? option.label : 'Latest Added';
    },
    filteredRatedItems() {
      const items = this.ratedItemsTab === 'movies' ? this.moviesFetched : this.tvFetched;
      if (!items) return [];
      return items.filter(item => 
        item && item.details && 
        item.details.userRatingForDb && 
        item.details.userRatingForDb !== '-' && 
        parseInt(item.details.userRatingForDb) > 0
      );
    },
    
  filteredItems() {
    const items = this.filter === 'movies' ? this.moviesFetched : this.tvFetched;
    if (!items) return [];
    return items.filter(item => {
      if (!item || !item.details) return false;

      const matchesGenre = this.selectedGenre === '' || 
        (item.details.genresForDb && item.details.genresForDb.includes(this.selectedGenre));
      
      const matchesYear = (!this.customYearStart && !this.customYearEnd) || 
        (item.details.yearStartForDb && 
        item.details.yearStartForDb >= (this.customYearStart || 1880) && 
        item.details.yearStartForDb <= (this.customYearEnd || this.currentYear));

      let matchesTmdbRating = true;
      if (this.minImdbRating !== null || this.maxImdbRating !== null) {
        let rating;
        if (item.details.rating_source === 'imdb' && item.details.imdb_rating) {
          rating = item.details.imdb_rating;
        } else if (item.details.starsForDb) {
          rating = parseFloat(this.formatRating(item.details.starsForDb));
        }
        
        if (rating === undefined || rating === null) {
          matchesTmdbRating = false;
        } else {
          const min = this.minImdbRating !== null ? this.minImdbRating : 0;
          const max = this.maxImdbRating !== null ? this.maxImdbRating : 10;
          
          matchesTmdbRating = rating >= min && rating <= max;
        }
      }
      
      let matchesUserRating = true;
      if (this.selectedUserRating !== '') {
        if (this.selectedUserRating === 'not-rated') {
          matchesUserRating = !item.details.userRatingForDb || 
                            item.details.userRatingForDb === '-' ||
                            item.details.userRatingForDb === undefined;
        } else {
          if (!item.details.userRatingForDb || 
              item.details.userRatingForDb === '-' || 
              item.details.userRatingForDb === undefined) {
            matchesUserRating = false;
          } else {
            const userRating = parseInt(item.details.userRatingForDb);
            if (isNaN(userRating)) {
              matchesUserRating = false;
            } else if (this.selectedUserRating.includes('-')) {
              const [min, max] = this.selectedUserRating.split('-').map(Number);
              matchesUserRating = userRating >= min && userRating <= max;
            } else {
              matchesUserRating = userRating === parseInt(this.selectedUserRating);
            }
          }
        }
      }

      let matchesVotes = true;
      if (this.minImdbVotes !== null || this.maxImdbVotes !== null) {
        let votes = 0;
        if (item.details.imdb_votes) {
          if (typeof item.details.imdb_votes === 'number') {
            votes = item.details.imdb_votes;
          } else if (typeof item.details.imdb_votes === 'string') {
            votes = parseInt(item.details.imdb_votes.replace(/,/g, ''), 10);
          }
        }
        
        if (this.minImdbVotes !== null && votes < this.minImdbVotes) {
          matchesVotes = false;
        }
        if (this.maxImdbVotes !== null && votes > this.maxImdbVotes) {
          matchesVotes = false;
        }
      }
      
      return matchesGenre && matchesYear && matchesTmdbRating && matchesUserRating && matchesVotes;
      });
  },

  // Sort pass kept separate from filteredItems so changing the sort never
  // re-runs filtering (and vice-versa); both stay independently cached.
  sortedItems() {
    return this.filteredItems.slice().sort((a, b) => {
        const getAddedDate = (item) => {
          const dateStr = item.details.added_at || item.addedAt || item.details.addedAt;
          return dateStr ? new Date(dateStr) : new Date(0);
        };
        
        const getYear = (item) => {
          const year = item.details.yearEndForDb || item.details.yearStartForDb;
          return year || 9999;
        };

        const getWeightedRating = (item) => {
          let R = 0;
          let v = 0;

          if (item.details.rating_source === 'imdb' && item.details.imdb_rating) {
            R = parseFloat(item.details.imdb_rating);
            
            const votes = item.details.imdb_votes;
            if (typeof votes === 'number') {
              v = votes;
            } else if (typeof votes === 'string') {
              v = parseInt(votes.replace(/,/g, ''), 10);
            } else {
              v = 0;
            }
          } else if (item.details.starsForDb) {
            R = parseFloat(this.formatRating(item.details.starsForDb));
            v = 0;
          } else {
            return -1;
          }

          const m = 1000;
          const C = 7.0;

          const WR = (v / (v + m)) * R + (m / (v + m)) * C;

          return WR;
        };

        const getVotes = (item) => {
          if (item.details.imdb_votes) {
            if (typeof item.details.imdb_votes === 'number') {
              return item.details.imdb_votes;
            } else if (typeof item.details.imdb_votes === 'string') {
              return parseInt(item.details.imdb_votes.replace(/,/g, ''), 10);
            }
          }
          return 0;
        };

        const getRuntime = (item) => {
           if (item.details.runtime) return item.details.runtime;
           return 0;
        };

        switch(this.orderMode) {
          case 'latest-added':
            return getAddedDate(b) - getAddedDate(a);
          case 'earliest-added':
            return getAddedDate(a) - getAddedDate(b);
          case 'newer-releases':
            return getYear(b) - getYear(a);
          case 'older-releases':
            return getYear(a) - getYear(b);
          case 'imdb-high':
            const ratingBHigh = getWeightedRating(b);
            const ratingAHigh = getWeightedRating(a);
            if (ratingAHigh === -1 && ratingBHigh === -1) return 0;
            if (ratingAHigh === -1) return 1;
            if (ratingBHigh === -1) return -1;
            return ratingBHigh - ratingAHigh;
          case 'imdb-low':
            const ratingBLow = getWeightedRating(b);
            const ratingALow = getWeightedRating(a);
            if (ratingALow === -1 && ratingBLow === -1) return 0;
            if (ratingALow === -1) return 1;
            if (ratingBLow === -1) return -1;
            return ratingALow - ratingBLow;
          case 'votes-high':
            return getVotes(b) - getVotes(a);
          case 'votes-low':
             return getVotes(a) - getVotes(b);
          case 'shortest-first':
             return getRuntime(a) - getRuntime(b);
          case 'longest-first':
             return getRuntime(b) - getRuntime(a);
          default:
            return 0;
        }
      });
  },


    yearRanges() {
      const currentYear = new Date().getFullYear();
      return [
        '1888-1960',
        '1960-1980',
        '1980-2000',
        '2000-2010',
        '2010-2020',
        `2020-${currentYear}`,
      ];
    },
    uniqueGenres() {
      return Array.from(new Set(this.genres));
    },
    sortedMovieGenres() {
      return this.movieGenres.sort();
    },
    sortedTvGenres() {
      return this.tvGenres.sort();
    },
    uniqueSortedGenres() {
      const allGenres = new Set([...this.movieGenres, ...this.tvGenres]);
      return Array.from(allGenres).sort();
    },
    
    totalPages() {
      return Math.ceil(this.filteredItems.length / this.itemsPerPage);
    },

    itemsToShow() {
      let page = this.currentPage;
      if (!page || page < 1) page = 1;
      if (page > this.totalPages) page = this.totalPages;
      const start = (page - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.sortedItems.slice(start, end);
    },

    filterText() {
      return this.filter === 'tvShows' ? 'TV Shows' : 'Movies';
    }
  },
};
</script>

<style scoped>
.card__content {
  display: flex;
  justify-content: center; 
  align-items: center; 
  margin: -5px;
  position: relative;
  min-height: 30px;
  top: -3px;
}

.card__stars {
  width: 6.4rem;
  height: 1.2rem;
  background-color: rgba(139, 233, 253, 0.18);
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'/%3E%3C/svg%3E");
  -webkit-mask-size: 20% 100%;
  -webkit-mask-repeat: repeat-x;
  -webkit-mask-position: 0 0;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'/%3E%3C/svg%3E");
  mask-size: 20% 100%;
  mask-repeat: repeat-x;
  mask-position: 0 0;
  position: relative;
  margin-right: 0.5rem;
}

.card__stars > div {
  height: 100%;
  background-color: #8BE9FD;
  position: absolute;
  top: 0;
  left: 0;
}

.card__rating {
  margin-top: 0.30rem;
}

.card___rating {
  position: relative;
  top: 1px;
}

.movie-card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.delete-icon {
    display: block;
    position: absolute;
    top: 10px;
    right: 10px;
    cursor: pointer;
}

@media screen and (min-width: 724px) {
  .delete-icon:hover,
  .delete-icon:hover .cls-1 {
    fill: #ff0000;
  }
}



.navbar-welcome {
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.95) 0%, rgb(220, 220, 220) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-top: 20px;
  text-shadow: 1px 1px 2px rgba(150, 150, 150, 0.5);
  font-family: var(--font-display);
}

.text-center {
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.95) 0%, rgb(220, 220, 220) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 1px 1px 2px rgba(150, 150, 150, 0.5);
  font-family: var(--font-display);
}

.welcome-text {
    text-align: center;
}

.h1 {
  text-align: center;
}

.order-word {
    color: #fff;
}

.order-option {
    color: #94999d;
}

.navbar {
    background-color: transparent;
    margin-top: 4rem;
    top: 1rem;
    position: relative;
    text-align: center;
    max-width: 800px; 
    margin: 0 auto; 
    top: 8px;
    transition: none 0s ease 0s;
  } 

  .navbar-title {
    color: #fff;
    margin: 0 auto;
    font-weight: bold;
    font-size: 1.5rem;
  }

  .nav-button-container {
    position: absolute; 
    top: 50%;
    transform: translateY(-50%);
    right: 20px; 
  }

  .button-container {
    top: 50%;
    right: 20px; 
  }

.button-container select {
  border-top-right-radius: 10px;
  border-top-left-radius: 10px;
}

@media screen and (max-width: 1024px) {
  .button-container {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }

  .button-container select {
    width: 40%;
    margin: 0.5rem;
  }
}
  .button-logout {
    background-color: #062F40;
    color: #fff;
    border: none;
    margin-left: 8px;
    padding: 1rem 1.5rem;
    border-radius: 5px;
    cursor: pointer;
    transition: color 0.3s, background-color 0.3s;
    font-weight: bold; 
    font-size: 13px; 
    border-radius: 15px;
  }

  .button-logout:hover {
    background-color: #B22727;
  }

  .order-select {
    cursor: pointer;
    width: 170.626px;
    height: 34.6172px;
    text-align: center;
    padding: 0.8rem 3.5rem 0.8rem 1.5rem;
    font-size: 1.3rem;
    color: #fff;
    margin-right: 15px;
    background: rgba( 82, 71, 71, 0 );
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur( 16px );
    -webkit-backdrop-filter: blur( 16px );
    border: 1px solid rgba( 255, 255, 255, 0.18 );
  }

  .order-select:hover{
    background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453); 
  }

  .filter-select {
    background: rgba( 82, 71, 71, 0 );
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur( 16px );
    -webkit-backdrop-filter: blur( 16px );
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
    border-bottom-left-radius: none !important;
    border-bottom-right-radius: none !important; 
    width: 165.626px;
    text-align: center;
    margin-right: 15px;
    border: 1px solid rgba( 255, 255, 255, 0.18 );
  }

  .filter-select:hover{
    background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453); 
  }

  .genre-select {
    background: rgba( 82, 71, 71, 0 );
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur( 16px );
    -webkit-backdrop-filter: blur( 16px );
    text-align: center;
    width: 165.626px;
    margin-right: 15px;
    border: 1px solid rgba( 255, 255, 255, 0.18 );
  }

  .genre-select:hover{
    background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453); 
  }

  .dropdown-header {
    padding: 8px 12px;
    font-size: 11px;
    font-weight: bold;
    color: #8BE9FD;
    background-color: rgba(0, 0, 0, 0.4);
    letter-spacing: 1px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    pointer-events: none;
  }

  .year-select {
    width: 165.626px;
    background: rgba( 82, 71, 71, 0 );
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur( 16px );
    -webkit-backdrop-filter: blur( 16px );
    border-radius: 5px;
    margin-right: 5px;
    text-align: center;

    border: 1px solid rgba( 255, 255, 255, 0.18 );
  }

  .year-select:hover{
    background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453); 
  }

  .button:hover{
    background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453); 
  }

  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    border-top-left-radius: 15px;
    border-top-right-radius: 15px;
    width: 97% !important;
    margin: 0 auto;
    background: rgba(0, 0, 0, 0.307);
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur(16px);
    padding: 8px;
    gap: 0.5rem;
    border: 0.5px #31414C solid;
    top: 2px;
    margin-top: 3rem;
    position: relative;
    padding-top: 1rem;
    margin-bottom: 0.5rem;
}

.pagination-footer {
    display: flex;
    justify-content: center;
    align-items: center;
    border-bottom-left-radius: 15px;
    border-bottom-right-radius: 15px;
    width: 97% !important;
    margin: 0 auto;
    background: rgba(0, 0, 0, 0.307);
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur(16px);
    padding: 8px;
    gap: 0.5rem;
    border: 0.5px #31414C solid;
    top: -15px;
    position: relative;
}


.pagination button {
  padding: 0.5rem 1rem;
  background: rgba( 82, 71, 71, 0 );
  box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
  backdrop-filter: blur( 16px );
  -webkit-backdrop-filter: blur( 16px );
  border-radius: 25px;
  color: #fff;
  margin: 5px;
  cursor: pointer;
}

.pagination-footer button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-footer button {
  padding: 0.5rem 1rem;
  background: rgba( 82, 71, 71, 0 );
  box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
  backdrop-filter: blur( 16px );
  -webkit-backdrop-filter: blur( 16px );
  border-radius: 25px;
  border: 1px solid rgba( 255, 255, 255, 0.18 );
  color: #fff;
  margin: 5px;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

  .button,
  a.button {
    display: inline-block;
    padding: 1.5rem 1.5rem;
    font-size: 1.5rem;
    font-weight: 500;
    line-height: 1;
  color: #fff;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination button:active,
.pagination-footer button:active {
  transform: scale(1.1);
}

.pagination-text-container {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination-label,
.pagination-text {
  font-family: 'Ortica', 'Roboto', sans-serif;
  color: #8BE9FD;
  font-size: 1.1rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.pagination-input {
  background-color: #0C181F;
  color: #8BE9FD;
  font-family: var(--font-display);
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 7px;
  text-align: center;
  padding: 4px 2px;
  height: 28px;
  width: 50px;
  font-size: 1.1rem;
  outline: none;
  transition: border-color 0.2s;
  -moz-appearance: textfield;
  appearance: textfield;
}

.pagination-input::-webkit-outer-spin-button,
.pagination-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}

.pagination-input:focus {
  border-color: #8BE9FD;
}

.pagination-number {
  font-family: var(--font-display);
}




  .order-button {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    background-color: transparent;
    border: none;
    color: white;
    font-size: 14px;
    font-weight: bold;
  }

  .order-button svg {
    width: 20px;
    height: 14px;
    margin-left: 5px;
    transition: transform 0.3s ease;
  }

  .order-button span {
    transition: color 0.3s ease;
  }

  .rotate-180 {
    transform: rotate(180deg);
  }
  
  a {
    font-weight: 600;
    color: #80868b;
    text-decoration: none;
  }

  p {
    margin-block-start: 0.3em;
    margin-block-end: 0.3em;
  }

  a:hover {
    color: #ffffff;
  }
  
  h1 {
    text-align: center;
    margin-bottom: 20px; 
    letter-spacing: 2px;
  }

  h3 {
    margin-top: 5px;
    text-align: center;
    letter-spacing: 1.5px;
  }

  .button-container {
    display: flex;
    justify-content: center;
  }

  .button {
    margin: 0 10px; 
    font-size: 14px; 
  }

  @media screen and (max-width: 800px) {
  .navbar {
    top: 8px;
    transition: none 0s ease 0s;
  } 
}

@media screen and (max-width: 600px) {
  .button .navbar-title {
    font-size: 12px; 
  }

  
  .button-logout {
    align-items: flex-start;
    display: inline-block;
    line-height: 16.1px;
    right: 1;
    text-align: center;
  }

  .navbar-title {
    text-align: center;
  }
}

@media screen and (max-width: 375px) {
  .button {
    font-size: 12px; 
  }
}

@media screen and (max-width: 767px) {
    .nav-button-container {
      position: static;
      margin-top: 30px; 
    }
  }


  .watchlist-section {
    padding: 10px;
    
  }

  .movie-card h3,
  .tv-show-card h3 {
    margin-top: 5px;
    color: #8BE9FD;
    font-size: 14px; 
    margin-top: 10px; 
    text-align: center; 
    overflow: hidden; 
    display: -webkit-box;
    -webkit-line-clamp: 2;
  line-clamp: 2;
    -webkit-box-orient: vertical;
    white-space: normal;
    text-overflow: ellipsis; 
    height: 2.4em; 
    line-height: 1.2em;
  }
  .movie-card h3:hover,
  .tv-show-card h3:hover {
    color: #ffffff; 
    cursor: pointer; 
  }

  .movie-card p,
  .tv-show-card p {
    font-size: 12px;
    margin: 5px auto; 
    text-align: center;
  }

  .column {
    margin-top: 3rem;
    margin: 0 auto;
    text-align: center;
    max-width: 800px; 
  }

  h2 {
    text-align: center;
    letter-spacing: 2px;
    font-size: 13px;
    text-transform: uppercase;
    margin: 0 auto; 
    max-width: 800px; 
  }

  .custom-center {
    text-align: center;
  }

  .movie-grid,
  .tv-show-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); 
    gap: 20px;
    background-color: rgba(0, 0, 0, 0.307);
    border-radius: 15px;
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur(16px);
    justify-content: center;
    padding-left: 1rem;
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
    padding-right: 1rem;
  }

  .card-background {
    border-top-left-radius: 15px;
    border-top-right-radius: 15px;
    border-bottom-left-radius: 15px;
    border-bottom-right-radius: 15px;
    background: black;
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .movie-info-container {
    padding: 10px;
    text-align: center;
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }
  
  .user-rating-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background-color: #000;
    color: #88E9FD;
    border: 3px solid;
    border-radius: 50%;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 14px;
    z-index: 4;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  
  .user-rating-badge:hover {
    transform: scale(1.1);
    box-shadow: 0 0 10px rgba(139, 233, 253, 0.5);
  }
  
  .user-rating-badge.has-review {
    overflow: visible;
  }
  
  .review-indicator {
    position: absolute;
    top: -3px;
    right: -3px;
    width: 10px;
    height: 10px;
    background-color: #fff;
    border-radius: 50%;
    border: 2px solid #041019;
  }
  
  .user-rating-badge.empty {
    background-color: #000;
    color: #88E9FD;
    border: 2px solid;
    border-radius: 50%;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 9px;
    text-transform: uppercase;
  }

  .movie-card img,
  .tv-show-card img {
    width: 60%; 
    border-top-left-radius: 15px;
    border-top-right-radius: 15px;
    text-align: center;
    box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
    backdrop-filter: blur( 16px );
    -webkit-backdrop-filter: blur( 16px );
    border: 1px solid rgba( 255, 255, 255, 0.18 );
  }
  
  .item-link {
    display: block;
    text-decoration: none;
    color: inherit;
    text-align: center;
    transition: transform 0.2s ease;
  }
  
  .item-link:hover {
    transform: translateY(-5px);
  }

  .rated-items-btn {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
    border-radius: 30px;
    padding: 8px 15px;
    font-size: 1.3rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    position: absolute;
    bottom: -65px;
    right: 40%;
    transition: all 0.2s ease;
  }
  
  .rated-items-btn:hover {
    background: rgba(139, 233, 253, 0.2);
    border-color: #8BE9FD;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }
  
  .rated-items-btn svg {
    fill: #8BE9FD;
  }
  
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.85);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1001;
    padding: 20px;
    font-family: var(--font-display);
  }
  
  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 20px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.307);
  }
  
  .modal-header h3 {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 500;
    text-align: center;
    font-family: 'Ortica', 'Roboto', sans-serif;
    font-weight: 300;
    letter-spacing: 0.05em;
    line-height: 1.2;
    color: #8BE9FD;
    text-shadow: 
        0 1px 2px rgba(255, 255, 255, 0.3),
        0 2px 8px rgba(255, 255, 255, 0.2),
        0 4px 16px rgba(139, 233, 253, 0.15);
    flex: 1;
  }
  
  .close-btn {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.6);
    font-size: 4rem;
    cursor: pointer;
    line-height: 1;
    transition: all 0.2s ease;
    padding: 0;
    margin: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .close-btn:hover {
    color: #fff;
  }
  
  .tab-btn {
    flex: 1;
    background: transparent;
    border: none;
    color: rgba(255, 255, 255, 0.6);
    font-size: 1.4rem;
    padding: 12px 0;
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
    text-align: center;
    font-family: 'Ortica', 'Roboto', sans-serif;
    font-weight: 300;
    letter-spacing: 0.05em;
    line-height: 1.2;
    text-shadow: 
        0 1px 2px rgba(255, 255, 255, 0.3),
        0 2px 8px rgba(255, 255, 255, 0.2),
        0 4px 16px rgba(139, 233, 253, 0.15);
    }
  
  .tab-btn.active {
    color: #8BE9FD;
  }
  
  .tab-btn.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: #8BE9FD;
  }

  .rating-badge {
    background: #8BE9FD;
    color: #000;
    font-size: 12px;
    font-weight: bold;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .rating-badge.editable {
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .rating-badge.editable:hover {
    background: #66deff;
    transform: scale(1.1);
  }
  
  .rating-edit-controls {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  
  .rating-select {
    background: #041019;
    color: white;
    border: 1px solid #8BE9FD;
    border-radius: 4px;
    padding: 3px;
    width: 40px;
  }
  
  .edit-btn {
    background: transparent;
    border: none;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 0 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    position: relative;
  }

  .edit-btn-rvw {
    background: transparent;
    border: none;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 15 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 20px;
    border-radius: 15px;
    gap: 20px;
    position: relative;
  }
  
  .save-btn {
    background: #8BE9FD;
    color: #000;
  }
  
  .save-btn:hover {
    background: #518692

  }
  
  .cancel-btn {
    background: rgba(255, 0, 0, 0.2);
  }
  
  .cancel-btn:hover {
    background: rgba(255, 0, 0, 0.4);
  }
  
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 50px 20px;
    color: rgba(255, 255, 255, 0.7);
    text-align: center;
  }
  
  .empty-state svg {
    width: 50px;
    height: 50px;
    margin-bottom: 20px;
    opacity: 0.5;
  }
  
  .empty-state p {
    font-size: 1.4rem;
    margin: 0;
  }
  
  @media (max-width: 768px) {
    .rated-items-btn {
      right: 30%;
    }
  }
  
  @media (max-width: 480px) {
    .rated-items-btn {
      right: 15%;
      font-size: 1.1rem;
      padding: 6px 12px;
    }
    
    .modal-header h3 {
      font-size: 1.4rem;
    }
    
    .tab-btn {
      font-size: 1.3rem;
    }
  }
  

  @media screen and (max-width: 600px) {
  .movie-grid,
  .tv-show-grid {
    grid-template-columns: repeat(auto-fill, minmax(105px, 1fr)); 
  }

  .movie-card,
  .tv-show-card {
    width: 100%;
    max-width: none; 
  }

  .movie-card img,
  .tv-show-card img {
    width: 100%; 
    max-width: none; 
  }
}

@media screen and (min-width: 601px) {
  .movie-grid,
  .tv-show-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); 
  }

  .movie-card,
  .tv-show-card {
    width: 100%; 
    max-width: none;
  }

  .movie-card img,
  .tv-show-card img {
    width: 100%; 
    max-width: none; 
  }
}

@media (max-width: 600px) {
  .card__stars {
    transform: scale(0.8);
    transform-origin: left;
  }
  
  .card___rating p {
    font-size: 10px !important;
  }
  
  .user-rating-badge {
    width: 24px !important;
    height: 24px !important;
    font-size: 11px !important;
  }
  
  .poster-container h3 {
     font-size: 11px !important;
  }
}

.rating-modal {
  width: 100%;
  max-width: 360px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 28' width='56' height='28'%3E%3Cpath fill='%237ed2e3' fill-opacity='0.1' d='M56 26v2h-7.75c2.3-1.27 4.94-2 7.75-2zm-26 2a2 2 0 1 0-4 0h-4.09A25.98 25.98 0 0 0 0 16v-2c.67 0 1.34.02 2 .07V14a2 2 0 0 0-2-2v-2a4 4 0 0 1 3.98 3.6 28.09 28.09 0 0 1 2.8-3.86A8 8 0 0 0 0 6V4a9.99 9.99 0 0 1 8.17 4.23c.94-.95 1.96-1.83 3.03-2.63A13.98 13.98 0 0 0 0 0h7.75c2 1.1 3.73 2.63 5.1 4.45 1.12-.72 2.3-1.37 3.53-1.93A20.1 20.1 0 0 0 14.28 0h2.7c.45.56.88 1.14 1.29 1.74 1.3-.48 2.63-.87 4-1.15-.11-.2-.23-.4-.36-.59H26v.07a28.4 28.4 0 0 1 4 0V0h4.09l-.37.59c1.38.28 2.72.67 4.01 1.15.4-.6.84-1.18 1.3-1.74h2.69a20.1 20.1 0 0 0-2.1 2.52c1.23.56 2.41 1.2 3.54 1.93A16.08 16.08 0 0 1 48.25 0H56c-4.58 0-8.65 2.2-11.2 5.6 1.07.8 2.09 1.68 3.03 2.63A9.99 9.99 0 0 1 56 4v2a8 8 0 0 0-6.77 3.74c1.03 1.2 1.97 2.5 2.79 3.86A4 4 0 0 1 56 10v2a2 2 0 0 0-2 2.07 28.4 28.4 0 0 1 2-.07v2c-9.2 0-17.3 4.78-21.91 12H30zM7.75 28H0v-2c2.81 0 5.46.73 7.75 2zM56 20v2c-5.6 0-10.65 2.3-14.28 6h-2.7c4.04-4.89 10.15-8 16.98-8zm-39.03 8h-2.69C10.65 24.3 5.6 22 0 22v-2c6.83 0 12.94 3.11 16.97 8zm15.01-.4a28.09 28.09 0 0 1 2.8-3.86 8 8 0 0 0-13.55 0c1.03 1.2 1.97 2.5 2.79 3.86a4 4 0 0 1 7.96 0zm14.29-11.86c1.3-.48 2.63-.87 4-1.15a25.99 25.99 0 0 0-44.55 0c1.38.28 2.72.67 4.01 1.15a21.98 21.98 0 0 1 36.54 0zm-5.43 2.71c1.13-.72 2.3-1.37 3.54-1.93a19.98 19.98 0 0 0-32.76 0c1.23.56 2.41 1.2 3.54 1.93a15.98 15.98 0 0 1 25.68 0zm-4.67 3.78c.94-.95 1.96-1.83 3.03-2.63a13.98 13.98 0 0 0-22.4 0c1.07.8 2.09 1.68 3.03 2.63a9.99 9.99 0 0 1 16.34 0z'%3E%3C/path%3E%3C/svg%3E");
  background: linear-gradient(to bottom right, #092739, #061720);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.307);
}

.modal-header h3 {
  margin: 0;
  color: #8BE9FD;
  font-size: 1.6rem;
  font-weight: 500;
  text-align: center;
  flex: 1;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 3rem;
  cursor: pointer;
  line-height: 1;
  transition: all 0.2s ease;
  padding: 0;
  margin: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #fff;
}

.rating-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.rating-selector {
  width: 100%;
  margin-bottom: 20px;
}

.rating-numbers {
  display: flex;
  justify-content: space-between;
  position: relative;
}

.rating-numbers::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 2px;
  background: rgba(255, 255, 255, 0.07);
  transform: translateY(-50%);
  z-index: 0;
}

.rating-btn {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: none;
  background: #041019;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
  z-index: 2;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rating-btn-active {
  background: #8BE9FD;
  color: #000;
  transform: scale(1.15);
  box-shadow: 0 0 10px rgba(139, 233, 253, 0.5);
}

.rating-btn:hover {
  transform: scale(1.15);
}

.review-section {
  width: 100%;
  position: relative;
  margin-bottom: 20px;
}

.review-textarea {
  width: 100%;
  height: 100px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 12px;
  color: #fff;
  font-size: 1.3rem;
  resize: none;
  transition: border-color 0.2s ease;
}

.review-textarea:focus {
  outline: none;
  border-color: rgba(139, 233, 253, 0.5);
}

.review-textarea:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.char-count {
  position: absolute;
  bottom: 8px;
  right: 12px;
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.4);
}

.save-btn {
  background: #8BE9FD;
  color: #000;
  border: none;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 0;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 30px;
  text-align: center;
}

.save-btn:hover {
  background: #7AD6E9;
  transform: translateY(-1px);
  box-shadow: 0 5px 15px rgba(139, 233, 253, 0.3);
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 400px) {
  .rating-modal {
    max-width: 300px;
  }

  .rating-btn {
    width: 22px;
    height: 22px;
    font-size: 11px;
  }

  .modal-header h3 {
    font-size: 1.4rem;
  }

  .review-textarea {
    font-size: 1.2rem;
  }
}

.poster-container {
  position: relative;
  aspect-ratio: 2 / 3;
  background: #000;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  overflow: hidden;
  width: 100%;
}

.poster-loader {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.poster {
  width: 100%; 
  height: 100%;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  text-align: center;
  box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease-in-out;
  position: absolute;
  top: 0;
  left: 0;
}

.poster.loaded {
  opacity: 1;
}

.tmdb-rating-select,
.user-rating-select {
  width: 165.626px;
  background: rgba(82, 71, 71, 0);
  box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-radius: 5px;
  text-align: center;
  margin-right: 15px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  padding: 0.8rem 1.5rem; 
  cursor: pointer;
  font-size: 1.3rem;
}

.tmdb-rating-select:hover,
.user-rating-select:hover {
  background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453);
}

select.tmdb-rating-select,
select.user-rating-select {
  appearance: none;
  -webkit-appearance: none;
  appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23FFFFFF%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
  background-repeat: no-repeat;
  background-position: right 0.7rem top 50%;
  background-size: 0.65rem auto;
  padding-right: 2.5rem;
}

@media screen and (max-width: 1024px) {
  .tmdb-rating-select,
  .user-rating-select {
    width: 40%;
    margin: 0.5rem;
    font-size: 1.1rem;
    padding: 0.7rem 1.2rem;
  }
}


.new-controls-container {
 display: flex;
 justify-content: center;
 align-items: center;
 gap: 20px;
 flex-wrap: wrap;
 margin-top: 3rem;
 min-height: 50px;
}

.content-type-switch {
 display: flex;
 background: rgba(0, 0, 0, 0.2);
 border-radius: 25px;
 padding: 2px;
 border: 1px solid rgba(255, 255, 255, 0.18);
}

.switch {
  --_switch-bg-clr: rgba(0, 0, 0, 0);
  --_switch-padding: 3px;
  --_slider-bg-clr: rgba(31, 104, 135, 0.4);
  --_slider-bg-clr-on: #8BE9FD;
  --_slider-txt-clr: #ffffff;
  --_label-padding: 10px 20px;
  --_switch-easing: cubic-bezier(0.47, 1.64, 0.41, 0.8);
  
  color: rgba(255, 255, 255, 0.7);
  width: fit-content;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  position: relative;
  isolation: isolate;
  border-radius: 25px;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  font-size: 1.3rem;
  align-self: center;
  margin: 0;
}

.switch input[type="checkbox"] {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.switch > span {
  display: grid;
  place-content: center;
  transition: all 300ms ease-in-out;
  padding: var(--_label-padding);
  white-space: nowrap;
  z-index: 1;
}

.switch::before,
.switch::after {
  content: "";
  position: absolute;
  border-radius: inherit;
  transition: inset 150ms ease-in-out;
}

.switch::before {
  background-color: var(--_slider-bg-clr-on);
  inset: var(--_switch-padding) 50% var(--_switch-padding) var(--_switch-padding);
  transition: inset 500ms var(--_switch-easing), background-color 500ms ease-in-out;
  z-index: 0;
  border-radius: 22px;
}

.switch::after {
  background-color: var(--_switch-bg-clr);
  inset: 0;
  z-index: -1;
}

.switch:hover {
  transform: translateY(-1px);
}

.switch:has(input:checked)::before {
  background-color: var(--_slider-bg-clr-on);
  inset: var(--_switch-padding) var(--_switch-padding) var(--_switch-padding) 50%;
}

.switch > span:first-of-type {
  opacity: 1;
  color: #000;
  font-weight: 500;
}

.switch > span:last-of-type {
  opacity: 0.7;
  color: rgba(255, 255, 255, 0.7);
}

.switch:has(input:checked) > span:first-of-type {
  opacity: 0.7;
  color: rgba(255, 255, 255, 0.7);
  font-weight: normal;
}

.switch:has(input:checked) > span:last-of-type {
  color: #000;
  opacity: 1;
  font-weight: 500;
}

.switch-btn {
 background: transparent;
 border: none;
 color: rgba(255, 255, 255, 0.7);
 border-radius: 23px;
 cursor: pointer;
 transition: all 0.3s ease;
 font-size: 1.3rem;
 display: flex;
 align-items: center;
 justify-content: center;
 white-space: nowrap;
 flex: 1;
 padding: 8px 16px;
}

.switch-btn.active {
  background: #8BE9FD;
  color: #000;
}

.action-buttons {
  display: flex;
  gap: 15px;
}

.control-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  background: rgba(82, 71, 71, 0);
  box-shadow: 0 8px 32px 0 rgba(31, 104, 135, 0.37);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 25px;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.3rem;
  align-self: center;
  margin: 0;
}

.control-btn:hover {
  background: linear-gradient(
315deg, #0A1E26, #11323F, #1A4453);
}

.filters-modal {
  width: 100%;
  max-width: 500px;
  background: linear-gradient(to bottom right, #092739, #061720);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
}

.filters-content {
  padding: 20px;
}

.filter-group {
  margin-bottom: 20px;
}

.filter-label {
  display: block;
  color: #8BE9FD;
  font-size: 1.4rem;
  margin-bottom: 8px;
  font-weight: 500;
}

.filter-input {
  width: 100%;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px;
  color: #fff;
  font-size: 1.3rem;
}

.year-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.year-input {
  flex: 1;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px;
  color: #fff;
  font-size: 1.3rem;
}

.year-separator {
  color: rgba(255, 255, 255, 0.7);
  font-weight: bold;
}

.quick-year-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.year-quick-btn {
  padding: 5px 10px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  font-size: 1.1rem;
  transition: all 0.2s ease;
}

.year-quick-btn:hover {
  background: rgba(139, 233, 253, 0.2);
  border-color: #8BE9FD;
}

.filter-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.clear-btn, .apply-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1.3rem;
  transition: all 0.2s ease;
}

.clear-btn {
  background: rgba(255, 0, 0, 0.2);
  color: #fff;
}

.apply-btn {
  background: #8BE9FD;
  color: #000;
}

@media (max-width: 768px) {
  .new-controls-container {
    flex-direction: column;
    gap: 15px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .control-btn {
    justify-content: center;
  }
}
.custom-select {
  position: relative;
  width: 100%;
  cursor: pointer;
}

.select-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px;
  color: #fff;
  font-size: 1.3rem;
  transition: all 0.2s ease;
}

.select-display:hover {
  border-color: rgba(139, 233, 253, 0.5);
}

.dropdown-options {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #092739;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  margin-top: 2px;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
}

.dropdown-item {
  padding: 8px 12px;
  color: #e0e0e0;
  cursor: pointer;
  transition: background 0.2s ease;
  display: flex;
  align-items: center;
  font-size: 13px;
  white-space: nowrap;
}

.menu-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 15;
  background: transparent;
  cursor: default;
}

.dropdown-option {
  padding: 10px;
  color: #fff;
  cursor: pointer;
  transition: background-color 0.2s ease;
  font-size: 1.3rem;
}

.dropdown-option:hover {
  background: rgba(139, 233, 253, 0.1);
}

.dropdown-option.selected {
  background: rgba(139, 233, 253, 0.2);
  color: #8BE9FD;
}

.year-input {
  flex: 1;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px;
  color: #fff;
  font-size: 1.3rem;
  transition: border-color 0.2s ease;
}

.year-input:focus {
  outline: none;
  border-color: rgba(139, 233, 253, 0.5);
}

.year-input::-webkit-outer-spin-button,
.year-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}

.year-input[type=number] {
  -moz-appearance: textfield;
  appearance: textfield;
}

.dropdown-options::-webkit-scrollbar {
  width: 6px;
}

.dropdown-options::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.307);
}

.dropdown-options::-webkit-scrollbar-thumb {
  background: rgba(139, 233, 253, 0.3);
  border-radius: 3px;
}

.dropdown-options::-webkit-scrollbar-thumb:hover {
  background: rgba(139, 233, 253, 0.5);
}

.new-controls-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  flex-wrap: nowrap;
  flex-direction: row;
  margin: 3rem auto 0 auto;
  min-height: 50px;
  width: fit-content;
}

@media (max-width: 800px) {
  .new-controls-container {
    flex-direction: row;
    flex-wrap: nowrap;
    margin: 3rem auto 0 auto;
    width: fit-content;
    gap: 15px;
  }
  
  .action-buttons {
    flex-direction: row;
    gap: 15px;
  }
  
  .control-btn span {
    display: none;
  }
  
  .control-btn {
    padding: 12px;
    min-width: 44px;
    height: 44px;
    justify-content: center;
    align-items: center;
  }
  
  .control-btn svg {
    margin: 0;
    width: 18px;
    height: 18px;
  }
  .btn-label {
    display: none;
  }
}

.rating-modal-buttons {
  display: flex;
  gap: 10px;
  width: 100%;
  justify-content: center;
}

.rating-modal-buttons .save-btn {
  flex: 1;
  max-width: 120px;
}

.remove-rating-btn {
  background: rgba(255, 0, 0, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 0, 0, 0.4);
  font-size: 13px;
  font-weight: 600;
  padding: 10px 0;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 30px;
  flex: 1;
  max-width: 120px;
  text-align: center;
}

.remove-rating-btn:hover {
  background: rgba(255, 0, 0, 0.4);
  border-color: rgba(255, 0, 0, 0.6);
  transform: translateY(-1px);
  box-shadow: 0 5px 15px rgba(255, 0, 0, 0.3);
}

@media (max-width: 400px) {
  .rating-modal-buttons {
    flex-direction: column;
  }
  
  .rating-modal-buttons .save-btn,
  .remove-rating-btn {
    max-width: 100%;
  }
}

.no-results-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  min-height: 400px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 15px;
  margin: 20px auto;
  max-width: 600px;
}

.no-results-icon {
  width: 240px;
  height: 240px;
  margin-bottom: 25px;
  opacity: 0.7;
}

.no-results-state h3 {
  color: #8BE9FD;
  font-size: 2rem;
  margin: 0 auto 15px;
  letter-spacing: 1px;
  text-align: center;
}

.no-results-state p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.4rem;
  margin: 8px auto;
  line-height: 1.5;
  text-align: center;
}

.no-results-state .suggestion {
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.3rem;
  margin: 15px auto 0;
  font-style: italic;
  text-align: center;
}

.refine-filters-btn {
  margin: 25px auto 0;
  padding: 12px 30px;
  background: rgba(139, 233, 253, 0.1);
  border: 1px solid #8BE9FD;
  border-radius: 25px;
  color: #8BE9FD;
  font-size: 1.4rem;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  display: block;
}

.refine-filters-btn:hover {
  background: rgba(139, 233, 253, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(139, 233, 253, 0.3);
}

@media (max-width: 768px) {
  .no-results-state {
    padding: 40px 15px;
    min-height: 300px;
  }
  
  .no-results-icon {
    width: 192px;
    height: 192px;
  }
  
  .no-results-state h3 {
    font-size: 1.6rem;
  }
  
  .no-results-state p {
    font-size: 1.2rem;
  }
}



.empty-state-icon {
  width: 200px;
  height: 200px;
  margin-bottom: 25px;
  opacity: 0.7;
}

.empty-state-container h3 {
  color: #8BE9FD;
  font-size: 2rem;
  margin: 0 auto 15px;
  letter-spacing: 1px;
}

.empty-state-container p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.4rem;
  margin: 8px auto;
  line-height: 1.5;
}

.active-filters-indicator {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: nowrap;
  margin: 20px auto;
  padding: 15px 20px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  max-width: 1200px;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.filter-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(139, 233, 253, 0.15);
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 20px;
  padding: 6px 12px;
  color: #8BE9FD;
  font-size: 1.3rem;
}

.chip-remove {
  background: none;
  border: none;
  color: #8BE9FD;
  font-size: 1.8rem;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.chip-remove:hover {
  color: #fff;
}

.clear-all-inline {
  background: rgba(255, 0, 0, 0.2);
  border: 1px solid rgba(255, 0, 0, 0.4);
  color: #fff;
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 1.3rem;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  flex-shrink: 0;
  align-self: flex-start;
}

.clear-all-inline:hover {
  background: rgba(255, 0, 0, 0.4);
}

.sort-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}



.empty-state-container {
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  color: #8b9bb4;
  margin: 0 auto;
  text-align: center;
  margin-top: 4rem;
  position: relative;
  min-height: 400px;
  width: 100%;
  background: rgba(0, 0, 0, 0.307);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 15px;
}

.loading-state svg {
  margin-bottom: 1rem;
}

.loading-state p {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.749);
}

.sort-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px 20px;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 1.4rem;
  text-align: left;
  width: 100%;
}

.sort-option:hover {
  background: rgba(139, 233, 253, 0.1);
  border-color: rgba(139, 233, 253, 0.3);
}

.sort-option.active {
  background: rgba(139, 233, 253, 0.2);
  border-color: #8BE9FD;
  color: #8BE9FD;
}



@media (max-width: 768px) {
  .active-filters-indicator {
    flex-direction: column;
    align-items: stretch;
    flex-wrap: wrap;
  }
  
  .filter-chips {
    justify-content: flex-start;
  }
  
  .clear-all-inline {
    align-self: center;
    justify-content: center;
    width: auto;
    min-width: 120px;
  }
}
.empty-state-link {
  color: #8BE9FD;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
  border-bottom: 1px solid transparent;
}

.empty-state-link:hover {
  color: #fff;
  border-bottom-color: #8BE9FD;
}

.bulk-actions-btn {
  position: relative;
}

.bulk-actions-btn.active {
  background: rgba(139, 233, 253, 0.2);
  border: 1px solid #8BE9FD;
  color: #8BE9FD;
}

.ai-selection-banner {
  background: rgba(139, 233, 253, 0.15);
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 8px;
  padding: 1rem 1.5rem;
  width: 97% !important;
  margin: 1rem auto;
}

.undo-banner {
  background: rgba(139, 233, 253, 0.15);
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 8px;
  padding: 1rem 1.5rem;
  width: 97% !important;
  margin: 1rem auto;
}

.added-banner {
    position: fixed;
    bottom: 15vh;
    left: 50%;
    transform: translateX(-50%);
    background: #000;
    border: 1px solid #333;
    border-radius: 8px;
    padding: 1rem 2rem;
    z-index: 2000;
    display: flex;
    flex-direction: column;
    min-width: 300px;
}

.added-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
    font-size: 1.4rem;
    gap: 1.5rem;
    
    span {
        flex: 1;
        min-width: 0;
        word-wrap: break-word;
        line-height: 1.4;
    }
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.selection-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #8BE9FD;
  font-size: 14px;
  font-weight: 500;
}

.selection-info svg {
  flex-shrink: 0;
  color: #8BE9FD;
}

.limit-text {
  opacity: 0.7;
  font-size: 12px;
  margin-left: 0.5rem;
  color: #acafb5;
}

.banner-actions {
  display: flex;
  gap: 0.75rem;
}

.banner-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(0, 0, 0, 0.3);
  color: #fff;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.4);
}

.send-btn {
  background: #8BE9FD;
  color: #000;
  border-color: #8BE9FD;
}

.send-btn:hover:not(:disabled) {
  background: #a0ecfd;
  border-color: #a0ecfd;
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.movie-card.selection-mode {
  cursor: pointer;
  transition: all 0.3s ease;
}

.movie-card.selection-mode:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 233, 253, 0.3);
}

.movie-card.selected {
  box-shadow: 0 0 15px rgba(139, 233, 253, 0.4);
}

.movie-card.disabled {
  opacity: 0.6;
}

.movie-card.disabled .card-background {
  pointer-events: none;
}

.movie-card.disabled .selection-checkbox {
  cursor: not-allowed;
}

.selection-checkbox {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 6px;
  padding: 4px;
  cursor: pointer;
}

.checkbox-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox-wrapper input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.movie-card.selection-mode {
  cursor: pointer;
}

.movie-card.selection-mode .item-link:hover {
  transform: translateY(-2px); 
}

.movie-card.selection-mode.selected .card-background {
  box-shadow: 0 0 0 3px #8BE9FD; 
  overflow: hidden; 
}

.movie-card.selection-mode.selected img {
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
}

.selection-checkbox {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
}

.checkbox-wrapper {
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.6);
  border: 2px solid #8BE9FD;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  position: relative;
}

.checkbox-wrapper input {
  display: none;
}

.movie-card.selected .checkbox-wrapper {
  background: #8BE9FD;
}

.checkmark {
  display: none;
  width: 14px;
  height: 14px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'%3E%3C/polyline%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.movie-card.selected .checkmark {
  display: block;
}

.movie-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .banner-content {
    flex-direction: column;
    align-items: stretch;
  }
  
  .selection-info {
    justify-content: center;
  }
  
  .banner-actions {
    justify-content: center;
  }
  
  .selection-checkbox {
    top: 8px;
    left: 8px;
  }
  
  .checkbox-wrapper {
    width: 28px; 
    height: 28px;
  }
}

.info-icon-wrapper {
  cursor: pointer;
  margin-left: 8px;
  display: flex;
  align-items: center;
  transition: transform 0.2s ease;
  color: #8BE9FD;
  opacity: 0.8;
}

.info-icon-wrapper:hover {
  transform: scale(1.1);
  opacity: 1;
}

.info-modal {
  width: 90%;
  max-width: 500px;
  background: linear-gradient(to bottom right, #092739, #061720);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(139, 233, 253, 0.1);
  animation: scaleIn 0.3s ease;
}

@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.info-modal-content {
  padding: 25px;
  color: #e0e0e0;
}

.info-intro {
  text-align: center;
  font-size: 1.1rem; 
  margin-bottom: 25px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.9);
}

.info-options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 25px;
}

.info-card {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(139, 233, 253, 0.15);
  border-radius: 12px;
  padding: 15px;
  text-align: center;
  transition: background 0.3s ease;
}

.info-card:hover {
  background: rgba(139, 233, 253, 0.05);
}

.info-icon {
  background: rgba(139, 233, 253, 0.1);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 10px auto;
}

.info-card h4 {
  color: #8BE9FD;
  margin: 0 0 8px 0;
  font-size: 1.1rem;
  font-weight: 500;
}

.info-card p {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
  margin: 0;
}

.info-footer {
  display: flex;
  justify-content: center;
}

.got-it-btn {
  background: linear-gradient(135deg, #8BE9FD 0%, #00a8cc 100%);
  color: #000;
  border: none;
  padding: 10px 30px;
  border-radius: 25px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.got-it-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(139, 233, 253, 0.4);
}

.card___rating {
  display: flex !important;
  align-items: center;
  margin-top: 8px;
}

.rating-item {
  display: flex;
  align-items: center;
}

.year-text {
  font-size: 15px;
  color: #ddd;
  margin: 4px 0;
  font-weight: 500;
}

.rating-score {
  font-size: 13px;
  color: #fff;
  font-weight: 700;
  margin-left: 8px;
}

.rating-logo {
  display: block;
  object-fit: contain;
  border-radius: 0 !important;
}

.rating-logo.imdb {
  width: 52px;
  height: 26px;
  position: relative;
  top: -1px;
}

.rating-logo.imdb + .rating-score {
  margin-left: 5px;
}

.rating-logo.tmdb {
  width: 55px;
  height: auto;
}

svg.rating-logo.imdb {
   width: 52px;
   height: 26px;
   position: relative;
   top: -1px;
}

.vote-count {
  font-size: 11px;
  color: #acafb5;
  margin-left: 4px;
  white-space: nowrap;
}

@media (max-width: 600px) {
  .info-options-grid {
    grid-template-columns: 1fr;
  }
  
  .info-modal {
    max-width: 95%;
  }

  .year-text {
    font-size: 13px;
  }

  .rating-score {
    font-size: 12px;
    margin-left: 6px;
  }
  
  .rating-logo.imdb + .rating-score {
      margin-left: 4px;
  }

  .rating-logo.imdb {
    width: 44px;
    height: 22px;
  }
  
  svg.rating-logo.imdb {
     width: 44px;
     height: 22px;
  }
  
  .rating-logo.tmdb {
    width: 50px;
  }

  .vote-count {
    font-size: 10px;
  }
  
  .movie-info-container {
    padding: 6px 8px;
  }
}

.movie-info-container {
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-top: none; 
  border-bottom-left-radius: 15px;
  border-bottom-right-radius: 15px;
  padding: 8px 10px;
  background: rgba(0, 0, 0, 0.5); 
  position: relative;
  margin-top: -1px; 
}

.card___rating {
  width: 100%;
  display: flex !important;
  justify-content: center;
}

.rating-item {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap; 
  max-width: 100%;
  text-align: center;
  gap: 4px; 
}

.rating-score {
  margin-left: 0 !important; 
}

.rating-logo.imdb + .rating-score {
  margin-left: 0 !important; 
}

.vote-count {
  margin-left: 0 !important; 
}

.card-actions-menu {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 20;
}

@media (max-width: 600px) {
  .card-actions-menu.menu-open {
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 50;
  }
  
  .card-actions-menu.menu-open .dropdown-trigger {
    position: absolute;
    top: 10px; 
    right: 10px;
    z-index: 51;
  }
  
  .card-actions-menu.menu-open .action-dropdown {
    width: 100%;
    height: 100%;
    top: 0;
    right: 0;
    margin: 0;
    border-radius: 15px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    border: none;
    background: #000;
    border: 1px solid rgba(255, 255, 255, 0.18);
    backdrop-filter: blur(10px);
  }

  .card-actions-menu.menu-open .dropdown-item {
    font-size: 16px;
    padding: 5px 20px;
    width: 100%;
    justify-content: center;
    color: #8BE9FD;
    border-radius: 6px;
    border: 0.5px solid rgba(255, 255, 255, 0.2);
  }

  .card-actions-menu.menu-open .dropdown-item:hover {
    color: #000;
    background: #8BE9FD;;
  }

  .card-actions-menu.menu-open .dropdown-item.remove-action:hover {
    color: #ff6b6b;
    background: #8BE9FD;;
  }
}

.dropdown-trigger {
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 5px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  backdrop-filter: blur(4px);
}

.dropdown-trigger svg {
  stroke: #8BE9FD;
  width: 20px;
  height: 20px;
}

.dropdown-trigger:hover {
  background: rgba(0, 0, 0, 0.8);
  border-color: #8BE9FD;
  transform: scale(1.05);
}

.action-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  border-radius: 15px;
  background: #000;
  border: 1px solid rgba(139, 233, 253, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  z-index: 30;
}

@media screen and (min-width: 601px) {
  .action-dropdown {
    min-width: 180px;
  }
}

.dropdown-item {
  padding: 8px 12px;
  color: #8BE9FD;;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  font-size: 13px;
  white-space: nowrap;
}

.dropdown-item svg {
  flex-shrink: 0;
}

.menu-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  
  z-index: 15;
  background: transparent;
  cursor: default;
}

.dropdown-item:hover {
  background: #8BE9FD;
  color: #000;
}

.dropdown-item.remove-action {
  color: #ff6b6b;
}

.dropdown-item.remove-action:hover {
  background: #8BE9FD;
  color: #ff6b6b;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  text-align: center;
  color: #fff;
  background: rgba(0, 0, 0, 0.307);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 15px;
  overflow: hidden;
  transition: all 0.3s ease;
  margin-top: 4rem;
  min-height: 400px;
  width: 100%;
}



.timer-line {
    height: 3px;
    background: #8BE9FD;
    width: 100%;
    animation: timer-line-countdown 4s linear forwards;
}

@keyframes timer-line-countdown {
    from { width: 100%; }
    to { width: 0%; }
}

.undo-banner {
    position: fixed;
    bottom: 15vh;
    left: 50%;
    transform: translateX(-50%);
    background: #000;
    border: 1px solid #333;
    border-radius: 8px;
    padding: 1rem 2rem;
    z-index: 2000;
    display: flex;
    flex-direction: column;
    min-width: 300px;
    max-width: 350px;
    width: fit-content;
}

.undo-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
    font-size: 1.4rem;
    gap: 1.5rem;
}

.undo-content span {
    flex: 1;
    min-width: 0;
    word-wrap: break-word;
    line-height: 1.4;
}

.undo-btn {
    background: #8BE9FD;
    color: #000;
    border: none;
    padding: 0.5rem 1.6rem;
    border-radius: 15px;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.2rem;
    flex-shrink: 0;
}

.undo-btn:hover {
    background: #73cde0;
}

.slide-up-enter-active, .slide-up-leave-active {
    transition: all 0.3s ease;
}

.slide-up-enter, .slide-up-leave-to {
    transform: translate(-50%, 100%);
    opacity: 0;
}

.dropdown-header span {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    pointer-events: none;
}

.dropdown-nav-btn {
    background: rgba(139, 233, 253, 0.1);
    border: 1px solid rgba(139, 233, 253, 0.3);
    border-radius: 4px;
    padding: 4px 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    color: #8BE9FD;
}

.dropdown-nav-btn:hover:not(.disabled) {
    background: rgba(139, 233, 253, 0.25);
    border-color: #8BE9FD;
}

.dropdown-nav-btn.disabled {
    opacity: 0.3;
    cursor: not-allowed;
    pointer-events: none;
}

.dropdown-list-item {
    display: flex;
    align-items: center;
    padding: 14px 16px;
    color: #fff;
    text-decoration: none;
    font-size: 1.4rem;
    transition: all 0.2s ease;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    max-width: 100%;
}

.dropdown-list-item span,
.dropdown-list-item {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: block;
}

.dropdown-list-item::before {
    content: '';
    width: 6px;
    height: 6px;
    background: #8BE9FD;
    border-radius: 50%;
    margin-right: 12px;
    opacity: 0;
    transition: opacity 0.2s ease;
}

.dropdown-list-item:last-child {
    border-bottom: none;
}

.dropdown-list-item:hover {
    background: rgba(139, 233, 253, 0.08);
    color: #8BE9FD;
}

.dropdown-list-item:hover::before {
    opacity: 1;
}







/* ==== WL-GLASS-BEGIN — lists-faithful restyle (mirrors pages/lists/[slug].vue) ==== */

/* ── Page shell (mirror .list-page) ─────────────────────────────── */
.watchlist-section {
  position: relative;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px 80px;
}
@media (max-width: 600px) {
  .watchlist-section { padding: 0 12px 64px; }
}

/* ── Hero header (centered, cyan title like .list-title) ────────── */
.navbar {
  width: 100% !important;
  max-width: none !important;
  margin: var(--page-header-space-top) 0 0 !important;
  padding: 0 !important;
  background: none !important;
  border: none !important;
  text-align: center;
}
.header-title-container {
  display: flex !important;
  flex-direction: column;
  width: 100%;
  justify-content: center !important;
  margin: 0 !important;
}
/* The "Favorite Movies/TV" caption is redundant with the switch — hide it */
.column .title-secondary { display: none !important; }
.column { display: block; }

/* ── Content panel (mirror .list-panel) ─────────────────────────── */
.wl-panel {
  background: rgba(3, 4, 6, 0.6);
  background-image:
    radial-gradient(circle at 12% 0%, rgba(31, 84, 103, 0.18), transparent 45%),
    radial-gradient(circle at 90% 100%, rgba(139, 233, 253, 0.05), transparent 40%);
  border: 1px solid rgba(139, 233, 253, 0.16);
  border-radius: 20px;
  padding: 16px 18px 22px;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4);
}
@media (max-width: 600px) {
  .wl-panel { padding: 12px 10px 16px; border-radius: 16px; }
}

/* ── Toolbar (mirror .panel-toolbar) ────────────────────────────── */
.new-controls-container {
  display: flex !important;
  flex-direction: row !important;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: nowrap !important;
  width: auto !important;
  max-width: none !important;
  padding: 2px 0 10px !important;
  margin: 0 0 14px !important;
  background: none !important;
  border: none !important;
  border-bottom: 1px solid rgba(139, 233, 253, 0.12) !important;
  border-radius: 0 !important;
  backdrop-filter: none !important;
  box-shadow: none !important;
}
/* One row on desktop: switch hard-left, pager elastic middle, buttons right */
.new-controls-container > .switch { flex: 0 0 auto; }
.new-controls-container > .pagination { flex: 1 1 auto; min-width: 0; }
.new-controls-container > .action-buttons { flex: 0 0 auto; }
.action-buttons { display: flex; flex-direction: row !important; align-items: center; gap: 8px; flex-wrap: nowrap; flex-shrink: 0; }

/* Mobile: switch + buttons on row 1, pager drops to a centered row 2 (max 2 rows) */
@media (max-width: 767px) {
  .new-controls-container { flex-wrap: wrap !important; row-gap: 10px; }
  .new-controls-container > .switch { order: 1; }
  .new-controls-container > .action-buttons { order: 2; }
  .new-controls-container > .pagination { order: 3; flex: 1 0 100%; }
  .switch > span { padding: 6px 14px !important; font-size: 13px !important; }
  .control-btn { padding: 8px 12px !important; }
  .btn-label { display: none; }
}

/* Segmented switch (reskin .switch to look like .seg-switch) */
.switch {
  background: rgba(0, 0, 0, 0.35) !important;
  border: 1px solid rgba(139, 233, 253, 0.18) !important;
  border-radius: 999px !important;
  padding: 4px !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  font-size: 14px !important;
}
.switch::before,
.switch:has(input:checked)::before {
  background-image: linear-gradient(135deg, #1F5467, #8BE9FD);
  background-color: transparent;
  box-shadow: 0 2px 10px rgba(139, 233, 253, 0.25);
}
.switch > span { padding: 7px 18px !important; font-weight: 600; }
.switch > span:first-of-type,
.switch:has(input:checked) > span:last-of-type { color: #03242C !important; opacity: 1 !important; }
.switch > span:last-of-type,
.switch:has(input:checked) > span:first-of-type { color: #8F989E !important; opacity: 1 !important; }

/* Filters / Select buttons (mirror .filter-btn) */
.control-btn {
  display: inline-flex !important;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.3) !important;
  border: 1px solid rgba(139, 233, 253, 0.18) !important;
  color: #cfd6dc !important;
  border-radius: 10px !important;
  padding: 8px 16px !important;
  font-size: 14px !important;
  font-weight: 600;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
.control-btn:hover {
  background: rgba(139, 233, 253, 0.1) !important;
  border-color: rgba(139, 233, 253, 0.4) !important;
  color: #fff !important;
}
.control-btn.active,
.bulk-actions-btn.active {
  border-color: #8BE9FD !important;
  color: #8BE9FD !important;
  background: rgba(139, 233, 253, 0.1) !important;
}
.control-btn svg { flex-shrink: 0; display: block; }

/* ── Active filter chips (mirror .filter-bar / .filter-chip) ─────── */
.active-filters-indicator {
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin: 0 0 16px !important;
  padding: 12px 14px !important;
  background: rgba(0, 0, 0, 0.25) !important;
  border: 1px solid rgba(139, 233, 253, 0.14) !important;
  border-radius: 12px !important;
}
.filter-chips { display: flex; flex-wrap: wrap; gap: 8px; flex: 1; min-width: 0; }
.filter-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(139, 233, 253, 0.1) !important;
  border: 1px solid rgba(139, 233, 253, 0.3) !important;
  border-radius: 999px !important;
  padding: 4px 6px 4px 12px !important;
  color: #8BE9FD !important;
  font-size: 12px !important;
  font-weight: 500;
}
.chip-remove {
  background: rgba(139, 233, 253, 0.12) !important;
  border: none !important;
  color: inherit !important;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  width: 18px; height: 18px;
  border-radius: 50% !important;
  display: flex; align-items: center; justify-content: center;
  padding: 0 !important;
}
.chip-remove:hover { background: rgba(255, 95, 95, 0.25) !important; color: #ff9999 !important; }
.clear-all-inline {
  flex-shrink: 0;
  background: transparent !important;
  border: 1px solid rgba(255, 95, 95, 0.35) !important;
  color: #ff9999 !important;
  border-radius: 999px !important;
  padding: 5px 16px !important;
  font-size: 12px !important;
  font-weight: 600;
}
.clear-all-inline:hover { background: rgba(255, 95, 95, 0.12) !important; border-color: rgba(255, 95, 95, 0.6) !important; }

/* ── Pager (mirror .list-pager) ─────────────────────────────────── */
.pagination,
.pagination-footer {
  display: flex !important;
  align-items: center;
  justify-content: center;
  gap: 8px !important;
  width: auto !important;
  padding: 0 !important;
  background: none !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  top: 0 !important;
}
/* Top pager now lives inside the toolbar row (flex handled by the scoped rules above) */
.pagination { margin: 0 !important; }
.pagination-footer { margin: 18px 0 4px !important; }
.pagination button,
.pagination-footer button {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3) !important;
  border: 1px solid rgba(139, 233, 253, 0.2) !important;
  color: #8BE9FD !important;
  border-radius: 10px !important;
  cursor: pointer;
  padding: 0 !important;
}
.pagination button { width: 38px !important; height: 38px !important; }
.pagination-footer button { width: 44px !important; height: 44px !important; }
.pagination button:hover:not(:disabled),
.pagination-footer button:hover:not(:disabled) {
  background: rgba(139, 233, 253, 0.12) !important;
  border-color: #8BE9FD !important;
}
.pagination button:disabled,
.pagination-footer button:disabled { opacity: 0.35; cursor: not-allowed; }
.pagination button svg { width: 22px !important; height: 22px !important; }
.pagination-footer button svg { width: 25px !important; height: 25px !important; }
.pagination-text-container,
.pagination-text { display: inline-flex; align-items: center; gap: 8px; padding: 0 4px; }
.pagination-label,
.pagination-text,
.pagination-of { font-size: 12px !important; letter-spacing: 0.08em; text-transform: uppercase; color: #8F989E !important; font-weight: 600; }
.pagination-number { color: #8BE9FD !important; font-weight: 600; }
.pagination-input {
  width: 52px !important; height: 34px !important;
  background: rgba(0, 0, 0, 0.4) !important;
  color: #8BE9FD !important;
  border: 1px solid rgba(139, 233, 253, 0.3) !important;
  border-radius: 8px !important;
  text-align: center;
  font-size: 14px !important;
  font-weight: 600;
}
.pagination-input:focus { border-color: #8BE9FD !important; box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.12); }

/* ── Grid + cards (mirror lists) ────────────────────────────────── */
.movie-grid {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)) !important;
  gap: 16px !important;
}
@media (max-width: 600px) {
  .movie-grid { grid-template-columns: repeat(auto-fill, minmax(115px, 1fr)) !important; gap: 12px !important; }
}
.movie-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: visible;
}
.card-background {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(139, 233, 253, 0.12);
  overflow: hidden;
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}
@media (hover: hover) and (pointer: fine) {
  .movie-card:not(.selection-mode):hover .card-background {
    transform: translateY(-4px);
    border-color: rgba(139, 233, 253, 0.45);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5), 0 0 20px rgba(139, 233, 253, 0.12);
  }
  .movie-card:not(.selection-mode):hover .poster.loaded { transform: scale(1.05); }
}
.card-background > .item-link { display: block; }
.poster-container {
  position: relative;
  aspect-ratio: 2 / 3;
  height: auto !important;
  background: #0a0e12;
  overflow: hidden;
  border-radius: 0;
}
.poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease, opacity 0.4s ease;
}

/* Score badge (mirror .user-rating-badge) */
.user-rating-badge {
  position: absolute;
  top: 8px; left: 8px;
  z-index: 5;
  width: 28px; height: 28px;
  background: rgba(3, 4, 6, 0.85) !important;
  color: #8BE9FD !important;
  border: 2px solid #8BE9FD !important;
  border-radius: 50% !important;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 13px !important;
  cursor: pointer;
  backdrop-filter: blur(4px);
}
.user-rating-badge.has-review { overflow: visible; }
.user-rating-badge .review-indicator {
  position: absolute; top: -3px; right: -3px;
  width: 9px; height: 9px; background: #fff; border-radius: 50%;
  border: 2px solid #03242C;
}

/* Card actions menu (mirror lists) */
.card-actions-menu,
.card-actions-menu.menu-open {
  position: static !important;
  top: auto !important; right: auto !important; bottom: auto !important; left: auto !important;
  width: auto !important; height: auto !important;
}
.dropdown-trigger,
.card-actions-menu.menu-open .dropdown-trigger {
  position: absolute !important; top: 8px !important; right: 8px !important; z-index: 6 !important;
  display: flex; align-items: center; justify-content: center;
  width: 28px; height: 28px;
  background: rgba(3, 4, 6, 0.7);
  border: 1px solid rgba(139, 233, 253, 0.25);
  color: #8BE9FD;
  border-radius: 8px;
  cursor: pointer;
  backdrop-filter: blur(4px);
  opacity: 1;
  transition: opacity 0.2s ease, background 0.2s ease;
}
.dropdown-trigger svg { width: 20px; height: 20px; display: block; flex-shrink: 0; }
.dropdown-trigger:hover { background: rgba(139, 233, 253, 0.18); }
.action-dropdown,
.card-actions-menu.menu-open .action-dropdown {
  position: absolute !important;
  top: 42px !important; left: 8px !important; right: 8px !important; bottom: auto !important;
  width: auto !important; height: auto !important; margin: 0 !important;
  display: block !important;
  z-index: 20;
  background: rgba(3, 4, 6, 0.95) !important;
  border: 1px solid rgba(139, 233, 253, 0.25) !important;
  border-radius: 12px !important;
  padding: 5px !important;
  backdrop-filter: blur(16px);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
  overflow: hidden;
}
.action-dropdown .dropdown-item,
.card-actions-menu.menu-open .dropdown-item {
  display: flex; align-items: center; justify-content: flex-start !important; gap: 8px;
  width: auto !important;
  padding: 9px 11px !important;
  border: none !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  color: #cfd6dc !important;
  background: transparent;
  cursor: pointer;
  transition: all 0.15s ease;
}
.action-dropdown .dropdown-item svg { flex-shrink: 0; }
.action-dropdown .dropdown-item:hover,
.card-actions-menu.menu-open .dropdown-item:hover { background: rgba(139, 233, 253, 0.1) !important; color: #fff !important; }
.action-dropdown .dropdown-item.remove-action:hover,
.card-actions-menu.menu-open .dropdown-item.remove-action:hover { background: rgba(255, 95, 95, 0.12) !important; color: #ff9999 !important; }

/* Card info (mirror .card-info — centered, cyan title) */
.movie-info-container {
  display: flex !important;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 3px;
  padding: 10px 8px 12px !important;
}
.movie-info-container .item-link { text-decoration: none; }
.movie-info-container h3 {
  font-size: 13px !important;
  font-weight: 600 !important;
  color: #8BE9FD !important;
  line-height: 1.25;
  margin: 0 !important;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.1em;
  transition: color 0.2s ease;
}
.movie-info-container .item-link:hover h3 { color: #fff !important; }
.year-text { font-size: 12px !important; color: #8F989E !important; margin: 0 !important; font-weight: 500; }
.card__content { width: 100%; }
.card___rating {
  display: flex !important;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
  min-height: 18px;
}
.card___rating .rating-logo { width: 26px !important; height: auto !important; flex-shrink: 0; }
.card___rating .rating-logo.tmdb { width: 22px !important; }
.card___rating .rating-score { font-size: 13px !important; color: #fff !important; font-weight: 700 !important; }
.card___rating .vote-count { font-size: 11px !important; color: #8F989E !important; }

/* ── Modals (mirror .glass-modal + accent line) ─────────────────── */
.modal-overlay {
  position: fixed; inset: 0; z-index: 1000;
  display: flex !important; align-items: center; justify-content: center;
  padding: 20px;
  background: rgba(3, 4, 6, 0.7) !important;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.rating-modal,
.filters-modal {
  position: relative;
  width: 100% !important;
  max-width: 480px !important;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: rgba(3, 4, 6, 0.9) !important;
  background-image:
    radial-gradient(circle at 15% 20%, rgba(31, 84, 103, 0.2), transparent 35%),
    radial-gradient(circle at 85% 80%, rgba(139, 233, 253, 0.08), transparent 30%) !important;
  border: none !important;
  border-radius: 20px !important;
  padding: 30px 26px 24px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(31, 84, 103, 0.5), inset 0 0 24px rgba(139, 233, 253, 0.04) !important;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}
.rating-modal { max-width: 420px !important; }
.rating-modal::before,
.filters-modal::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #8BE9FD, #1F5467, transparent);
  opacity: 0.8;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  z-index: 2;
}
.modal-header {
  display: block !important;
  border: none !important;
  padding: 0 !important;
  margin: 0 0 18px !important;
  background: none !important;
}
.modal-header h3 {
  font-size: 21px !important;
  font-weight: 800 !important;
  color: #fff !important;
  margin: 0 !important;
  letter-spacing: -0.3px;
  text-shadow: 0 0 20px rgba(139, 233, 253, 0.25);
  padding-right: 34px;
}
.close-btn {
  position: absolute;
  top: 14px; right: 14px;
  width: 36px !important; height: 36px !important;
  border-radius: 9px !important;
  background: rgba(255, 255, 255, 0.08) !important;
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  color: #e6ebf0 !important;
  display: flex !important; align-items: center; justify-content: center;
  font-size: 22px !important; line-height: 1;
  cursor: pointer;
  z-index: 5;
}
.close-btn:hover { background: rgba(255, 95, 95, 0.18) !important; border-color: rgba(255, 95, 95, 0.5) !important; color: #ff7e7e !important; }

/* Rating modal internals */
.rating-content { padding: 0 !important; }
.rating-selector { margin: 0 !important; }
.rating-numbers {
  display: grid !important;
  grid-template-columns: repeat(10, 1fr) !important;
  gap: 6px !important;
  margin-bottom: 16px !important;
}
.rating-btn {
  aspect-ratio: 1;
  background: rgba(0, 0, 0, 0.35) !important;
  border: 1px solid rgba(139, 233, 253, 0.2) !important;
  color: #cfd6dc !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.12s ease;
}
.rating-btn:hover { border-color: #8BE9FD !important; }
.rating-btn.rating-btn-active { background: linear-gradient(135deg, #1F5467, #8BE9FD) !important; color: #03242C !important; border-color: #8BE9FD !important; }
.review-section { position: relative; margin-bottom: 16px !important; }
.review-textarea {
  width: 100%;
  background: rgba(0, 0, 0, 0.3) !important;
  border: 1px solid rgba(139, 233, 253, 0.2) !important;
  border-radius: 10px !important;
  padding: 10px 13px !important;
  color: #fff !important;
  font-size: 14px !important;
  resize: vertical;
  min-height: 80px;
  line-height: 1.5;
  box-sizing: border-box;
}
.review-textarea:focus { border-color: rgba(139, 233, 253, 0.6) !important; box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.12); background: rgba(0, 0, 0, 0.4) !important; outline: none; }
.review-textarea:disabled { opacity: 0.5; cursor: not-allowed; }
.char-count { text-align: right; font-size: 11px !important; color: #6b7480 !important; margin-top: 5px !important; }

/* Rating modal actions (mirror .modal-actions + btn-primary/btn-ghost.danger) */
.rating-modal-buttons,
.filter-actions {
  display: flex !important;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px !important;
}
.save-btn,
.apply-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1F5467, #8BE9FD) !important;
  border: 1px solid rgba(139, 233, 253, 0.5) !important;
  color: #03242C !important;
  padding: 10px 24px !important;
  border-radius: 10px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(139, 233, 253, 0.18);
  width: auto !important;
}
.save-btn:hover:not(:disabled),
.apply-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(139, 233, 253, 0.28); }
.save-btn:disabled { opacity: 0.45 !important; cursor: not-allowed; transform: none; box-shadow: none; }
.remove-rating-btn,
.clear-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  background: transparent !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  color: #a0aab2 !important;
  padding: 10px 22px !important;
  border-radius: 10px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  cursor: pointer;
  width: auto !important;
}
.clear-btn:hover { background: rgba(255, 255, 255, 0.05) !important; color: #fff !important; }
.remove-rating-btn { border-color: rgba(255, 95, 95, 0.35) !important; color: #ff9999 !important; }
.remove-rating-btn:hover { background: rgba(255, 95, 95, 0.1) !important; border-color: rgba(255, 95, 95, 0.55) !important; }

/* Filters modal internals */
.filters-content { display: block !important; padding: 0 !important; }
.filter-group { margin-bottom: 16px !important; }
.filter-label {
  display: block !important;
  color: #e0e6ed !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  margin-bottom: 8px !important;
  letter-spacing: 0.2px;
}
.filter-input,
.year-input {
  width: 100%;
  background: rgba(0, 0, 0, 0.3) !important;
  border: 1px solid rgba(139, 233, 253, 0.2) !important;
  border-radius: 10px !important;
  padding: 10px 13px !important;
  color: #fff !important;
  font-size: 14px !important;
  box-sizing: border-box;
  outline: none;
}
.filter-input:focus,
.year-input:focus { border-color: rgba(139, 233, 253, 0.6) !important; box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.12); background: rgba(0, 0, 0, 0.4) !important; }
.filter-input { appearance: auto; cursor: pointer; }
.filter-input option { background: #03242C; color: #fff; }
.custom-select { position: relative; cursor: pointer; user-select: none; }
.select-display {
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: rgba(0, 0, 0, 0.3) !important;
  border: 1px solid rgba(139, 233, 253, 0.2) !important;
  border-radius: 10px !important;
  padding: 10px 13px !important;
  color: #fff !important;
  font-size: 14px !important;
}
.select-display svg { transition: transform 0.2s ease; flex-shrink: 0; color: #8BE9FD; }
.select-display svg.rotate-180 { transform: rotate(180deg); }
.select-display:hover { border-color: rgba(139, 233, 253, 0.4) !important; }
.dropdown-options {
  position: absolute;
  top: calc(100% + 5px);
  left: 0; right: 0;
  z-index: 30;
  max-height: 240px;
  overflow-y: auto;
  background: rgba(3, 4, 6, 0.96) !important;
  border: 1px solid rgba(139, 233, 253, 0.25) !important;
  border-radius: 12px !important;
  padding: 5px !important;
  backdrop-filter: blur(16px);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
}
.dropdown-option {
  padding: 9px 12px !important;
  border-radius: 8px !important;
  font-size: 14px !important;
  color: #cfd6dc !important;
  cursor: pointer;
  transition: all 0.15s ease;
}
.dropdown-option:hover { background: rgba(139, 233, 253, 0.1) !important; color: #fff !important; }
.dropdown-option.selected { background: rgba(139, 233, 253, 0.14) !important; color: #8BE9FD !important; font-weight: 600; }
.year-inputs { display: flex !important; align-items: center; gap: 10px; }
.year-separator { color: #8F989E !important; font-weight: 600; }
.quick-year-options { display: flex !important; flex-wrap: wrap; gap: 8px; margin-top: 10px !important; }
.year-quick-btn {
  background: rgba(0, 0, 0, 0.3) !important;
  border: 1px solid rgba(139, 233, 253, 0.18) !important;
  color: #cfd6dc !important;
  border-radius: 999px !important;
  padding: 5px 13px !important;
  font-size: 12px !important;
  font-weight: 500;
  cursor: pointer;
}
.year-quick-btn:hover { background: rgba(139, 233, 253, 0.12) !important; border-color: #8BE9FD !important; color: #8BE9FD !important; }

/* ── AI selection banner (glass, cyan) ──────────────────────────── */
.ai-selection-banner {
  background: rgba(3, 4, 6, 0.75) !important;
  border: 1px solid rgba(139, 233, 253, 0.22) !important;
  border-radius: 12px !important;
  backdrop-filter: blur(10px);
  margin-bottom: 16px !important;
}
.selection-info { color: #cfd6dc !important; }
.limit-text { color: #8F989E !important; }
.banner-btn {
  border-radius: 10px !important;
  font-weight: 600;
}
.banner-btn.send-btn {
  background: linear-gradient(135deg, #1F5467, #8BE9FD) !important;
  border: 1px solid rgba(139, 233, 253, 0.5) !important;
  color: #03242C !important;
}
.banner-btn.send-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(139, 233, 253, 0.28); }
.banner-btn.send-btn:disabled { opacity: 0.45 !important; }
.banner-btn.cancel-btn {
  background: transparent !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  color: #a0aab2 !important;
}
.banner-btn.cancel-btn:hover { background: rgba(255, 255, 255, 0.05) !important; color: #fff !important; }

/* ── Undo / added banners (mirror .undo-banner) ─────────────────── */
.undo-banner,
.added-banner {
  position: relative;
  max-width: 560px;
  margin: 0 auto 20px !important;
  padding: 12px 20px !important;
  background: rgba(3, 4, 6, 0.75) !important;
  border: 1px solid rgba(139, 233, 253, 0.22) !important;
  border-radius: 12px !important;
  overflow: hidden;
  color: #cfd6dc !important;
  backdrop-filter: blur(10px);
}
.undo-btn {
  background: transparent !important;
  border: 1px solid rgba(139, 233, 253, 0.4) !important;
  color: #8BE9FD !important;
  border-radius: 999px !important;
  padding: 5px 16px !important;
  font-weight: 600;
  cursor: pointer;
}
.undo-btn:hover { background: rgba(139, 233, 253, 0.12) !important; border-color: #8BE9FD !important; }
.timer-line { background: linear-gradient(90deg, #1F5467, #8BE9FD) !important; }

/* ── Selection mode (AI multi-select) ───────────────────────────── */
.movie-card.selected .card-background { border-color: #8BE9FD !important; }
.checkmark { border-color: rgba(139, 233, 253, 0.5) !important; }
.movie-card.selected .checkmark {
  background: linear-gradient(135deg, #1F5467, #8BE9FD) !important;
  border-color: #8BE9FD !important;
}

/* ── Empty / no-results states (mirror .state-card) ─────────────── */
.empty-state-container,
.no-results-state {
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  min-height: 360px;
  padding: 48px 24px !important;
  background: rgba(3, 4, 6, 0.6) !important;
  border: 1px solid rgba(139, 233, 253, 0.16) !important;
  border-radius: 18px !important;
  backdrop-filter: blur(12px);
}
.empty-state-icon,
.no-results-icon { width: 72px !important; height: 72px !important; opacity: 0.5; margin-bottom: 14px !important; }
.empty-state-container h3,
.no-results-state h3 { color: #fff !important; font-size: 18px !important; font-weight: 700 !important; margin: 0 !important; }
.empty-state-container p,
.no-results-state p { color: #a0aab2 !important; font-size: 14px !important; font-weight: 300; margin: 4px 0 !important; }
.no-results-state .suggestion { opacity: 0.8; }
.empty-state-link {
  color: #8BE9FD !important;
  font-weight: 600;
  text-decoration: none;
}
.empty-state-link:hover { text-decoration: underline; }
.refine-filters-btn {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1F5467, #8BE9FD) !important;
  border: 1px solid rgba(139, 233, 253, 0.5) !important;
  color: #03242C !important;
  padding: 11px 28px !important;
  border-radius: 10px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  cursor: pointer;
  margin-top: 14px !important;
  box-shadow: 0 4px 16px rgba(139, 233, 253, 0.18);
}
.refine-filters-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 22px rgba(139, 233, 253, 0.28); }
/* ==== WL-GLASS-END ==== */
</style>
