<template>
  <div
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    @wheel="handleWheel">
    <div
      v-if="isHomepage && autoAdvanceEnabled && items && items.length > 1"
      :class="$style.autoAdvanceBar"
      :style="{ '--auto-advance-duration': `${autoAdvanceDurationMs}ms` }">
      <div :class="$style.autoAdvanceBarTrack">
        <div
          v-if="isHomepageContentReady"
          :key="`auto-advance-fill-${currentIndex}`"
          :class="[$style.autoAdvanceBarFill, { [$style.autoAdvanceBarFillPaused]: autoAdvancePaused }]"></div>
      </div>
      <button
        type="button"
        :class="$style.autoAdvanceToggle"
        :aria-label="autoAdvancePaused ? 'Resume auto-advance' : 'Pause auto-advance'"
        :title="autoAdvancePaused ? 'Resume' : 'Pause'"
        @click="toggleAutoAdvance">
        <!-- Pause icon -->
        <svg v-if="!autoAdvancePaused" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="12" height="12"><rect x="4" y="3" width="4" height="14" rx="1" fill="#fff" /><rect x="12" y="3" width="4" height="14" rx="1" fill="#fff" /></svg>
        <!-- Play icon -->
        <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="12" height="12"><polygon points="5,3 17,10 5,17" fill="#fff" /></svg>
      </button>
    </div>
    <div :class="[$style.hero, { [$style.heroHomepage]: isHomepage }]">

      <div v-if="isHomepage && !isHomepageContentReady" class="unified-homepage-loader">
        <Loader :size="70" />
      </div>
      
      <div v-else-if="!isHomepage && isLoading" class="hero-loader">
        <Loader :size="60" />
      </div>
      
      <div v-if="isHomepage" :class="$style.ledgerBadgeGroup">
        <button type="button" :class="[$style.noirBadgeImg, $style.ledgerBadgeBtn]" title="Ledger" aria-label="Ledger" @click.stop="showLedgerModal = true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" :class="$style.noirBadgeImgEl" aria-hidden="true">
            <rect :class="$style.ledgerHit" x="0" y="150" width="210" height="208" fill="transparent" />
            <g transform="translate(-14.7 173) scale(6.75)" fill="none" stroke="#fff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l4 2" />
            </g>
          </svg>
        </button>
      </div>
      <HeroLedgerModal v-if="showLedgerModal" @close="showLedgerModal = false" />
      <div :class="$style.backdrop" @click="handleBackdropClick">
        <div>
          <div v-if="isHomepage || isNoirTitle" :class="$style.noirBadgeGroup">
            <nuxt-link to="/noir" :class="$style.noirBadgeImg" title="N.O.I.R">
              <img src="/ui/noir-selection-500x500-v3.webp" alt="N.O.I.R" :class="$style.noirBadgeImgEl" />
            </nuxt-link>
          </div>
          <NoirModal v-if="showNoirModal" @close="showNoirModal = false" />
          <button
            v-if="trailer && !isLoading"
            :class="$style.play"
            type="button"
            aria-label="Play Trailer"
            @click="openModal">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path fill="#8BE9FD" stroke="#8BE9FD" stroke-width="2" stroke-linejoin="round" d="M2 2.5 14 9 2 15.5Z"/></svg>
          </button>

          <img
            v-if="backdrop"
            :key="heroItem.id"
            ref="backdropRef"
            :src="backdrop"
            loading="eager"
            fetchpriority="high"
            decoding="async"
            :class="$style.image"
            :alt="name"
            :style="{ 
              opacity: isHomepage ? (isHomepageContentReady ? 1 : 0) : (isLoading ? 0 : 1), 
              transition: 'opacity 0.4s ease' 
            }"
            @load="onBackdropLoaded"
            @error="onBackdropLoaded">
          <img
            v-else
            :key="'no-backdrop-' + heroItem.id"
            src="/placeholders/no-data.webp"
            loading="eager"
            :class="$style.image"
            alt="No Data"
            :style="{ opacity: isLoading ? 0 : 1, transition: 'opacity 0.5s ease' }"
            @load="onBackdropLoaded"
            @error="onBackdropLoaded">



            <div v-if="items && items.length > 1" class="nav-arrows">
                <button
                class="arrow-nav left"
                aria-label="Previous"
                type="button"
                @click.stop="prevItem">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"><path fill="none" stroke="#8BE9FD" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="10" d="M17.9 23.2L6.1 12 17.9.8"/></svg>
                </button>
                <button
                class="arrow-nav right"
                aria-label="Next"
                type="button"
                @click.stop="nextItem">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"><path fill="none" stroke="#8BE9FD" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="10" d="M6.1 23.2L17.9 12 6.1.8"/></svg>
                </button>
            </div>
        </div>
      </div>

      <div :class="$style.pane" :style="{ 
        opacity: isHomepage && !isHomepageContentReady ? 0 : 1,
        visibility: isHomepage && !isHomepageContentReady ? 'hidden' : 'visible',
        transition: 'opacity 0.4s ease, visibility 0s linear' + (isHomepage && !isHomepageContentReady ? ' 0s' : ' 0.4s')
      }">
        <transition
          appear
          name="hero">
          <div>
            <h1 :class="[$style.name, { [$style.nameHomepage]: isHomepage }, $style.hoverableName]">
              <template v-if="isSingle">
                {{ name }}
              </template>

              <template v-else>
                <nuxt-link :to="{ name: `${type}-id`, params: { id: heroItem.id } }">
                  {{ name }}
                </nuxt-link>
              </template>
                <AwardsButton v-if="heroAwards.length > 0" :label="awardsLabel" @open="openAwardsModal" />
                <AwardsModal v-if="showAwardsModal" :title="name" :groups="heroAwards" @close="closeAwardsModal" />
            </h1>

            <div :class="$style.meta">
              <div
                v-if="stars || item.vote_count"
                :class="$style.rating">
                <div
                  v-if="stars"
                  :class="$style.stars">
                  <div :style="{ width: `${stars}%` }" />
                </div>

                <div v-if="heroItem.rating_source === 'imdb' && heroItem.imdb_rating" :class="$style.ratingText">
                  <span :class="$style.ratingScore">{{ heroItem.imdb_rating.toFixed(1) }}<span :class="$style.ratingOutOf">/10</span></span>
                  <span :class="$style.ratingVotes">{{ (heroItem.imdb_votes || 0).toLocaleString('en-US') }} votes</span>
                  <span :class="$style.ratingSource">IMDb</span>
                </div>
                <div v-else-if="heroItem.vote_average" :class="$style.ratingText">
                  <span :class="$style.ratingScore">{{ heroItem.vote_average.toFixed(1) }}<span :class="$style.ratingOutOf">/10</span></span>
                  <span :class="$style.ratingVotes">{{ (heroItem.vote_count || 0).toLocaleString('en-US') }} reviews</span>
                  <span :class="$style.ratingSource">TMDB</span>
                </div>
              </div>

              <div :class="$style.info">

                <span v-if="heroItem.number_of_seasons">Season {{ heroItem.number_of_seasons }}</span>
                <span v-if="yearStart">{{ yearStart }}</span>
                <span v-if="heroItem.runtime">{{ formatRuntime(heroItem.runtime) }}</span>
                <span v-if="cert">Cert. {{ cert }}</span>
                <div v-if="relatedArticles.length > 0" :class="$style.newsCapsule" v-click-outside="closeArticlesPanel">
                  <button
                    type="button"
                    :class="[$style.newsCapsuleTrigger, { [$style.newsCapsuleTriggerOpen]: showArticlesPanel }]"
                    :aria-expanded="showArticlesPanel ? 'true' : 'false'"
                    :aria-label="articlesCapsuleLabel"
                    @click.stop="toggleArticlesPanel">
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8Z"/></svg>
                    <span>{{ articlesCapsuleLabel }}</span>
                    <svg :class="[$style.newsCapsuleChevron, { [$style.newsCapsuleChevronOpen]: showArticlesPanel }]" xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>

                  <transition name="hero-news-panel">
                    <div v-if="showArticlesPanel" :class="$style.newsPanel" @wheel.stop>
                      <a
                        v-for="article in relatedArticles"
                        :key="articleHref(article)"
                        :href="articleHref(article)"
                        target="_blank"
                        rel="noopener noreferrer"
                        :class="$style.newsPanelItem">
                        <span :class="$style.newsPanelAside">
                          <span :class="$style.newsPanelThumb">
                            <img
                              v-if="article.image_url"
                              :src="article.image_url"
                              :alt="articleTitle(article)"
                              loading="lazy"
                              decoding="async">
                          </span>
                          <span v-if="article.published_at" :class="$style.newsPanelDate">{{ formatArticleDate(article.published_at) }}</span>
                        </span>
                        <span :class="$style.newsPanelBody">
                          <span :class="$style.newsPanelTitle">{{ articleTitle(article) }}</span>
                          <span v-if="articleHook(article)" :class="$style.newsPanelHook">{{ articleHook(article) }}</span>
                          <span :class="$style.newsPanelFoot">
                            <span v-if="articleSource(article)" :class="[$style.newsPanelSource, { [$style.newsPanelSourceExternal]: article.is_internal === false }]">
                              <span :class="$style.newsPanelSourceName">{{ articleSource(article) }}</span>
                              <svg v-if="article.is_internal === false" xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>
                            </span>
                            <span v-if="article.requires_auth" :class="$style.newsPanelLock">
                              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                              Members only
                            </span>
                            <span :class="$style.newsPanelRead">
                              Read
                            </span>
                          </span>
                        </span>
                      </a>
                    </div>
                  </transition>
                </div>
              </div>
            </div>

            <button v-if="hasTrackedProgress" :class="$style.trackInfoPill" @click="handleTrackingPillClick">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-loader-circle"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
               <span>{{ trackingInfoText }}</span>
            </button>

            <div :class="$style.desc">
              {{ truncate(heroItem.overview || MANUAL_OVERVIEWS[heroItem.id] || '', 200) }}
            </div>

            <div v-if="activeFestivals.length > 0" :class="$style.festivalBadgeContainer">
                <template v-for="festival in activeFestivals" :key="festival.name">
                    <nuxt-link v-if="festival.isSimple" :to="festival.link" :class="$style.festivalBadgeLink">
                        <component :is="festival.component" v-bind="festival.props || {}" />
                    </nuxt-link>
                </template>
            </div>

            <div :class="[$style.buttonContainer, { 'no-transition': isHomepage && !isHomepageContentReady }]">
              <transition-group name="fade">

              
              <button
                v-if="trailer"
                class="button button--icon"
                :class="$style.actionButton"
                type="button"
                @click="openModal"
                key="watch-trailer-btn">
                <span class="icon"><svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 22v-20l18 10-18 10z" fill="currentColor" stroke="none"/></svg></span>
                <span class="txt">Watch Trailer</span>
              </button>
              </transition-group>

              <div class="add-to-list-wrapper" v-click-outside="closeAddListMenu" style="position: relative;">
                <button
                  v-if="hasAccessToken"
                  class="button button--icon" 
                  type="button"
                  :class="{ [$style.actionButton]: true, [$style.favoritesFilled]: isInAnyList || showAddListMenu }"
                  @click.stop="toggleAddListMenu">
                  <span class="icon">
                    <svg v-if="!isInAnyList" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </span>
                  <span class="txt">{{ isInAnyList ? 'Saved' : 'Add to...' }}</span>
                </button>

                <transition name="fade">
                  <div v-if="showAddListMenu" class="add-list-menu" @wheel.stop @touchstart.stop @touchend.stop>
                    <ListSearch v-model="listQuery" class="menu-header">Save to</ListSearch>
                    
                    <template v-if="textMatches('Watchlist', listQuery)">
                      <button class="menu-option" @click.stop.prevent="handleToggleFavorite">
                        <div class="checkbox">
                          <svg v-if="membership.inWatchlist || isFavorite" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <span>Watchlist</span>
                      </button>

                      <div class="divider"></div>
                    </template>
                    
                    <div v-if="visibleLists.length > 0" class="list-scroll-area">
                       <div v-for="list in visibleLists" :key="list.id">
                           <button 
                              class="menu-option"
                              @click="toggleListMembership(list)">
                              <div class="checkbox">
                                <svg v-if="membership.lists.some(l => l.id === list.id)" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8BE9FD" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                              </div>
                              <span class="list-name">{{ list.name }}</span>
                           </button>
                       </div>
                       <div class="divider"></div>
                    </div>
                    <p v-else-if="listQuery && !textMatches('Watchlist', listQuery)" class="no-lists-match" role="status">No lists match “{{ listQuery.trim() }}”</p>

                    <button class="menu-option create-new" @click="openCreateListModal">
                      <span class="plus">+</span> Create New List
                    </button>
                  </div>
                </transition>
              </div>
              
              <button
                v-if="hasAccessToken"
                class="button button--icon"
                :class="$style.actionButton"
                type="button"
                @click="hasUserRating ? showRatingDetails() : openRatingModal()"
                style="overflow: hidden; position: relative;">
                <span class="icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none">
                    <path
                      d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                      :fill="hasUserRating ? '#8BE9FD' : 'currentColor'"
                    />
                  </svg>
                </span>
                <span class="txt">{{ hasUserRating ? userRatingForDb : 'Rate' }}</span>
              </button>


              <button
                class="button button--icon"
                :class="$style.shareButton"
                type="button"
                @click="openShareModal">
                <span class="icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none">
                    <path
                      d="M18 16.08c-.76 0-1.44.3-1.96.77l-7.12-4.21c.05-.25.08-.51.08-.78s-.03-.53-.08-.78l7.12-4.21c.53.48 1.22.77 1.96.77 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .27.03.53.08.78l-7.12 4.21c-.53-.48-1.22-.77-1.96-.77-1.66 0-3 1.34-3 3s1.34 3 3 3c.74 0 1.43-.29 1.96-.77l7.12 4.21c-.05.25-.08.51-.08.78 0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </transition>
      </div>
    </div>

      <div v-if="shareModalVisible" class="modal-overlay">
        <div class="share-modal-content">
          <div class="share-modal-header">
            <h2>Share This Content</h2>
            <button class="close-button" @click="closeShareModal" type="button" aria-label="Close">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          
          <div class="share-url-container">
            <label for="share-url" class="share-label">Link</label>
            <div class="share-url-field">
              <input id="share-url" type="text" :value="shareUrl" readonly class="share-url-input">
              <div class="copy-button-container">
                <button @click="copyToClipboard" type="button" class="copy-button" aria-label="Copy to clipboard">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"></path>
                  </svg>
                </button>
                <span v-if="copySuccess" class="copy-success">Copied!</span>
              </div>
            </div>
          </div>
          
          <div class="share-field-container">
            <label for="share-title" class="share-label">Title</label>
            <input id="share-title" type="text" v-model="customTitle" class="share-input">
          </div>
          
          <div class="share-field-container">
            <label for="share-message" class="share-label">Message</label>
            <textarea id="share-message" v-model="customMessage" class="share-textarea"></textarea>
          </div>
          
          <div class="share-buttons-container">
            <label class="share-label">Share On</label>
            <div class="share-buttons">
              <button @click="shareTo('whatsapp')" class="share-icon-button" aria-label="Share on WhatsApp" title="WhatsApp">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </button>
              
              <button @click="shareTo('telegram')" class="share-icon-button" aria-label="Share on Telegram" title="Telegram">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
              </button>
              
              <button @click="shareTo('twitter')" class="share-icon-button" aria-label="Share on Twitter" title="Twitter">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </button>
              
              <button @click="shareTo('email')" class="share-icon-button" aria-label="Share via Email" title="Email">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67z"/>
                  <path d="M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

    <div v-if="ratingModalVisible" :class="$style.rateOverlay" @click.self="closeRatingModal">
      <div :class="$style.rateModal" role="dialog" aria-modal="true" aria-labelledby="hero-rate-title">
        <button type="button" :class="$style.rateClose" @click="closeRatingModal" aria-label="Close">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18 18 6M6 6l12 12"/></svg>
        </button>

        <h3 :class="$style.rateTitle" id="hero-rate-title">Rate &lsquo;{{ nameForDb }}&rsquo;</h3>

        <div :class="$style.rateScore">
          <span :class="$style.rateScoreValue">{{ hoverRating || selectedRating || '–' }}</span>
          <span :class="$style.rateScoreLabel">{{ (hoverRating || selectedRating) ? 'out of 10' : 'Pick a score' }}</span>
        </div>

        <div :class="$style.rateNumbers">
          <button
            v-for="n in 10"
            :key="n"
            type="button"
            @click="setRating(n)"
            @mouseover="previewRating(n)"
            @mouseout="resetPreview()"
            :class="[$style.rateBtn, { [$style.rateBtnActive]: n <= (hoverRating || selectedRating) }]">
            {{ n }}
          </button>
        </div>

        <div v-if="type === 'movie'" :class="$style.pgSection">
          <div :class="$style.pgLabel">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Viewing progress
          </div>

          <div :class="$style.pgRow">
            <div :class="$style.pgDial">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <linearGradient id="heroRateRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#8BE9FD"/>
                    <stop offset="100%" stop-color="#1F5467"/>
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(139,233,253,0.12)" stroke-width="8"/>
                <circle
                  cx="60" cy="60" r="52" fill="none" stroke="url(#heroRateRing)" stroke-width="8" stroke-linecap="round"
                  :stroke-dasharray="2 * Math.PI * 52"
                  :stroke-dashoffset="2 * Math.PI * 52 * (1 - progressPercentage / 100)"
                  :class="$style.pgRing" />
              </svg>
              <span :class="$style.pgPct">{{ progressPercentage }}<em>%</em></span>
            </div>

            <div :class="$style.pgControls">
              <input
                v-if="heroItem.runtime"
                type="range"
                :class="$style.pgSlider"
                min="0"
                :max="heroItem.runtime"
                step="1"
                v-model.number="watchedMinutes"
                aria-label="Minutes watched" />
              <input v-else type="range" :class="$style.pgSlider" min="0" max="100" step="1" v-model.number="progressPercentage" aria-label="Percent watched" />

              <div v-if="heroItem.runtime" :class="$style.pgTimes">
                <div :class="$style.pgTime">
                  <span :class="$style.pgTimeLabel">Watched</span>
                  <span :class="$style.pgEntry">
                    <input type="number" min="0" :max="Math.floor(heroItem.runtime / 60)" v-model.number="watchedHours" aria-label="Hours watched" />
                    <em>h</em>
                    <input type="number" min="0" max="59" v-model.number="watchedMins" aria-label="Minutes watched" />
                    <em>m</em>
                  </span>
                </div>
                <div :class="[$style.pgTime, $style.pgTimeRight]">
                  <span :class="$style.pgTimeLabel">Remaining</span>
                  <span :class="$style.pgTimeValue">{{ progressRemaining }}</span>
                </div>
              </div>
              <p v-else :class="$style.pgNoDuration">Duration not available</p>
            </div>
          </div>
        </div>

        <WatchedOn v-if="selectedRating > 0" v-model="watchedOn" />

        <div :class="$style.rateReview">
          <textarea
            v-model="userReview"
            :placeholder="selectedRating > 0 ? 'Add an optional review…' : 'Select a rating first'"
            :class="$style.rateTextarea"
            maxlength="2000"></textarea>
          <div :class="$style.rateCharCount">{{ userReview.length }}/2000</div>
        </div>

        <div :class="$style.rateActions">
          <button v-if="hasUserRating" type="button" @click="removeRating" :class="[$style.rateGhost, $style.rateDanger]">Remove rating</button>
          <button type="button" @click="saveRatingAndReview" :class="$style.ratePrimary">Save</button>
        </div>
      </div>
    </div>









  </div>
</template>

<script>
import { name, stars, yearStart, yearEnd, cert, backdrop, poster, trailer, id, genres, type, runtime } from '~/mixins/Details';
import { mapItemToDbPayload } from '~/utils/itemMapper';
import { textMatches } from '~/utils/textFilter';
import ListSearch from '~/components/global/ListSearch.vue';
import WatchedOn from '~/components/global/WatchedOn.vue';
import { FIRST_PARTY_SOURCE } from '~/utils/newsSources';
import Filters from '~/mixins/Filters';
import Modal from '~/components/Modal';
import Loader from '~/components/Loader.vue';
import SundanceBadge from '~/components/festival/SundanceBadge.vue';
import SlamdanceBadge from '~/components/festival/SlamdanceBadge.vue';
import TribecaBadge from '~/components/festival/TribecaBadge.vue';
import BerlinaleBadge from '~/components/festival/BerlinaleBadge.vue';
import RotterdamBadge from '~/components/festival/RotterdamBadge.vue';
import SxswBadge from '~/components/festival/SxswBadge.vue';
import RomfordBadge from '~/components/festival/RomfordBadge.vue';
import BifffBadge from '~/components/festival/BifffBadge.vue';
import BaficiBadge from '~/components/festival/BaficiBadge.vue';
import CuffBadge from '~/components/festival/CuffBadge.vue';
import CannesBadge from '~/components/festival/CannesBadge.vue';
import CannesCriticsChoiceBadge from '~/components/festival/CannesCriticsChoiceBadge.vue';
import CannesQuinzaineBadge from '~/components/festival/CannesQuinzaineBadge.vue';
import CannesAcidBadge from '~/components/festival/CannesAcidBadge.vue';
import KviffBadge from '~/components/festival/KviffBadge.vue';
import FantasiaBadge from '~/components/festival/FantasiaBadge.vue';
import FrightfestBadge from '~/components/festival/FrightfestBadge.vue';
import VeniceBadge from '~/components/festival/VeniceBadge.vue';
import TiffBadge from '~/components/festival/TiffBadge.vue';
import LocarnoBadge from '~/components/festival/LocarnoBadge.vue';
import BifanBadge from '~/components/festival/BifanBadge.vue';
import BiffBadge from '~/components/festival/BiffBadge.vue';
import ThessalonikiBadge from '~/components/festival/ThessalonikiBadge.vue';
import CairoBadge from '~/components/festival/CairoBadge.vue';
import BarsBadge from '~/components/festival/BarsBadge.vue';
import JaffBadge from '~/components/festival/JaffBadge.vue';
import BfiBadge from '~/components/festival/BfiBadge.vue';
import SitgesBadge from '~/components/festival/SitgesBadge.vue';
import TallinnBadge from '~/components/festival/TallinnBadge.vue';
import MardelplataBadge from '~/components/festival/MardelplataBadge.vue';
import { MANUAL_FESTIVAL_BADGES, MANUAL_OVERVIEWS } from '~/utils/constants';
import { isLiteMode } from '~/utils/liteMode';
import { getHeroEnrichment, getNoirEnrichment } from '~/utils/api';
import NoirModal from '~/components/NoirModal.vue';
import HeroLedgerModal from '~/components/HeroLedgerModal.vue';
import AwardsModal from '~/components/AwardsModal.vue';
import AwardsButton from '~/components/AwardsButton.vue';
import { loadTitleAwards, awardsSummary } from '~/utils/awards';

const AUTO_ADVANCE_DURATION_MS = 15000;
const SEASON_LABEL_LIMIT = 3;

// Festival membership per tmdb_id, shared across every Hero instance for the
// session. Badges don't change mid-visit, so cycling the homepage carousel
// (or revisiting a title) never refetches.
const FESTIVAL_STATUS_CACHE = new Map();

// Maps a `{ slug: { title, section } }` membership object — embedded in hero
// items by /api/hero, prefetched by the page (festival-status prop), or
// fetched from /api/festival/status — onto the per-festival fields that
// activeFestivals reads. Pure so data() can call it: badges render during
// SSR alongside the rest of the hero, with no pop-in and no client request.
function mapFestivalsToFields(festivals, itemId, itemName) {
  const f = festivals || {};
  const fields = {
    sundanceFilm: f.sundance || null,
    slamdanceFilm: f.slamdance || null,
    tribecaFilm: f.tribeca || null,
    berlinaleFilm: f.berlinale || null,
    rotterdamFilm: f.rotterdam || null,
    sxswFilm: f.sxsw || null,
    romfordFilm: f.romford || null,
    bifffFilm: f.bifff || null,
    baficiFilm: f.bafici || null,
    cuffFilm: f.cuff || null,
    kviffFilm: f.kviff || null,
    fantasiaFilm: f.fantasia || null,
    frightfestFilm: f.frightfest || null,
    veniceFilm: f.venice || null,
    tiffFilm: f.tiff || null,
    locarnoFilm: f.locarno || null,
    bifanFilm: f.bifan || null,
    biffFilm: f.biff || null,
    thessalonikiFilm: f.thessaloniki || null,
    cairoFilm: f.cairo || null,
    barsFilm: f.bars || null,
    jaffFilm: f.jaff || null,
    bfiFilm: f.bfi || null,
    sitgesFilm: f.sitges || null,
    tallinnFilm: f.tallinn || null,
    mardelplataFilm: f.mardelplata || null,
    cannesFilm: null,
    cannesCriticsChoiceFilm: null,
    cannesQuinzaineFilm: null,
    cannesAcidFilm: null,
  };

  if (f.cannes) {
    const sectionUp = String(f.cannes.section || '').toUpperCase();
    if (sectionUp.includes('CRITICS')) {
      fields.cannesCriticsChoiceFilm = f.cannes;
    } else if (sectionUp.includes('QUINZAINE') || sectionUp.includes('DIRECTORS') || sectionUp.includes('FORTNIGHT')) {
      fields.cannesQuinzaineFilm = f.cannes;
    } else if (sectionUp.includes('ACID')) {
      fields.cannesAcidFilm = f.cannes;
    } else {
      fields.cannesFilm = f.cannes;
    }
  }

  const manual = itemId != null ? MANUAL_FESTIVAL_BADGES[itemId] : null;
  if (manual) {
    const stub = { title: itemName };
    if (manual.includes('sundance') && !fields.sundanceFilm) fields.sundanceFilm = stub;
    if (manual.includes('slamdance') && !fields.slamdanceFilm) fields.slamdanceFilm = stub;
    if (manual.includes('tribeca') && !fields.tribecaFilm) fields.tribecaFilm = stub;
    if (manual.includes('berlinale') && !fields.berlinaleFilm) fields.berlinaleFilm = stub;
    if (manual.includes('rotterdam') && !fields.rotterdamFilm) fields.rotterdamFilm = stub;
    if (manual.includes('sxsw') && !fields.sxswFilm) fields.sxswFilm = stub;
    if (manual.includes('romford') && !fields.romfordFilm) fields.romfordFilm = stub;
    if (manual.includes('bifff') && !fields.bifffFilm) fields.bifffFilm = stub;
    if (manual.includes('cannes-critics-choice') && !fields.cannesCriticsChoiceFilm) fields.cannesCriticsChoiceFilm = stub;
    if (manual.includes('cannes-quinzaine') && !fields.cannesQuinzaineFilm) fields.cannesQuinzaineFilm = stub;
    if (manual.includes('cannes-acid') && !fields.cannesAcidFilm) fields.cannesAcidFilm = stub;
    if (manual.includes('cannes') && !fields.cannesFilm) fields.cannesFilm = stub;
    if (manual.includes('bafici') && !fields.baficiFilm) fields.baficiFilm = stub;
    if (manual.includes('cuff') && !fields.cuffFilm) fields.cuffFilm = stub;
    if (manual.includes('kviff') && !fields.kviffFilm) fields.kviffFilm = stub;
    if (manual.includes('fantasia') && !fields.fantasiaFilm) fields.fantasiaFilm = stub;
    if (manual.includes('frightfest') && !fields.frightfestFilm) fields.frightfestFilm = stub;
    if (manual.includes('venice') && !fields.veniceFilm) fields.veniceFilm = stub;
    if (manual.includes('tiff') && !fields.tiffFilm) fields.tiffFilm = stub;
    if (manual.includes('locarno') && !fields.locarnoFilm) fields.locarnoFilm = stub;
    if (manual.includes('bifan') && !fields.bifanFilm) fields.bifanFilm = stub;
    if (manual.includes('biff') && !fields.biffFilm) fields.biffFilm = stub;
    if (manual.includes('thessaloniki') && !fields.thessalonikiFilm) fields.thessalonikiFilm = stub;
    if (manual.includes('cairo') && !fields.cairoFilm) fields.cairoFilm = stub;
    if (manual.includes('bars') && !fields.barsFilm) fields.barsFilm = stub;
    if (manual.includes('jaff') && !fields.jaffFilm) fields.jaffFilm = stub;
    if (manual.includes('bfi') && !fields.bfiFilm) fields.bfiFilm = stub;
    if (manual.includes('sitges') && !fields.sitgesFilm) fields.sitgesFilm = stub;
    if (manual.includes('tallinn') && !fields.tallinnFilm) fields.tallinnFilm = stub;
    if (manual.includes('mardelplata') && !fields.mardelplataFilm) fields.mardelplataFilm = stub;
  }

  return fields;
}

export default {
  components: {
    ListSearch,
    WatchedOn,
    Modal,
    Loader,
    SundanceBadge,
    SlamdanceBadge,
    TribecaBadge,
    BerlinaleBadge,
    RotterdamBadge,
    SxswBadge,
    RomfordBadge,
    BifffBadge,
    CannesBadge,
    CannesCriticsChoiceBadge,
    CannesQuinzaineBadge,
    CannesAcidBadge,
    BaficiBadge,
    CuffBadge,
    KviffBadge,
    FantasiaBadge,
    FrightfestBadge,
    VeniceBadge,
    TiffBadge,
    LocarnoBadge,
    BifanBadge,
    BiffBadge,
    ThessalonikiBadge,
    CairoBadge,
    BarsBadge,
    JaffBadge,
    BfiBadge,
    SitgesBadge,
    TallinnBadge,
    MardelplataBadge,
    NoirModal,
    HeroLedgerModal,
    AwardsModal,
    AwardsButton,
  },

  mixins: [
    Filters,
    name,
    stars,
    yearStart,
    yearEnd,
    cert,
    poster,
    backdrop,
    trailer,
    id,
    genres,
    type,
    runtime,
  ],

  props: {
    initialItem: {
      type: Object,
      required: true,
    },
    isHomepage: {
      type: Boolean,
      default: false,
    },
    items: {
      type: Array,
      default: () => [],
    },
    // Festival membership prefetched by the page (same `{ slug: { title,
    // section } }` shape as /api/festival/status). When provided (or when the
    // item itself embeds `festivals`), the Hero renders badges during SSR and
    // never asks the API. null = unknown → fall back to the cached fetch.
    festivalStatus: {
      type: Object,
      default: null,
    },
  },

  data() {
    // Badges known at render time are mapped here so they SSR with the rest
    // of the hero — no post-hydration pop-in, no layout shift.
    const initialFestivalFields = mapFestivalsToFields(
      (this.initialItem && this.initialItem.festivals) != null
        ? this.initialItem.festivals
        : this.festivalStatus,
      this.initialItem && this.initialItem.id,
      this.initialItem && (this.initialItem.title || this.initialItem.name)
    );

    return {
      isLoading: true,
      isSingle: this.initialItem.id === this.$route.params.id,
      copySuccess: false,
      ratingModalVisible: false,
      isFavorite: false,
      hasAccessToken: false,
      userRatingForDb: '-',
      hasUserRating: false,
      selectedRating: 0,
      hoverRating: 0,
      activeTab: 'rating',
      userReview: '',
      watchedOn: undefined,

      nameForDb: null,
      starsForDb: null,
      posterForDb: null,
      yearStartForDb: null,
      yearEndForDb: null,
      idForDb: null,
      genresForDb: null,
      typeForDb: null,
      addedAt: null,

      shareModalVisible: false,
      shareTitle: '',
      

      showAddListMenu: false,
      listQuery: '',
      userLists: [],
      membership: { inWatchlist: false, lists: [] },
      ...initialFestivalFields,
      isFestivalLoading: false,

      showNoirModal: false,
      showLedgerModal: false,
      isNoirTitle: false,
      relatedArticles: [],
      showArticlesPanel: false,
      heroAwards: [],
      showAwardsModal: false,
      currentIndex: 0,
      autoAdvanceEnabled: true,
      autoAdvanceTimer: null,
      autoAdvancePaused: false,
      autoAdvanceStartTime: null,
      autoAdvanceRemainingTime: AUTO_ADVANCE_DURATION_MS,
      autoAdvanceDurationMs: AUTO_ADVANCE_DURATION_MS,
      touchStartX: 0,
      touchEndX: 0,
      lastWheelTime: 0,
      isHomepageContentReady: !this.isHomepage,
      loadingStates: {
        backdrop: true,
        festivalBadge: false,
        
        metadata: true
      },

      // Progress tracking
      watchedMinutes: 0,
      progressPercentageRaw: 0,
      trackedEpisodesCount: 0,
      trackedSeasonData: [],  // [{season_number, tracked, total}]
      lastTrackedSeason: null,
    };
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

  computed: {
    visibleLists() {
      return this.userLists.filter(list => textMatches(list.name, this.listQuery));
    },
    MANUAL_OVERVIEWS() { return MANUAL_OVERVIEWS; },
    heroItem() {
      if (this.items && this.items.length > 0) {
        return this.items[this.currentIndex];
      }
      return this.initialItem;
    },
    tursoBackendUrl() {
      return this.$config.public.tursoBackendUrl;
    },
    item() {
      return this.heroItem;
    },
    type() {
      const t = this.heroItem.type || (this.heroItem.title ? 'movie' : 'tv');
      return t === 'movie' ? 'movie' : 'tv';
    },
    favId() {
      return `${this.type}/${this.id}`;
    },
    shareUrl() {
      return `${window.location.origin}/${this.favId}`;
    },
    isInAnyList() {
        return this.isFavorite || (this.membership.lists && this.membership.lists.length > 0);
    },
    activeFestivals() {
      const festivalConfig = [
        { name: 'sundance', film: this.sundanceFilm, component: 'SundanceBadge', link: `/festival/sundance-${this.sundanceFilm?.year || 2026}`, props: { year: this.sundanceFilm?.year || 2026 }, isSimple: true },
        { name: 'slamdance', film: this.slamdanceFilm, component: 'SlamdanceBadge', link: '/festival/slamdance-2026', isSimple: true },
        { name: 'tribeca', film: this.tribecaFilm, component: 'TribecaBadge', link: '/festival/tribeca-2026', isSimple: true },
        { name: 'berlinale', film: this.berlinaleFilm, component: 'BerlinaleBadge', link: `/festival/berlinale-${this.berlinaleFilm?.year || 2026}`, props: { year: this.berlinaleFilm?.year || 2026 }, isSimple: true },
        { name: 'rotterdam', film: this.rotterdamFilm, component: 'RotterdamBadge', link: `/festival/rotterdam-${this.rotterdamFilm?.year || 2026}`, props: { year: this.rotterdamFilm?.year || 2026 }, isSimple: true },
        { name: 'sxsw', film: this.sxswFilm, component: 'SxswBadge', link: '/festival/sxsw-2026', isSimple: true },
        { name: 'romford', film: this.romfordFilm, component: 'RomfordBadge', link: '/festival/romford-2026', isSimple: true },
        { name: 'bifff', film: this.bifffFilm, component: 'BifffBadge', link: '/festival/bifff-2026', isSimple: true },
        // Critics' Choice badge takes precedence over regular Cannes badge
        { name: 'cannes-critics-choice', film: this.cannesCriticsChoiceFilm, component: 'CannesCriticsChoiceBadge', link: '/festival/cannes-2026', isSimple: true },
        { name: 'cannes-quinzaine', film: this.cannesQuinzaineFilm && !this.cannesCriticsChoiceFilm ? this.cannesQuinzaineFilm : null, component: 'CannesQuinzaineBadge', link: '/festival/cannes-2026', isSimple: true },
        { name: 'cannes-acid', film: this.cannesAcidFilm && !this.cannesCriticsChoiceFilm && !this.cannesQuinzaineFilm ? this.cannesAcidFilm : null, component: 'CannesAcidBadge', link: '/festival/cannes-2026', isSimple: true },
        { name: 'cannes', film: this.cannesFilm && !this.cannesCriticsChoiceFilm && !this.cannesQuinzaineFilm && !this.cannesAcidFilm ? this.cannesFilm : null, component: 'CannesBadge', link: '/festival/cannes-2026', isSimple: true },
        { name: 'bafici', film: this.baficiFilm, component: 'BaficiBadge', link: '/festival/bafici-2026', isSimple: true },
        { name: 'cuff', film: this.cuffFilm, component: 'CuffBadge', link: '/festival/cuff-2026', isSimple: true },
        { name: 'kviff', film: this.kviffFilm, component: 'KviffBadge', link: '/festival/kviff-2026', isSimple: true },
        { name: 'fantasia', film: this.fantasiaFilm, component: 'FantasiaBadge', link: '/festival/fantasia-2026', isSimple: true },
        { name: 'frightfest', film: this.frightfestFilm, component: 'FrightfestBadge', link: '/festival/frightfest-2026', isSimple: true },
        { name: 'venice', film: this.veniceFilm, component: 'VeniceBadge', link: '/festival/venice-2026', isSimple: true },
        { name: 'tiff', film: this.tiffFilm, component: 'TiffBadge', link: '/festival/tiff-2026', isSimple: true },
        { name: 'locarno', film: this.locarnoFilm, component: 'LocarnoBadge', link: '/festival/locarno-2026', isSimple: true },
        { name: 'bifan', film: this.bifanFilm, component: 'BifanBadge', link: '/festival/bifan-2026', isSimple: true },
        { name: 'biff', film: this.biffFilm, component: 'BiffBadge', link: '/festival/biff-2026', isSimple: true },
        { name: 'thessaloniki', film: this.thessalonikiFilm, component: 'ThessalonikiBadge', link: '/festival/thessaloniki-2026', isSimple: true },
        { name: 'cairo', film: this.cairoFilm, component: 'CairoBadge', link: '/festival/cairo-2026', isSimple: true },
        { name: 'bars', film: this.barsFilm, component: 'BarsBadge', link: '/festival/bars-2026', isSimple: true },
        { name: 'jaff', film: this.jaffFilm, component: 'JaffBadge', link: '/festival/jaff-2026', isSimple: true },
        { name: 'bfi', film: this.bfiFilm, component: 'BfiBadge', link: '/festival/bfi-2026', isSimple: true },
        { name: 'sitges', film: this.sitgesFilm, component: 'SitgesBadge', link: '/festival/sitges-2026', isSimple: true },
        { name: 'tallinn', film: this.tallinnFilm, component: 'TallinnBadge', link: '/festival/tallinn-2026', isSimple: true },
        { name: 'mardelplata', film: this.mardelplataFilm, component: 'MardelplataBadge', link: '/festival/mardelplata-2026', isSimple: true },
      ];
      return festivalConfig.filter(f => f.film);
    },
    hasTrackedProgress() {
       return (this.type === 'movie' && this.progressPercentage > 0) || (this.type === 'tv' && this.trackedEpisodesCount > 0);
    },
    trackingInfoText() {
       if (this.type === 'movie') {
          return `Progress: ${this.progressPercentage}%`;
       }
       // TV show — build an informative label
       const seasons = this.trackedSeasonData;
       if (!seasons || seasons.length === 0) {
          return `${this.trackedEpisodesCount} episode${this.trackedEpisodesCount !== 1 ? 's' : ''} tracked`;
       }
       // If only 1 season tracked, show detail for that season
       if (seasons.length === 1) {
          const s = seasons[0];
          if (s.allComplete) {
             return `Season ${s.season_number} completed`;
          }
          if (s.caughtUp) {
             return `Caught up on Season ${s.season_number}`;
          }
          if (!s.total) {
             return `${s.tracked} episode${s.tracked !== 1 ? 's' : ''} tracked (S${s.season_number})`;
          }
          return `${s.tracked} of ${s.total} episodes tracked (S${s.season_number})`;
       }
       // Multiple seasons
       const completedSeasons = seasons.filter(s => s.allComplete);
       if (completedSeasons.length === seasons.length) {
          return `${completedSeasons.length} seasons completed`;
       }
       const shown = seasons.slice(0, SEASON_LABEL_LIMIT);
       const remaining = seasons.length - shown.length;
       const seasonLabels = shown.map(s => `S${s.season_number}: ${s.tracked}`).join(', ');
       const suffix = remaining > 0 ? `${seasonLabels} +${remaining} more` : seasonLabels;
       return `${this.trackedEpisodesCount} episodes tracked (${suffix})`;
    },
    articlesCapsuleLabel() {
      const count = this.relatedArticles.length;
      return count === 1 ? '1 Related article' : `${count} Related articles`;
    },
    awardsLabel() {
      return awardsSummary(this.heroAwards);
    },
    progressPercentage: {
      get() {
        const rt = this.heroItem.runtime;
        if (!rt) return this.progressPercentageRaw;
        return Math.min(100, Math.max(0, Math.round(this.watchedMinutes / rt * 100)));
      },
      set(value) {
        const pct = Math.min(100, Math.max(0, Number(value) || 0));
        this.progressPercentageRaw = pct;
        const rt = this.heroItem.runtime;
        if (rt) this.watchedMinutes = Math.round(rt * pct / 100);
      },
    },
    watchedHours: {
      get() { return Math.floor(this.watchedMinutes / 60); },
      set(value) { this.setWatched((Number(value) || 0) * 60 + this.watchedMinutes % 60); },
    },
    watchedMins: {
      get() { return this.watchedMinutes % 60; },
      set(value) { this.setWatched(Math.floor(this.watchedMinutes / 60) * 60 + (Number(value) || 0)); },
    },
    progressElapsed() {
      const rt = this.heroItem.runtime;
      if (!rt) return '0m';
      return this.fmtMin(this.watchedMinutes);
    },
    progressRemaining() {
      const rt = this.heroItem.runtime;
      if (!rt) return '0m';
      return this.fmtMin(Math.max(0, rt - this.watchedMinutes));
    },
  },

  created() {
    // Non-reactive: session cache of per-item user state (see loadUserItemState).
    this._userStateCache = new Map();
    this._relatedArticlesCache = new Map();
  },

  async mounted() {
    // No self-advancing slides on weak devices; the arrows still work.
    if (isLiteMode()) { this.autoAdvanceEnabled = false; this.stopAutoAdvance(); }
    this.$bus.$on('new-list-created', this.handleNewList);

    const email = localStorage.getItem('email');
    const accessToken = localStorage.getItem('access_token');
    this.userEmail = email ? email.replace(/['"]+/g, '') : '';
    this.hasAccessToken = accessToken !== null;

    this.updateHeroState();
    this.checkNoirStatus();

    this.$bus.$on('favorites-updated', this.handleExternalUserStateChange);
    this.$bus.$on('lists-updated', this.handleExternalUserStateChange);
  },

  watch: {
    heroItem(val) {
      if (val) {
        this.updateHeroState();
        this.checkNoirStatus();
        this.resetAutoAdvance();
        if (this.isHomepage) this.$bus.$emit('hero-advance');
      }
    },
    isHomepageContentReady(val) {
      if (val && this.isHomepage) {
        this.startAutoAdvance();
      }
    },
    // The carousel must not swap the title while the user is picking a list for it.
    showAddListMenu(isOpen) {
      if (isOpen && this.isHomepage && !this.autoAdvancePaused) {
        this._addListMenuPausedAutoAdvance = true;
        this.toggleAutoAdvance();
      } else if (!isOpen && this._addListMenuPausedAutoAdvance) {
        this._addListMenuPausedAutoAdvance = false;
        if (this.autoAdvancePaused) this.toggleAutoAdvance();
      }
    }
  },

  beforeDestroy() {
    this.$bus.$off('favorites-updated', this.handleExternalUserStateChange);
    this.$bus.$off('lists-updated', this.handleExternalUserStateChange);
    this.$bus.$off('new-list-created', this.handleNewList);
    this.stopAutoAdvance();
  },

  beforeUnmount() {
    this.stopAutoAdvance();
  },

  methods: {
    textMatches,
    fmtMin(m) {
      const r = Math.round(m || 0);
      if (r < 0) return '0m';
      if (r < 60) return `${r}m`;
      const h = Math.floor(r / 60);
      const rm = r % 60;
      return rm > 0 ? `${h}h ${rm}m` : `${h}h`;
    },
    async checkNoirStatus() {
      if (this.isHomepage) return;
      const tmdbId = this.heroItem?.id;
      if (!tmdbId) { this.isNoirTitle = false; return; }
      const mediaType = this.type;
      const key = `${tmdbId}-${mediaType}`;
      const [heroMap, noirMap] = await Promise.all([getHeroEnrichment(), getNoirEnrichment()]);
      this.isNoirTitle = heroMap.has(key) || heroMap.has(tmdbId) || noirMap.has(key) || noirMap.has(tmdbId);
    },
    entityKeyFor(item) {
      if (!item || !item.id) return '';
      const rawType = item.type || (item.title ? 'movie' : 'tv');
      return `${rawType === 'movie' ? 'movie' : 'tv'}:${item.id}`;
    },
    async loadRelatedArticles() {
      this.closeArticlesPanel();

      const key = this.entityKeyFor(this.heroItem);
      if (!key) {
        this.relatedArticles = [];
        return;
      }

      if (this._relatedArticlesCache.has(key)) {
        this.relatedArticles = this._relatedArticlesCache.get(key);
        return;
      }

      this.relatedArticles = [];

      const pool = (this.isHomepage && this.items && this.items.length > 0)
        ? this.items
        : [this.heroItem];

      const pending = Array.from(new Set(
        pool.map(item => this.entityKeyFor(item)).filter(Boolean)
      )).filter(entityKey => !this._relatedArticlesCache.has(entityKey));

      if (pending.length === 0) return;

      try {
        const response = await $fetch('/api/articles/by-entity', {
          params: { entities: pending.join(',') },
        });
        const results = (response && response.results) || {};
        for (const entityKey of pending) {
          this._relatedArticlesCache.set(entityKey, results[entityKey] || []);
        }
      } catch (e) {
        for (const entityKey of pending) {
          this._relatedArticlesCache.set(entityKey, []);
        }
      }

      if (this.entityKeyFor(this.heroItem) === key) {
        this.relatedArticles = this._relatedArticlesCache.get(key) || [];
      }
    },
    // One request covers the whole homepage pool; utils/awards caches it for the visit.
    async loadAwards() {
      this.showAwardsModal = false;
      this.heroAwards = [];
      const key = this.entityKeyFor(this.heroItem);
      if (!key) return;
      const pool = (this.isHomepage && this.items && this.items.length > 0) ? this.items : [];
      const results = await loadTitleAwards([key, ...pool.map(item => this.entityKeyFor(item))]);
      if (this.entityKeyFor(this.heroItem) === key) this.heroAwards = results[key] || [];
    },
    openAwardsModal() {
      this.closeArticlesPanel();
      this.showAwardsModal = true;
      if (this.isHomepage && !this.autoAdvancePaused) {
        this._awardsModalPausedAutoAdvance = true;
        this.toggleAutoAdvance();
      }
    },
    closeAwardsModal() {
      this.showAwardsModal = false;
      if (this._awardsModalPausedAutoAdvance) {
        this._awardsModalPausedAutoAdvance = false;
        if (this.autoAdvancePaused) this.toggleAutoAdvance();
      }
    },
    toggleArticlesPanel() {
      if (this.showArticlesPanel) {
        this.closeArticlesPanel();
        return;
      }
      this.showArticlesPanel = true;
      if (this.isHomepage && !this.autoAdvancePaused) {
        this._articlesPanelPausedAutoAdvance = true;
        this.toggleAutoAdvance();
      }
    },
    closeArticlesPanel() {
      if (!this.showArticlesPanel) return;
      this.showArticlesPanel = false;
      if (this._articlesPanelPausedAutoAdvance) {
        this._articlesPanelPausedAutoAdvance = false;
        if (this.autoAdvancePaused) this.toggleAutoAdvance();
      }
    },
    articleSource(article) {
      if (article.source && article.source.name) return article.source.name;
      return article.is_internal === false ? '' : FIRST_PARTY_SOURCE;
    },
    articleHref(article) {
      return article.href || `/news/${article.slug}`;
    },
    articleTitle(article) {
      return article.title || article.title_en || article.title_es || '';
    },
    articleHook(article) {
      const raw = article.description || article.description_en || article.description_es || '';
      const clean = String(raw).replace(/\s+/g, ' ').trim();
      if (clean.length <= 110) return clean;
      return `${clean.slice(0, 107).trimEnd()}…`;
    },
    formatArticleDate(dateStr) {
      try {
        return new Date(dateStr).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        });
      } catch {
        return '';
      }
    },
    handleTouchStart(e) {
      if (!this.isHomepage || this.items.length <= 1) return;
      this.touchStartX = e.changedTouches[0].screenX;
    },
    handleTouchEnd(e) {
      if (!this.isHomepage || this.items.length <= 1) return;
      this.touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    },
    handleWheel(e) {
      if (!this.isHomepage || this.items.length <= 1) return;

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        // Only hijack horizontal wheel gestures (carousel navigation).
        // Vertical scrolling over the hero must keep scrolling the page.
        e.preventDefault();
        const now = Date.now();
        if (now - this.lastWheelTime < 600) return;
        
        if (Math.abs(e.deltaX) < 20) return;
        
        this.lastWheelTime = now;
        
        if (e.deltaX > 0) {
          this.nextItem();
        } else {
          this.prevItem();
        }
      }
    },
    handleSwipe() {
      const diff = this.touchStartX - this.touchEndX;
      const threshold = 50; 
      
      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          this.nextItem();
        } else {
          this.prevItem();
        }
      }
    },
    nextItem() {
      if (this.items.length > 1) {
        this.isLoading = true;
        this.currentIndex = (this.currentIndex + 1) % this.items.length;
      }
    },
    prevItem() {
      if (this.items.length > 1) {
        this.isLoading = true;
        this.currentIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
      }
    },
    startAutoAdvance() {
      if (!this.isHomepage) return;
      if (!this.items || this.items.length <= 1) return;
      if (!this.autoAdvanceEnabled) return;
      if (this.autoAdvancePaused) return;
      if (!this.isHomepageContentReady) return;

      this.stopAutoAdvance();
      this.autoAdvanceStartTime = Date.now();
      this.autoAdvanceTimer = setTimeout(() => {
        this.autoAdvanceRemainingTime = AUTO_ADVANCE_DURATION_MS;
        this.nextItem();
      }, this.autoAdvanceRemainingTime);
    },
    stopAutoAdvance() {
      if (this.autoAdvanceTimer) {
        clearTimeout(this.autoAdvanceTimer);
        this.autoAdvanceTimer = null;
      }
    },
    resetAutoAdvance() {
      this.autoAdvanceRemainingTime = AUTO_ADVANCE_DURATION_MS;
      this.autoAdvancePaused = false;
      this.startAutoAdvance();
      this.emitAutoAdvanceState();
    },
    emitAutoAdvanceState() {
      if (!this.isHomepage) return;
      this.$bus.$emit('hero-autoadvance-paused', this.autoAdvancePaused);
    },
    toggleAutoAdvance() {
      if (this.autoAdvancePaused) {
        // Resume
        this.autoAdvancePaused = false;
        this.startAutoAdvance();
      } else {
        // Pause — calculate remaining time
        if (this.autoAdvanceStartTime) {
          const elapsed = Date.now() - this.autoAdvanceStartTime;
          this.autoAdvanceRemainingTime = Math.max(0, this.autoAdvanceRemainingTime - elapsed);
        }
        this.autoAdvancePaused = true;
        this.stopAutoAdvance();
      }
      this.emitAutoAdvanceState();
    },
    handleBackdropClick() {
      if (!this.isHomepage || !this.autoAdvanceEnabled || !this.items || this.items.length <= 1) return;
      this.toggleAutoAdvance();
    },
    async updateHeroState() {
        // Only the very first homepage paint hides the hero behind the
        // unified loader — and only until the backdrop is decoded. Badges,
        // membership and ratings load in the background and pop in when
        // ready (same behavior as the movie/tv info pages, which is why
        // those always felt faster). Once revealed, carousel advances keep
        // the pane visible and just crossfade the backdrop.
        if (this.isHomepage && !this.isHomepageContentReady) {
          this.loadingStates = {
            backdrop: true,
            festivalBadge: false,
            metadata: false
          };
        }

        this.isLoading = true;

        this.posterForDb = this.poster_path;
        this.nameForDb = this.name;
        this.idForDb = this.id;
        this.typeForDb = this.type;
        this.starsForDb = this.stars;
        this.yearStartForDb = this.yearStart;
        this.yearEndForDb = this.yearEnd;

        const currentItem = this.heroItem || this.item;
        this.genresForDb = currentItem.genres ? currentItem.genres.map(genre => genre.name).join(', ') : '';
        this.addedAt = new Date();

        this.shareTitle = "I'd like to share '" + this.nameForDb + "' from Cinemagoria!";
        this.customTitle = "I'd like to share '" + this.nameForDb + "' from Cinemagoria!";
        this.customMessage = 'Synopsis: ' + currentItem.overview + '\n\nExplore streaming options...';

        if (this.hasAccessToken) {
            this.loadUserItemState();
        }

        this.checkFestivalStatus();
        this.loadRelatedArticles();
        this.loadAwards();

        if (!this.backdrop) {
          this.isLoading = false;
        } else {
           this.$nextTick(() => {
            if (this.$refs.backdropRef && this.$refs.backdropRef.complete) this.onBackdropLoaded();
           });
        }

        if (typeof window !== 'undefined') {
            const prevent = localStorage.getItem('prevent_optimization_modal');
            if (prevent === 'true') {
                this.preventOptimizationModal = true;
            }
        }

        setTimeout(() => this.isLoading = false, 2000);

        this.preloadAdjacentBackdrops();

        if (this.isHomepage && !this.isHomepageContentReady) {
          this.checkHomepageContentReady();

          // Failsafe: never hold the loader longer than 2.5s even if the
          // backdrop request stalls.
          setTimeout(() => {
            if (!this.isHomepageContentReady) {
              this.loadingStates.backdrop = false;
              this.loadingStates.festivalBadge = false;
              this.loadingStates.metadata = false;
              this.isHomepageContentReady = true;
            }
          }, 2500);
        }
    },

    // ── Per-item user state (membership / rating / progress) ─────────
    // Fetched in parallel and snapshotted per favId so cycling the hero
    // carousel restores state instantly instead of re-issuing 4+ backend
    // requests every 20 seconds. Any mutation invalidates the cache.
    loadUserItemState() {
        const favId = this.favId;
        const cached = this._userStateCache && this._userStateCache.get(favId);
        if (cached) {
            Object.assign(this, cached);
            return;
        }

        // Reset so the previous item's state never bleeds into this one
        // while the fetches are in flight.
        this.membership = { inWatchlist: false, lists: [] };
        this.isFavorite = false;
        this.userRatingForDb = '-';
        this.hasUserRating = false;
        this.selectedRating = 0;
        this.userReview = '';
        this.watchedOn = undefined;
        this.progressPercentage = 0;
        this.trackedEpisodesCount = 0;
        this.trackedSeasonData = [];
        this.lastTrackedSeason = null;

        Promise.all([
            this.checkMembership(),
            this.loadRatingFromRatingsEndpoint(),
            this.loadProgress()
        ]).then(() => {
            if (this.favId !== favId || !this._userStateCache) return;
            this._userStateCache.set(favId, {
                membership: this.membership,
                isFavorite: this.isFavorite,
                userRatingForDb: this.userRatingForDb,
                hasUserRating: this.hasUserRating,
                selectedRating: this.selectedRating,
                userReview: this.userReview,
                watchedOn: this.watchedOn,
                progressPercentage: this.progressPercentage,
                trackedEpisodesCount: this.trackedEpisodesCount,
                trackedSeasonData: this.trackedSeasonData,
                lastTrackedSeason: this.lastTrackedSeason,
            });
        }).catch(() => {});
    },

    invalidateUserState() {
        if (this._userStateCache) this._userStateCache.clear();
    },
    


    onBackdropLoaded() {
      this.isLoading = false;
      if (this.isHomepage) {
        this.loadingStates.backdrop = false;
        this.checkHomepageContentReady();
      }
    },

    preloadAdjacentBackdrops() {
      if (!this.isHomepage || !this.items || this.items.length <= 1) return;
      const apiImg = 'https://image.tmdb.org/t/p';
      const indicesToPreload = [
        (this.currentIndex + 1) % this.items.length,
        (this.currentIndex - 1 + this.items.length) % this.items.length
      ];
      indicesToPreload.forEach(idx => {
        const item = this.items[idx];
        if (item && item.backdrop_path) {
          const img = new Image();
          img.src = item.backdrop_path.startsWith('http')
            ? item.backdrop_path
            : `${apiImg}/original${item.backdrop_path}`;
        }
      });
    },

    async checkMembership() {
      if (!this.userEmail || !this.id) return;
      try {
         const response = await fetch(`${this.tursoBackendUrl}/membership/${encodeURIComponent(this.userEmail)}/${this.typeForDb}/${this.id}`);
         if (response.ok) {
             const data = await response.json();
             this.membership = data;
             this.isFavorite = data.inWatchlist; 
         }
      } catch(e) { console.error(e); }
    },

    async checkFestivalStatus() {
    if (this.type !== 'movie' && this.type !== 'tv') {
        Object.assign(this, mapFestivalsToFields(null, null, null));
        return;
    }

    const requestedId = this.id;
    const requestedKey = `${this.type}:${requestedId}`;

    try {
        // Zero-request paths first: membership embedded in the hero item by
        // /api/hero, or prefetched by the page (festival-status prop). `{}`
        // is valid data (title in no festivals) — only null/undefined means
        // "unknown, ask the API". The fetch fallback is one request + one
        // indexed Turso query (was: 13 sequential per-festival round trips
        // with artificial 500ms delays).
        let festivals = null;
        const item = this.heroItem;
        if (item && item.festivals != null) {
            festivals = item.festivals;
        } else if (this.festivalStatus != null && item === this.initialItem) {
            festivals = this.festivalStatus;
        } else {
            festivals = FESTIVAL_STATUS_CACHE.get(requestedKey);
            if (!festivals) {
                // Clear stale badges from the previous item while we ask.
                Object.assign(this, mapFestivalsToFields(null, null, null));
                this.isFestivalLoading = true;
                const data = await $fetch(`/api/festival/status?tmdb_id=${requestedId}&media_type=${this.type}`, { timeout: 9000 });
                festivals = data?.festivals || {};
            }
        }
        FESTIVAL_STATUS_CACHE.set(requestedKey, festivals);

        // The hero may have advanced while the request was in flight —
        // don't paint another item's badges onto the current one.
        if (this.id !== requestedId) return;

        Object.assign(this, mapFestivalsToFields(festivals, this.id, this.name));
    } catch (e) {
        console.error('Error checking festival status:', e);
    } finally {
        this.isFestivalLoading = false;
        if (this.isHomepage) {
            this.loadingStates.festivalBadge = false;
            this.checkHomepageContentReady();
        }
    }
},

    
    checkHomepageContentReady() {
      if (!this.isHomepage) return;
      
      const allReady = !this.loadingStates.backdrop && 
                       !this.loadingStates.festivalBadge && 
                       !this.loadingStates.metadata;
      
      if (allReady) {
        this.isHomepageContentReady = true;
      }
    },

    async fetchUserLists() {
        if (!this.userEmail) return;
        try {
            const response = await fetch(`${this.tursoBackendUrl}/lists/user/${encodeURIComponent(this.userEmail)}`);
            if (response.ok) {
                const data = await response.json();
                this.userLists = data.lists || [];
            }
        } catch(e) { console.error(e); }
    },

    async toggleListMembership(list) {
        this.invalidateUserState();
        const isInList = this.membership.lists.some(l => l.id === list.id);
        const { typeForDb, idForDb, nameForDb, posterForDb, yearStartForDb, yearEndForDb, genresForDb, starsForDb } = this;
        
        try {
            if (isInList) {
                await fetch(`${this.tursoBackendUrl}/lists/${list.id}/items?itemId=${this.id}&itemType=${this.typeForDb}&userEmail=${encodeURIComponent(this.userEmail)}`, { method: 'DELETE' });
            } else {
                const payload = mapItemToDbPayload(this.heroItem);
                await fetch(`${this.tursoBackendUrl}/lists/${list.id}/items`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ item: payload, userEmail: this.userEmail })
                });
            }
            await this.checkMembership();
            this.$bus.$emit('lists-updated');
        } catch(e) {
            console.error(e);
        }
    },

    async handleNewList() {
        this.invalidateUserState();
        await this.checkMembership();
        await this.fetchUserLists();
    },

    handleExternalUserStateChange() {
        this.invalidateUserState();
        this.checkMembership();
    },

    async toggleAddListMenu() {
        this.showAddListMenu = !this.showAddListMenu;
        if (this.showAddListMenu) {
            await this.fetchUserLists();
            await this.checkMembership();
        }
    },
    
    closeAddListMenu() {
        this.showAddListMenu = false;
    },
    
    openCreateListModal() {
        this.showAddListMenu = false;
        this.$bus.$emit('show-create-list-modal', this.heroItem);
    },

    seasonEpisodeCounts(seasonNumber, trackedCount) {
      const empty = { aired: null, declared: null };
      const seasons = this.heroItem && this.heroItem.seasons;
      if (!Array.isArray(seasons)) return empty;

      const season = seasons.find(x => Number(x.season_number) === seasonNumber);
      const declared = season ? Number(season.episode_count) : NaN;
      if (!Number.isFinite(declared) || declared <= 0) return empty;

      const last = this.heroItem && this.heroItem.last_episode_to_air;
      const lastSeason = last ? Number(last.season_number) : NaN;

      let aired = declared;
      if (Number.isFinite(lastSeason)) {
        if (seasonNumber > lastSeason) {
          aired = 0;
        } else if (seasonNumber === lastSeason) {
          const lastEpisode = Number(last.episode_number);
          aired = Number.isFinite(lastEpisode) ? Math.min(declared, lastEpisode) : declared;
        }
      }

      return { aired: Math.max(aired, trackedCount), declared };
    },

    handleTrackingPillClick() {
      if (this.type === 'movie') {
        // Movies: open the rate modal (which includes progress tracking)
        this.hasUserRating ? this.showRatingDetails() : this.openRatingModal();
        return;
      }
      if (this.isHomepage) {
        const query = { tab: 'episodes' };
        if (this.lastTrackedSeason) query.season = String(this.lastTrackedSeason);
        this.$router.push({ path: `/tv/${this.id}`, query });
        return;
      }
      // TV shows: navigate to the Episodes tab
      this.$bus.$emit('navigate-to-episodes', this.lastTrackedSeason);
    },

    openModal() {
      if (this.trailer && this.trailer[0]) {
        const videoId = this.trailer[0].src.match(/embed\/([^?]+)/)[1];
        window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
      }
    },
    openShareModal() {
      this.shareModalVisible = true;
    },
    closeShareModal() {
      this.shareModalVisible = false;
    },
    
    openRatingModal() {
      this.ratingModalVisible = true;
      this.loadProgress();
    },
    
    closeRatingModal() {
      this.ratingModalVisible = false;
      this.activeTab = 'rating';
    },
    
    setRating(rating) {
      this.selectedRating = rating;
    },
    
    previewRating(rating) {
      this.hoverRating = rating;
    },
    
    resetPreview() {
      this.hoverRating = 0;
    },
    
    showRatingDetails() {
      if (this.hasUserRating) {
        this.selectedRating = parseInt(this.userRatingForDb);
        this.ratingModalVisible = true;
        this.loadProgress();
        if (this.userReview) {
          this.activeTab = 'review';
        }
      } else {
        this.ratingModalVisible = true;
        this.loadProgress();
        this.activeTab = 'rating';
      }
    },
    
    async saveRatingAndReview() {
      try {
        this.invalidateUserState();
        if (this.type === 'movie' && this.selectedRating > 0) {
          if (this.progressPercentage === 0 || this.progressPercentage >= 80) {
            this.progressPercentage = 100;
          }
        }
        if (this.selectedRating > 0) {
          await this.updateUserRatingAndReview(this.selectedRating, this.userReview);
        }
        await this.saveProgress();
        this.closeRatingModal();
        this.$bus.$emit('rated-items-updated');
      } catch (error) {
        console.error('Error saving rating and review:', error);
        alert('There was an error saving your rating. Please try again.');
      }
    },
    
    async removeRating() {
      try {
        this.invalidateUserState();
        const response = await fetch(
          `${this.tursoBackendUrl}/favorites/rating/${this.userEmail}/${this.typeForDb}/${this.id}`,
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

        this.userRatingForDb = '-';
        this.hasUserRating = false;
        this.selectedRating = 0;
        this.userReview = '';
        this.watchedOn = null;

        this.closeRatingModal();
        this.$bus.$emit('rated-items-updated');
        
        // Only movies keep progress in this modal; a show's id is not an episode id.
        if (this.type === 'movie') {
          await fetch(`/api/progress/${encodeURIComponent(this.userEmail)}/movie/${this.id}`, { method: 'DELETE' }).catch(() => {});
        }
        
      } catch (error) {
        console.error('Error removing rating:', error);
        alert('There was an error removing your rating. Please try again.');
      }
    },
        
    async loadRatingFromRatingsEndpoint() {
      if (!this.userEmail) return;
      try {
        const response = await fetch(
          `${this.tursoBackendUrl}/ratings/${encodeURIComponent(this.userEmail)}`
        );
        if (!response.ok) return;

        const data = await response.json(); 
        
        const typeKey = this.type === 'movie' ? 'movies' : 'tv';
        const list = data.favorites_json && data.favorites_json[typeKey] ? data.favorites_json[typeKey] : [];
        
        let found = false;
        for (const itemWrapper of list) {
             const key = Object.keys(itemWrapper)[0]; 
             if (key === this.favId) { 
                 const details = itemWrapper[key].details;
                 this.userRatingForDb = details.userRatingForDb || '-';
                 this.userReview = details.userReview || '';
                 this.watchedOn = details.watchedOn;
                 this.hasUserRating = this.userRatingForDb !== '-';
                 this.selectedRating = this.hasUserRating ? parseInt(this.userRatingForDb) : 0;
                 found = true;
                 break;
             }
        }
        
        if (!found) {
           this.userRatingForDb = '-';
           this.hasUserRating = false;
           this.selectedRating = 0;
           this.userReview = '';
           this.watchedOn = null;
        }
      } catch (e) {
        console.error('Error loading rating from ratings endpoint:', e);
      }
    },

    async checkUserRating() {
      try {
        const response = await fetch(`${this.tursoBackendUrl}/favorites/${this.userEmail}`);
        
        if (!response.ok) {
          return;
        }

        const data = await response.json();

        const favoriteType = this.type === 'movie' ? 'movies' : 'tv';
        
        if (data.favorites_json[favoriteType]) {
          data.favorites_json[favoriteType].forEach(item => {
            const itemKey = Object.keys(item)[0];
            if (itemKey === this.favId) {
              if (item[itemKey].details.userRatingForDb) {
                this.userRatingForDb = item[itemKey].details.userRatingForDb;
                this.hasUserRating = this.userRatingForDb !== '-';
                this.selectedRating = this.hasUserRating ? parseInt(this.userRatingForDb) : 0;
              }

              if (item[itemKey].details.userReview) {
                this.userReview = item[itemKey].details.userReview;
              }
            }
          });
        }
      } catch (error) {
        console.error('Error checking user rating:', error);
      }
    },
    
    async updateUserRating(rating) {
      if (!this.userEmail) {
        alert('Please login to rate.');
        return;
      }
      
      try {
        const response = await fetch(
          `${this.tursoBackendUrl}/favorites/rating/${this.userEmail}/${this.typeForDb}/${this.id}`,
          {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json' 
            },
            body: JSON.stringify({
              rating: rating,
              review: this.userReview || '',
              item: mapItemToDbPayload(this.heroItem)
            })
          }
        );

        if (!response.ok) {
          throw new Error('Error updating rating');
        }

        this.userRatingForDb = rating.toString();
        this.hasUserRating = true;
      } catch (error) {
        console.error('Error updating rating:', error);
      }
    },
    
    async updateUserRatingAndReview(rating, review) {
      if (!this.userEmail) {
        alert('Please login to rate and review.');
        return;
      }

      try {
        const response = await fetch(
          `${this.tursoBackendUrl}/favorites/rating/${this.userEmail}/${this.typeForDb}/${this.id}`,
          {
            method: 'PUT',
            headers: { 
              'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ 
              rating, 
              review,
              watched_on: this.watchedOn,
              item: mapItemToDbPayload(this.heroItem)
            })
          }
        );

        if (!response.ok) {
          throw new Error('Error updating rating and review');
        }

        this.userRatingForDb = rating.toString();
        this.hasUserRating = true;

      } catch (error) {
        console.error('Error updating rating and review:', error);
        throw error;
      }
    },

    //  ── Progress tracking persistence ────────────────────────────
    async loadProgress() {
      if (!this.userEmail) return;
      
      try {
        if (this.type === 'movie') {
          const resp = await fetch(`/api/progress/${encodeURIComponent(this.userEmail)}/movie/${this.id}?_t=${Date.now()}`);
          if (resp.ok) {
            const data = await resp.json();
            if (data.found) {
              this.applyStoredProgress(data);
            } else {
              this.progressPercentage = 0;
            }
          }
        } else {
          // For TV show, get total tracked episodes for this show
          const resp = await fetch(`/api/progress/${encodeURIComponent(this.userEmail)}?tv_id=${this.id}&_t=${Date.now()}`);
          if (resp.ok) {
            const rows = await resp.json();
            // The API returns rows[] directly (array)
            const arr = Array.isArray(rows) ? rows : (rows.items || []);
            const eps = arr.filter(i => i.media_type === 'episode' && Number(i.season_number) > 0);
            this.trackedEpisodesCount = eps.length;
            this.lastTrackedSeason = eps.length ? Number(eps[0].season_number) : null;

            // Build per-season breakdown
            const seasonMap = {};
            for (const ep of eps) {
              const sn = Number(ep.season_number);
              if (!seasonMap[sn]) seasonMap[sn] = { season_number: sn, tracked: 0, complete: 0 };
              seasonMap[sn].tracked++;
              if (Number(ep.progress_percentage) >= 100) seasonMap[sn].complete++;
            }
            const seasonDetails = Object.values(seasonMap).sort((a, b) => a.season_number - b.season_number);
            for (const s of seasonDetails) {
               const counts = this.seasonEpisodeCounts(s.season_number, s.tracked);
               s.total = counts.aired;
               s.allComplete = counts.declared > 0 && s.complete >= counts.declared;
               s.caughtUp = !s.allComplete && counts.aired > 0 && s.complete >= counts.aired;
            }
            this.trackedSeasonData = seasonDetails;
          }
        }
      } catch (e) { /* silent */ }
    },
    setWatched(value) {
      const rt = this.heroItem.runtime || 0;
      const next = Math.max(0, Math.round(Number(value) || 0));
      this.watchedMinutes = rt ? Math.min(rt, next) : next;
    },

    applyStoredProgress(data) {
      if (!data || !data.found) {
        this.watchedMinutes = 0;
        this.progressPercentageRaw = 0;
        return;
      }
      const rt = this.heroItem.runtime || 0;
      const stored = Number(data.elapsed_minutes) || 0;
      if (rt && stored > 0) {
        this.setWatched(stored);
        this.progressPercentageRaw = Math.round(this.watchedMinutes / rt * 100);
      } else {
        this.progressPercentage = Number(data.progress_percentage) || 0;
      }
    },

    async saveProgress() {
      // Only movies are tracked from the hero; TV progress is per episode.
      if (!this.userEmail || this.type !== 'movie') return;
      const mediaType = 'movie';
      const rt = this.heroItem.runtime || 0;
      const elapsed = rt ? this.watchedMinutes : 0;
      try {
        await fetch(`/api/progress/${encodeURIComponent(this.userEmail)}/${mediaType}/${this.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress_percentage: this.progressPercentage, elapsed_minutes: elapsed, total_duration_minutes: rt })
        });
        window.dispatchEvent(new Event('progress-updated'));
      } catch (e) { /* silent */ }
    },
    //  ─────────────────────────────────────────────────────────────

    async copyToClipboard() {
      try {
        await navigator.clipboard.writeText(this.shareUrl);
        this.copySuccess = true;
        setTimeout(() => {
          this.copySuccess = false;
        }, 2000);
      } catch (err) {
        console.error('Error copying to clipboard:', err);
      }
    },

    shareTo(platform) {
      const url = this.shareUrl;
      const title = this.customTitle;
      const message = this.customMessage;

      if (platform === 'whatsapp') {
        window.open(`https://wa.me/?text=${encodeURIComponent(title + '. ' + message + ' ' + url)}`);
      } else if (platform === 'twitter') {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title + '. ' + message + ' ' + url)}`);
      } else if (platform === 'telegram') {
        window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title + '. ' + message)}`);
      } else if (platform === 'email') {
        window.open(`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message + ' ' + url)}`);
      }
    },

    async checkIfFavorite() {
      try {
        const response = await fetch(`${this.tursoBackendUrl}/favorites/${this.userEmail}`);
        
        if (!response.ok) {
          throw new Error('Error connecting to database: ' + response.statusText);
        }

        const data = await response.json();

        const moviesFetched = [];
        const tvFetched = [];

        if (data.favorites_json.movies) {
          data.favorites_json.movies.forEach(movie => {
            const movieKey = Object.keys(movie)[0];
            moviesFetched.push(movieKey);
          });
        }

        if (data.favorites_json.tv) {
          data.favorites_json.tv.forEach(tvShow => {
            const tvKey = Object.keys(tvShow)[0];
            tvFetched.push(tvKey);
          });
        }

        if (moviesFetched.includes(this.favId) || tvFetched.includes(this.favId)) {
          this.isFavorite = true;
        } else {
          this.isFavorite = false;
        }

      } catch (error) {
        console.error('Error checking if favorite:', error.message);
      }
    },

    async handleToggleFavorite() {
        this.invalidateUserState();
        await this.toggleFavorite();
        await this.checkMembership();
    },

    async toggleFavorite() {
      try {
        if (this.isFavorite) {
          const [itemType, itemId] = this.favId.split('/');
          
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
            throw new Error('Error removing favorite');
          }

          await this.loadRatingFromRatingsEndpoint();
          
          if (this.type === 'movie') {
            await fetch(`/api/progress/${encodeURIComponent(this.userEmail)}/movie/${this.id}`, { method: 'DELETE' }).catch(() => {});
          }
          
        } else {
          const response = await fetch(`${this.tursoBackendUrl}/favorites`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json' 
            },
            body: JSON.stringify({
              userEmail: this.userEmail,
              item: {
                nameForDb: this.nameForDb,
                starsForDb: this.starsForDb,
                yearStartForDb: this.yearStartForDb,
                yearEndForDb: this.yearEndForDb,
                posterForDb: this.posterForDb,
                idForDb: this.id,
                genresForDb: this.genresForDb,
                typeForDb: this.typeForDb,
                addedAt: this.addedAt,
                external_ids: this.heroItem.external_ids,
                rating_source: this.heroItem.rating_source || 'tmdb',
                imdb_rating: this.heroItem.imdb_rating,
                imdb_votes: this.heroItem.imdb_votes,
                runtime: this.runtime,
              }
            })
          });

          if (!response.ok) {
            throw new Error('Error adding favorite');
          }
        }

        this.isFavorite = !this.isFavorite;
      } catch (error) {
        console.error('Error toggling favorite:', error.message);
      }
    },


    toggleAddListMenu() {
        if (!this.showAddListMenu) {
            this.fetchUserLists();
        }
        this.showAddListMenu = !this.showAddListMenu;
    },
    
    closeAddListMenu() {
        this.showAddListMenu = false;
    },
    


    async fetchUserLists() {
        if (!this.userEmail) return;
        try {
            const response = await fetch(`${this.tursoBackendUrl}/lists/user/${encodeURIComponent(this.userEmail)}`);
            if (response.ok) {
                const data = await response.json();
                this.userLists = data.lists || [];
            }
        } catch (e) {
            console.error(e);
        }
    },


    async addToList(list) {
         try {
            const item = mapItemToDbPayload(this.item);
             
            const response = await fetch(`${this.tursoBackendUrl}/lists/${list.id}/items`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ item, userEmail: this.userEmail })
            });
            
            if (response.ok) {
                this.closeAddListMenu();
            } else {
                console.error('Failed to add to list');
            }
         } catch(e) {
             console.error(e);
             alert('Error adding to list');
         }
    },

    removeFavorite(favoritesJson, favId) {
      const updatedFavorites = { ...favoritesJson };
      for (const key in updatedFavorites) {
        if (Array.isArray(updatedFavorites[key])) {
          updatedFavorites[key] = updatedFavorites[key].filter(item => {
            if (typeof item === 'object') {
              return Object.keys(item)[0] !== favId;
            } else {
              return item !== favId;
            }
          });
        }
      }
      return updatedFavorites;
    },

    addFavorite(favoritesJson, favId) {
      const { type, id } = this.parseFavId(favId);
      const category = type === 'movie' ? 'movies' : 'tv';

      if (!favoritesJson[category]) {
        favoritesJson[category] = [];
      }

      const fullId = `${type}/${id}`;
      if (!favoritesJson[category].includes(fullId)) {
        favoritesJson[category].push(fullId);

        this.updateFavoritesData(favoritesJson, fullId);
      }

      return favoritesJson;
    },

    updateFavoritesData(favoritesJson, fullId) {
      const { type, id } = this.parseFavId(fullId);
      const category = type === 'movie' ? 'movies' : 'tv';

      if (!favoritesJson[category]) {
        favoritesJson[category] = [];
      }

      const index = favoritesJson[category].findIndex(item => item === fullId);

      const favoriteDetails = {
        nameForDb: this.nameForDb,
        starsForDb: this.starsForDb,
        yearStartForDb: this.yearStartForDb,
        yearEndForDb: this.yearEndForDb,
        posterForDb: this.posterForDb,
        idForDb: this.id,
        genresForDb: this.genresForDb,
        typeForDb: this.typeForDb,
        addedAt: this.addedAt,
        external_ids: this.heroItem.external_ids,
        rating_source: this.heroItem.rating_source || 'tmdb',
        imdb_rating: this.heroItem.imdb_rating,
        imdb_votes: this.heroItem.imdb_votes,
        runtime: this.runtime,
      };

      if (index !== -1) {
        if (!Array.isArray(favoritesJson[category][index])) {
          favoritesJson[category][index] = {
            [fullId]: { details: favoriteDetails }
          };
        } else {
          const existingItem = favoritesJson[category][index].find(item => Object.keys(item)[0] === fullId);
          if (existingItem) {
            existingItem[fullId].details = favoriteDetails;
          } else {
            favoritesJson[category][index].push({
              [fullId]: { details: favoriteDetails }
            });
          }
        }
      } else {
        favoritesJson[category].push({
          [fullId]: { details: favoriteDetails }
        });
      }
    },

    parseFavId(favId) {
      const [type, id] = favId.split('/');
      return { type, id };
    },
  }
};
</script>

<style lang="scss" module>
@use '~/assets/css/utilities/variables' as *;

.hero {
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: space-between;
  min-height: 52rem;
  height: auto;
  color: #999;
  background-color: #000;

  @media (max-width: 397px) {
    min-height: 64rem;
    height: auto;
  }

  @media (min-width: $breakpoint-xsmall) and (max-width: 767px) {
    min-height: 64rem;
    height: auto;
  }

  @media (min-width: 768px) and (max-width: 1023px) {
    min-height: 70rem;
    height: auto;
  }

  @media (min-width: $breakpoint-medium) and (max-width: 1023px) {
    position: relative;
    display: block;
    height: 0;
    padding-bottom: 55%;
  }

  // The ::before keeps the 40%-of-width height; a pane taller than that (many festivals, articles,
  // progress...) stretches the hero instead of spilling the buttons past its bottom edge.
  @media (min-width: 1024px) {
    position: relative;
    flex-direction: row;
    justify-content: flex-start;
    height: auto;

    &::before {
      content: '';
      padding-bottom: 40%;
    }
  }

  @media (orientation: landscape) and (max-width: #{$breakpoint-medium - 1px}) and (max-height: 600px) {
    min-height: 0;
    height: auto;
  }
}

.heroHomepage {
  border-radius: 15px;
  border: 1px solid transparent;
  background: linear-gradient(#000, #000) padding-box,
              linear-gradient(to right, #1E5164, #8AE8FC) border-box;
  margin-top: 10px;
  touch-action: pan-y;
}

.hero:not(.heroHomepage) {
  margin-top: 10px;
  border: 1px solid transparent;
  border-bottom: 0;
  border-radius: 15px 15px 0 0;
  background: linear-gradient(#000, #000) padding-box,
              linear-gradient(to right, #1E5164, #8AE8FC) border-box;
}

.festivalBadgeContainer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem 1.8rem;
  max-width: 100%;
  margin: 1.8rem 0 0.4rem;

  @media (max-width: #{$breakpoint-medium - 1px}) {
    gap: 0.8rem 1.4rem;
    margin: 1.8rem 0 0.8rem;
  }

  @media (max-width: #{$breakpoint-xsmall - 1px}) {
    margin: 1.8rem 0 0.8rem;
  }
}

.festivalBadgeLink {
  display: inline-flex;
  align-items: center;
  text-decoration: none;

  img {
    height: 6rem;
    width: auto;
    display: block;
    filter: brightness(0) saturate(100%) invert(78%) sepia(37%) saturate(371%) hue-rotate(143deg) drop-shadow(0 0 8px rgba(139, 233, 253, 0.16));
    transition: filter 0.25s ease;
  }

  &:hover img {
    filter: brightness(0) saturate(100%) invert(1) drop-shadow(0 0 10px rgba(139, 233, 253, 0.5));
  }

  @media (min-width: $breakpoint-xlarge) {
    img {
      height: 6.6rem;
    }
  }

  @media (min-width: 1650px) {
    img {
      height: 7.2rem;
    }
  }

  @media (max-width: #{$breakpoint-xsmall - 1px}) {
    img {
      height: 4.4rem;
    }
  }
}

.backdrop {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  border-top-right-radius: 15px;
  border-bottom-right-radius: 15px;
  overflow: hidden;

  @media (max-width: 639px) {
    min-height: 30rem;
    border-radius: 15px 15px 0 0;
  }

  @media (min-width: 640px) and (max-width: 767px) {
    min-height: 34rem;
    border-radius: 15px 15px 0 0;
  }

  @media (min-width: $breakpoint-medium) {
    position: absolute;
    top: 0;
    right: 0;
    display: block;
    width: 71.1%;
    height: 100%;
    border-radius: 0 15px 15px 0;
  }

  @media (orientation: landscape) and (max-width: #{$breakpoint-medium - 1px}) and (max-height: 600px) {
    flex: 0 0 auto;
    min-height: 0;
    height: 70vh;
    max-width: 100%;
    border-radius: 15px 15px 0 0;
    overflow: hidden;
  }

  &::after {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: block;
    content: '';
    background-image: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.1) 50%, rgba(0, 0, 0, 0.1) 100%);

    @media (min-width: $breakpoint-medium) {
      background-image: linear-gradient(to right, #000 0, transparent 50%, transparent 100%);
    }
  }

  > div {
    width: 100%;

    @media (min-width: $breakpoint-medium) {
      display: inline;
    }
  }
}

.play {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4.4rem;
  height: 4.4rem;
  padding: 0;
  margin: 0;
  border: 1px solid rgba(139, 233, 253, 0.28);
  border-radius: 999px;
  background: rgba(3, 4, 6, 0.55);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 0 12px rgba(139, 233, 253, 0.05), 0 0.4rem 1.6rem rgba(0, 0, 0, 0.35);
  transform: translate(-50%, -50%);
  transition: transform 0.25s ease, background 0.25s ease, border-color 0.25s ease;

  svg {
    display: block;
    width: 1.5rem;
    height: 1.7rem;
    margin-left: 0.2rem;
  }

  &:active {
    background: rgba(3, 4, 6, 0.72);
    border-color: rgba(139, 233, 253, 0.5);
    transform: translate(-50%, -50%) scale(0.92);
  }

  @media (min-width: $breakpoint-small) {
    width: 5.6rem;
    height: 5.6rem;

    svg {
      width: 2rem;
      height: 2.2rem;
    }
  }

  @media (min-width: $breakpoint-medium) {
    display: none;
  }
}

.buttonContainer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-top: 3rem;
  width: 100%;
  position: relative;
  right: 0.5rem;
  
  @media (max-width: #{$breakpoint-small - 1px}) {
    justify-content: flex-start;
    margin-top: 1.8rem;
    gap: 0.8rem 0.6rem;
    flex-wrap: wrap;
  }
  
  @media (min-width: $breakpoint-small) and (max-width: #{$breakpoint-medium - 1px}) {
    justify-content: flex-start;
    gap: 0.6rem;
    flex-wrap: nowrap;
  }
  
  @media (min-width: $breakpoint-medium) {
    flex-wrap: nowrap;
  }
}

.actionButton.actionButton {
  border-radius: 999px;
  margin-top: 0;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  padding: 0 1.6rem;
  line-height: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  background: rgba(3, 4, 6, 0.55);
  border: 1px solid rgba(139, 233, 253, 0.28);
  color: #8BE9FD;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 0 12px rgba(139, 233, 253, 0.05);
  transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

  :global(span.icon) {
    margin: 0;
    flex: 0 0 auto;
    width: 15px;
    height: 15px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  :global(span.icon) svg {
    display: block;
    width: 15px;
    height: 15px;
  }

  :global(span.icon) svg path {
    stroke: currentColor;
    transition: stroke 0.3s ease, fill 0.3s ease;
  }

  :global(span.txt) {
    color: currentColor;
    display: inline-flex;
    align-items: center;
    line-height: 1;
  }

  &:hover {
      background: rgba(139, 233, 253, 0.12);
      border-color: rgba(139, 233, 253, 0.6);
      box-shadow: 0 4px 14px rgba(139, 233, 253, 0.15),
                  inset 0 0 12px rgba(139, 233, 253, 0.08);
  }

  &.favoritesFilled {
    :global(.icon) svg path {
      fill: #fff;
      stroke: #fff;
    }
    
    &:hover {
      :global(.icon) svg path {
        fill: #8BE9FD !important;
        stroke: #8BE9FD !important;
      }
      
      :global(.txt) {
        color: #8BE9FD !important;
      }
    }
  }

  &:first-child,
  &:nth-child(3) {
    :global(.icon) svg path {
      stroke: currentColor !important;
    }
    
    &:hover {
      :global(.icon) svg path {
        stroke: currentColor !important;
      }
    }

    @media (max-width: 390px) {
       :global(span.txt) {
         display: none;
       }
       padding: 0;
       width: 50px;
       flex: 0 0 50px;
    }
  }

  @media (max-width: #{$breakpoint-small - 1px}) {
    flex: 0 0 auto;
    width: auto;
    max-width: 250px;
    height: 36px;
    font-size: 1.3rem;
    gap: 0.6rem;
    padding: 0 1.2rem;
  }

  @media (min-width: $breakpoint-small) and (max-width: #{$breakpoint-medium - 1px}) {
    height: 38px;
    font-size: 1.4rem;
  }

  @media (min-width: 1650px) {
    font-size: 0.9vw;
    height: 50px;
  }
}

@keyframes shiningPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(139, 233, 253, 0.7);
    border-color: #8BE9FD;
  }
  70% {
    box-shadow: 0 0 0 10px rgba(139, 233, 253, 0);
    border-color: #fff;
  }
  100% {
    box-shadow: 0 0 0 0 rgba(139, 233, 253, 0);
    border-color: #8BE9FD;
  }
}

.shiningButton {
  animation: shiningPulse 2s infinite;
  
  &:hover {
    animation: none;
  }
}



.shareButton.shareButton {
  border-radius: 999px;
  margin-top: 0;
  width: 56px;
  height: 40px;
  min-width: 56px;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: rgba(3, 4, 6, 0.55);
  border: 1px solid rgba(139, 233, 253, 0.28);
  color: #8BE9FD;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 0 12px rgba(139, 233, 253, 0.05);
  transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

  &:hover {
      background: rgba(139, 233, 253, 0.12);
      border-color: rgba(139, 233, 253, 0.6);
      box-shadow: 0 4px 14px rgba(139, 233, 253, 0.15),
                  inset 0 0 12px rgba(139, 233, 253, 0.08);
  }

  :global(span.icon) {
    margin: 0;
    flex: 0 0 auto;
    width: 15px;
    height: 15px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  :global(span.icon) svg {
    display: block;
    width: 15px;
    height: 15px;
  }

  @media (max-width: #{$breakpoint-small - 1px}) {
    width: 50px;
    height: 36px;
    min-width: 50px;
  }

  @media (min-width: $breakpoint-small) and (max-width: #{$breakpoint-medium - 1px}) {
    width: 53px;
    height: 38px;
    min-width: 53px;
  }

  @media (min-width: 1650px) {
    font-size: 0.9vw;
    width: 70px;
    height: 50px;
    min-width: 70px;
  }
}

.image {
  display: inline-block;
  width: 100%;
  max-width: 100%;
  height: 100%;
  object-fit: cover;
}

.pane {
  padding: 0 1.5rem 1.5rem;

  @media (min-width: $breakpoint-small) {
    padding: 0 4rem 4rem;
  }

  @media (min-width: $breakpoint-medium) {
    position: relative;
    z-index: 1;
    display: flex;
    flex: none;
    align-items: center;
    width: 55%;
    padding: 5rem 4rem;
  }

  @media (min-width: $breakpoint-large) {
    padding-right: 5rem;
    padding-left: 5rem;
  }

  @media (min-width: $breakpoint-xlarge) {
    width: 43%;
  }
}

.name {
  margin: 0 0 1.4rem;
  font-family: var(--font-display);
  font-size: 2.8rem;
  font-weight: var(--page-title-weight);
  line-height: 1.1;
  color: #fff;
  letter-spacing: var(--page-title-tracking);

  @media (max-width: 397px) {
    font-size: 2.4rem;
    line-height: 1.05;
    margin-bottom: 1.2rem;
  }

  @media (min-width: $breakpoint-small) {
    margin-bottom: 1.8rem;
  }

  @media (min-width: $breakpoint-large) {
    font-size: min(2.4vw, 4.8rem);
  }
}

.nameHomepage {
  font-size: 2.52rem;

  @media (max-width: 397px) {
    font-size: 2.16rem;
  }

  @media (min-width: $breakpoint-large) {
    font-size: min(2.16vw, 4.32rem);
  }
}

.meta {
  font-size: 1.4rem;
  @media (min-width: 1650px) {
    font-size: 0.9vw;
  }
}



.rating {
  display: flex;
  align-items: center;
  margin-bottom: 1.3rem;

  @media (min-width: $breakpoint-small) {
    margin: 0 1.2rem 0.9rem 0;
  }
}

.ratingText {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem 0.9rem;
}

.ratingScore {
  color: #fff;
  font-weight: 600;
}

.ratingOutOf {
  margin-left: 0.1rem;
  font-size: 0.82em;
  font-weight: 500;
  color: #7f8b93;
}

.ratingVotes {
  color: #7f8b93;

  &::before {
    content: '·';
    margin-right: 0.9rem;
    color: #4a555c;
  }
}

.ratingSource {
  padding: 0.3rem 0.9rem;
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1;
  text-transform: uppercase;
  color: #8BE9FD;
  border: 1px solid rgba(139, 233, 253, 0.25);
  border-radius: 999px;
  background: rgba(3, 4, 6, 0.55);
}

.stars {
  flex: 0 0 auto;
  width: 8.5rem;
  height: 1.7rem;
  margin-right: 1rem;
  background: rgba(139, 233, 253, 0.18);
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'/%3E%3C/svg%3E");
  -webkit-mask-size: 20% 100%;
  -webkit-mask-repeat: repeat-x;
  -webkit-mask-position: 0 0;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'/%3E%3C/svg%3E");
  mask-size: 20% 100%;
  mask-repeat: repeat-x;
  mask-position: 0 0;

  @media (min-width: $breakpoint-small) {
    width: 10.3rem;
    height: 2rem;
  }

  > div {
    height: 100%;
    background: #8BE9FD;
  }
}

.info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  font-family: var(--font-display);

  span {
    margin-right: 0.9rem;
  }

  @media (max-width: #{$breakpoint-small - 1px}) {
    position: relative;
  }
}

.autoAdvanceBar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 3px 14px;
  margin: 10px 0 0px 0;
  background: #000;
  pointer-events: none;
}

.autoAdvanceBarTrack {
  flex: 1 1 auto;
  height: 2px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  overflow: hidden;
}

.autoAdvanceBarFill {
  height: 100%;
  width: 0;
  background: linear-gradient(to right, #1E5164, #8AE8FC);
  animation: hero-auto-advance var(--auto-advance-duration, 15000ms) linear forwards;
  transform-origin: left center;
}

.autoAdvanceBarFillPaused {
  animation-play-state: paused;
}

.autoAdvanceToggle {
  pointer-events: auto;
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(0, 0, 0, 0.45);
  padding: 0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  opacity: 0.75;
  transition: opacity 0.2s ease, transform 0.2s ease, background 0.2s ease;

  &:hover {
    opacity: 1;
    transform: scale(1.1);
    background: rgba(0, 0, 0, 0.7);
  }
}

@keyframes hero-auto-advance {
  from { width: 0; }
  to { width: 100%; }
}

.desc {
  display: block;
  margin-top: 2.5rem;
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: #fff;

  @media (max-width: #{$breakpoint-small - 1px}) {
    display: none;
  }

  @media (min-width: 1650px) {
    font-size: 0.9vw;
  }
}

.share {
  margin-top: 3rem;
  border-radius: 1.0rem;
}

@media (min-width: 2200px) {
  .name {
    font-size: 50px;
  }

  .meta,
  .desc {
    font-size: 0.8vw;
  }

  .button {
    font-size: 0.8vw;
    height: 45px;
    line-height: 45px;
  }

  .shareButton {
    width: 63px;
    height: 45px;
    min-width: 63px;
  }

  .stars {
    width: 9rem;
    height: 1.8rem;
  }
}

.noirBadgeGroup {
    position: absolute;
    top: -0.5rem;
    right: 2rem;
    z-index: 20;

    @media (max-width: 600px) {
        top: -0.55rem;
        right: 1.5rem;
    }
}

// Same left edge as the title: mirrors .pane's padding-left at each breakpoint.
.ledgerBadgeGroup {
    position: absolute;
    top: -0.5rem;
    left: 1.5rem;
    z-index: 20;

    @media (min-width: $breakpoint-small) {
        left: 4rem;
    }

    @media (min-width: $breakpoint-large) {
        left: 5rem;
    }

    @media (max-width: 600px) {
        top: -0.55rem;
    }
}

// The svg keeps the N.O.I.R. badge's 512 frame (same size, filter and hover), but only the
// glyph is clickable so the empty frame never covers the title.
.ledgerBadgeBtn {
    padding: 0;
    border: 0;
    background: none;
    pointer-events: none;
}

.ledgerHit {
    pointer-events: all;
}

// The icon sits above the title: on desktop the homepage pane keeps the same total padding but
// moves 1.5rem of it to the top, and `safe` makes a hero taller than the pane (many festival
// badges) grow downwards instead of up into the icon.
.heroHomepage .pane {
    @media (min-width: $breakpoint-medium) {
        align-items: safe center;
        padding-top: 6.5rem;
        padding-bottom: 3.5rem;
    }

    // Under 1500px the 43% column wraps the tallest heroes past the bottom edge once the icon
    // band is reserved, so the homepage keeps the 55% column until then.
    @media (min-width: $breakpoint-xlarge) and (max-width: 1499px) {
        width: 55%;
    }
}

.noirBadgeImg {
    display: block;
    text-decoration: none;
    cursor: pointer;
    transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);

    &:hover {
        transform: translateY(-2px);
    }
}

.noirBadgeImgEl {
    width: 76px;
    height: 76px;
    border-radius: 14px;
    object-fit: cover;
    filter: brightness(0) saturate(100%) invert(84%) sepia(21%) saturate(1211%) hue-rotate(179deg) brightness(101%) contrast(104%) drop-shadow(0 0 8px rgba(139, 233, 253, 0.16));
    transition: filter 0.25s ease;

    @media (max-width: 768px) {
        width: 84px;
        height: 84px;
    }

    @media (max-width: 600px) {
        width: 63px;
        height: 63px;
    }

    @media (max-width: 400px) {
        width: 54px;
        height: 54px;
    }
}

.noirBadgeImg:hover .noirBadgeImgEl {
    filter: brightness(0) saturate(100%) invert(1) drop-shadow(0 0 10px rgba(139, 233, 253, 0.5));
}

.hoverableName {
    transition: color 0.3s ease;
    cursor: pointer;
    
    a {
         transition: color 0.3s ease;
         cursor: pointer;
    }

    &:hover, a:hover {
        color: #8BE9FD;
    }
}

.trackInfoPill {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  margin-top: 1.8rem;
  padding: 8px 16px;
  line-height: 1;
  background: rgba(3, 4, 6, 0.55);
  border: 1px solid rgba(139, 233, 253, 0.28);
  border-radius: 999px;
  color: #8BE9FD;
  font-size: 1.25rem;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 0 12px rgba(139, 233, 253, 0.05);
  transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
  letter-spacing: 0.02em;

  &:hover {
    background: rgba(139, 233, 253, 0.12);
    border-color: rgba(139, 233, 253, 0.6);
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgba(139, 233, 253, 0.15),
                inset 0 0 12px rgba(139, 233, 253, 0.08);
  }

  svg {
    flex-shrink: 0;
  }

  @media (max-width: #{$breakpoint-small - 1px}) {
    font-size: 1.15rem;
    padding: 6px 12px;
    margin-top: 1.6rem;
  }

  @media (min-width: 1650px) {
    font-size: 0.85vw;
  }
}

.newsCapsule {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  z-index: 30;

  @media (max-width: #{$breakpoint-small - 1px}) {
    position: static;
  }
}

.newsCapsuleTrigger {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  padding: 7px 14px;
  line-height: 1;
  background: rgba(3, 4, 6, 0.55);
  border: 1px solid rgba(139, 233, 253, 0.28);
  border-radius: 999px;
  color: #8BE9FD;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 0 12px rgba(139, 233, 253, 0.05);
  transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;

  svg {
    flex-shrink: 0;
  }

  &:hover {
    background: rgba(139, 233, 253, 0.12);
    border-color: rgba(139, 233, 253, 0.6);
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgba(139, 233, 253, 0.15),
                inset 0 0 12px rgba(139, 233, 253, 0.08);
  }

  @media (max-width: #{$breakpoint-small - 1px}) {
    font-size: 1.05rem;
    padding: 5px 11px;
  }

  @media (min-width: 1650px) {
    font-size: 0.72vw;
  }
}

.newsCapsuleTriggerOpen {
  background: rgba(139, 233, 253, 0.14);
  border-color: rgba(139, 233, 253, 0.65);
  box-shadow: 0 4px 16px rgba(139, 233, 253, 0.18),
              inset 0 0 12px rgba(139, 233, 253, 0.1);
}

.newsCapsuleChevron {
  opacity: 0.75;
  transition: transform 0.25s ease;
}

.newsCapsuleChevronOpen {
  transform: rotate(180deg);
}

.newsPanel {
  position: absolute;
  top: calc(100% + 1rem);
  left: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  width: 38rem;
  max-width: calc(100vw - 3rem);
  max-height: 36rem;
  overflow-y: auto;
  padding: 0.6rem;
  transform-origin: top left;
  background: rgba(4, 6, 10, 0.86);
  border: 1px solid rgba(139, 233, 253, 0.3);
  border-radius: 1.4rem;
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.55),
              inset 0 0 20px rgba(139, 233, 253, 0.05);

  @media (max-width: #{$breakpoint-small - 1px}) {
    right: 0;
    width: auto;
    max-width: none;
    transform-origin: top center;
  }

  @media (min-width: 1650px) {
    width: 26vw;
  }
}

.newsPanelItem {
  display: flex;
  align-items: flex-start;
  gap: 1.1rem;
  padding: 0.8rem;
  border-radius: 1rem;
  text-decoration: none;
  color: #fff;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(139, 233, 253, 0.1);
  }

}

.newsPanelAside {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: 7.2rem;
}

.newsPanelDate {
  font-size: 0.95rem;
  line-height: 1.25;
  letter-spacing: 0.04em;
  text-align: center;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.38);

  @media (min-width: 1650px) {
    font-size: 0.62vw;
  }
}

.newsPanelThumb {
  width: 100%;
  height: 4.8rem;
  overflow: hidden;
  border-radius: 0.7rem;
  background: rgba(255, 255, 255, 0.05);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.newsPanelBody {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.newsPanelTitle {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
  color: #fff;

  @media (min-width: 1650px) {
    font-size: 0.82vw;
  }
}

.newsPanelHook {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 1.1rem;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.6);

  @media (min-width: 1650px) {
    font-size: 0.74vw;
  }
}

.newsPanelFoot {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 0.1rem;
  font-size: 1rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.38);

  @media (min-width: 1650px) {
    font-size: 0.66vw;
  }
}

.newsPanelRead {
  flex-shrink: 0;
  margin-left: auto;
  white-space: nowrap;
  color: #8BE9FD;
  font-weight: 700;
}

.newsPanelLock {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  white-space: nowrap;
  color: rgba(139, 233, 253, 0.72);
  font-weight: 700;

  svg {
    flex-shrink: 0;
  }
}

.newsPanelSource {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  max-width: 60%;
  padding: 0.15rem 0.7rem;
  border: 1px solid rgba(139, 233, 253, 0.55);
  border-radius: 999px;
  background: rgba(139, 233, 253, 0.16);
  color: #B8F4FF;
  font-weight: 800;
  letter-spacing: 0.1em;
  white-space: nowrap;

  svg {
    flex-shrink: 0;
    opacity: 0.85;
  }
}

.newsPanelSourceExternal {
  border-color: rgba(255, 255, 255, 0.34);
  background: rgba(255, 255, 255, 0.07);
  color: #E6E8EC;
}

.newsPanelSourceName {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rateOverlay {
  position: fixed;
  inset: 0;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(3, 4, 6, 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.rateModal {
  position: relative;
  width: 100%;
  max-width: 460px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 30px 26px 24px;
  border-radius: 20px;
  background: rgba(3, 4, 6, 0.9);
  background-image:
    radial-gradient(circle at 15% 20%, rgba(31, 84, 103, 0.2), transparent 35%),
    radial-gradient(circle at 85% 80%, rgba(139, 233, 253, 0.08), transparent 30%);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(31, 84, 103, 0.5),
    inset 0 0 24px rgba(139, 233, 253, 0.04);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-sizing: border-box;
  color: rgba(255, 255, 255, 0.86);
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  animation: rateFloatIn 0.45s cubic-bezier(0.16, 1, 0.3, 1);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, #8BE9FD, #1F5467, transparent);
    opacity: 0.8;
    border-top-left-radius: 20px;
    border-top-right-radius: 20px;
  }
}

@keyframes rateFloatIn {
  from { opacity: 0; transform: translateY(20px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.rateClose {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #e6ebf0;
  cursor: pointer;
  transition: all 0.2s ease;

  svg {
    width: 20px;
    height: 20px;
    display: block;
  }

  &:hover {
    background: rgba(255, 95, 95, 0.18);
    border-color: rgba(255, 95, 95, 0.5);
    color: #ff7e7e;
  }
}

.rateTitle {
  margin: 0 0 16px;
  padding-right: 40px;
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.3px;
  color: #fff;
  text-shadow: 0 0 20px rgba(139, 233, 253, 0.25);
}

.rateScore {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
  min-height: 34px;
}

.rateScoreValue {
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -1px;
  color: #8BE9FD;
  font-variant-numeric: tabular-nums;
}

.rateScoreLabel {
  font-size: 13px;
  font-weight: 500;
  color: #a0aab2;
}

.rateNumbers {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 16px;
}

.rateBtn {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  min-width: 0;
  padding: 0;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(139, 233, 253, 0.2);
  color: #cfd6dc;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.12s ease;

  &:hover {
    border-color: #8BE9FD;
  }
}

.rateBtnActive {
  background: linear-gradient(135deg, #1F5467, #8BE9FD);
  border-color: #8BE9FD;
  color: #03242C;
}

.pgSection {
  margin-bottom: 16px;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(139, 233, 253, 0.14);
}

.pgLabel {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(139, 233, 253, 0.9);

  svg {
    width: 13px;
    height: 13px;
  }
}

.pgRow {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pgDial {
  position: relative;
  flex-shrink: 0;
  width: 76px;
  height: 76px;

  svg {
    width: 100%;
    height: 100%;
  }
}

.pgRing {
  transform: rotate(-90deg);
  transform-origin: center;
  transition: stroke-dashoffset 0.35s ease;
}

.pgPct {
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

.pgControls {
  flex: 1;
  min-width: 0;
}

.pgSlider {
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

  &:focus-visible {
    box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.25);
  }
}

.pgTimes {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}

.pgTime {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.pgTimeRight {
  text-align: right;
}

.pgTimeLabel {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.4);
}

.pgTimeValue {
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.pgEntry {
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

.pgNoDuration {
  margin: 0;
  font-size: 12px;
  font-style: italic;
  color: rgba(255, 255, 255, 0.35);
}

.rateReview {
  position: relative;
  margin-bottom: 16px;
}

.rateTextarea {
  width: 100%;
  min-height: 96px;
  padding: 10px 13px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(139, 233, 253, 0.2);
  color: #fff;
  font-size: 14px;
  font-family: inherit;
  line-height: 1.5;
  resize: vertical;
  outline: none;
  box-sizing: border-box;
  transition: all 0.2s ease;

  &::placeholder {
    color: rgba(160, 170, 178, 0.45);
  }

  &:focus {
    border-color: rgba(139, 233, 253, 0.6);
    box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.12);
    background: rgba(0, 0, 0, 0.4);
  }
}

.rateCharCount {
  margin-top: 5px;
  text-align: right;
  font-size: 11px;
  color: #6b7480;
  font-variant-numeric: tabular-nums;
}

.rateActions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.ratePrimary,
.rateGhost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 22px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ratePrimary {
  background: linear-gradient(135deg, #1F5467, #8BE9FD);
  border: 1px solid rgba(139, 233, 253, 0.5);
  color: #03242C;
  box-shadow: 0 4px 16px rgba(139, 233, 253, 0.18);

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(139, 233, 253, 0.28);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.rateGhost {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #a0aab2;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }
}

.rateDanger {
  border-color: rgba(255, 95, 95, 0.35);
  color: #ff9999;

  &:hover {
    background: rgba(255, 95, 95, 0.1);
    border-color: rgba(255, 95, 95, 0.55);
    color: #ff9999;
  }
}

@media (max-width: 480px) {
  .rateOverlay {
    padding: 12px;
  }

  .rateModal {
    padding: 26px 18px 20px;
  }

  .rateNumbers {
    gap: 4px;
  }

  .rateBtn {
    border-radius: 6px;
    font-size: 12px;
  }

  .pgRow {
    gap: 12px;
  }

  .pgDial {
    width: 64px;
    height: 64px;
  }

  .rateActions {
    flex-direction: column-reverse;
  }

  .ratePrimary,
  .rateGhost {
    width: 100%;
  }
}
</style>

<style>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(3, 4, 6, 0.7);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  padding: 20px;
}

.share-modal-content {
  position: relative;
  background: rgba(3, 4, 6, 0.85);
  background-image:
    radial-gradient(circle at 15% 20%, rgba(31, 84, 103, 0.18), transparent 35%),
    radial-gradient(circle at 85% 80%, rgba(139, 233, 253, 0.08), transparent 30%);
  border-radius: 20px;
  padding: 0;
  width: 100%;
  max-width: 540px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(31, 84, 103, 0.5),
    inset 0 0 24px rgba(139, 233, 253, 0.04);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  animation: shareFloatIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  box-sizing: border-box;
  font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  display: block;
}

.share-modal-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #8BE9FD, #1F5467, transparent);
  opacity: 0.8;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  pointer-events: none;
}

.share-modal-header {
  display: block;
  padding: 26px 28px 6px;
  border-bottom: none;
}

.share-modal-header h2 {
  font-size: 24px;
  font-weight: 800;
  color: #fff;
  margin: 0;
  letter-spacing: -0.5px;
  text-shadow: 0 0 20px rgba(139, 233, 253, 0.25);
}

.close-button {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #a0aab2;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  padding: 0;
  margin: 0;
  z-index: 2;
}

.close-button:hover {
  background-color: rgba(255, 95, 95, 0.1);
  border-color: rgba(255, 95, 95, 0.3);
  color: #ff7e7e;
}

.share-url-container,
.share-field-container,
.share-buttons-container {
  padding: 12px 28px;
  border-bottom: none;
}

.share-buttons-container {
  padding-bottom: 24px;
}

.share-label {
  display: block;
  color: #e0e6ed;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  letter-spacing: 0.2px;
}

.share-url-field {
  display: flex;
  align-items: stretch;
  gap: 8px;
  background: transparent;
  border: none;
  border-radius: 0;
  overflow: visible;
}

.share-url-input {
  flex: 1;
  min-width: 0;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(139, 233, 253, 0.2);
  border-radius: 10px;
  color: #8BE9FD;
  font-family: 'JetBrains Mono', 'SF Mono', Menlo, monospace;
  font-size: 13px;
  padding: 11px 14px;
  outline: none;
  transition: all 0.2s ease;
  height: auto;
  box-sizing: border-box;
}

.share-url-input:focus {
  border-color: rgba(139, 233, 253, 0.6);
  box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.12);
  background: rgba(0, 0, 0, 0.4);
}

.copy-button-container {
  position: relative;
  display: flex;
  align-items: stretch;
}

.copy-button {
  flex-shrink: 0;
  background: rgba(139, 233, 253, 0.08);
  border: 1px solid rgba(139, 233, 253, 0.35);
  color: #8BE9FD;
  border-radius: 10px;
  padding: 0 14px;
  width: auto;
  height: auto;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.copy-button:hover {
  background: rgba(139, 233, 253, 0.15);
  border-color: #8BE9FD;
  color: #8BE9FD;
}

.copy-success {
  position: absolute;
  right: 56px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(76, 217, 100, 0.12);
  border: 1px solid rgba(76, 217, 100, 0.55);
  color: #6ee07d;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  animation: fadeInOut 2s ease;
  white-space: nowrap;
}

@keyframes fadeInOut {
  0% { opacity: 0; transform: translateY(-50%) scale(0.9); }
  15% { opacity: 1; transform: translateY(-50%) scale(1); }
  85% { opacity: 1; transform: translateY(-50%) scale(1); }
  100% { opacity: 0; transform: translateY(-50%) scale(0.9); }
}

@keyframes fadeInOutMobile {
  0% { opacity: 0; }
  15% { opacity: 1; }
  85% { opacity: 1; }
  100% { opacity: 0; }
}

.share-input,
.share-textarea {
  width: 100%;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(139, 233, 253, 0.2);
  border-radius: 10px;
  color: #fff;
  padding: 11px 14px;
  font-size: 14px;
  outline: none;
  transition: all 0.2s ease;
  box-sizing: border-box;
  font-family: inherit;
}

.share-input:focus,
.share-textarea:focus {
  border-color: rgba(139, 233, 253, 0.6);
  box-shadow: 0 0 0 3px rgba(139, 233, 253, 0.12);
  background: rgba(0, 0, 0, 0.4);
}

.share-textarea {
  min-height: 90px;
  height: auto;
  resize: vertical;
  line-height: 1.5;
}

.share-buttons {
  display: flex;
  flex-direction: row;
  gap: 10px;
  flex-wrap: wrap;
}

.share-icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(139, 233, 253, 0.18);
  color: #e0e6ed;
  padding: 0;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.share-icon-button:hover {
  color: #8BE9FD;
  background: rgba(139, 233, 253, 0.1);
  border-color: #8BE9FD;
  transform: translateY(-2px);
  box-shadow: 0 4px 14px rgba(139, 233, 253, 0.18);
}

@keyframes shareFloatIn {
  from { opacity: 0; transform: translateY(20px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@media screen and (max-width: 480px) {
  .share-modal-content {
    max-width: 100%;
    border-radius: 16px;
  }

  .share-modal-header {
    padding: 22px 20px 4px;
  }

  .share-modal-header h2 {
    font-size: 20px;
  }

  .share-url-container,
  .share-field-container,
  .share-buttons-container {
    padding: 10px 20px;
  }

  .share-buttons-container {
    padding-bottom: 22px;
  }

  .share-buttons {
    gap: 8px;
  }

  .share-icon-button {
    width: 42px;
    height: 42px;
    border-radius: 11px;
  }

  .share-url-input,
  .share-input,
  .share-textarea {
    font-size: 13px;
  }

  .copy-success {
    right: auto;
    top: -34px;
    transform: none;
    animation: fadeInOutMobile 2s ease;
  }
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
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(139, 233, 253, 0.08);
  border: 1px solid rgba(139, 233, 253, 0.22);
  color: #8BE9FD;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  padding: 0;
}

.close-btn:hover {
  color: #fff;
}

.optimization-modal {
  width: 100%;
  max-width: 500px;
  background: linear-gradient(to bottom right, #092739, #061720);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}


</style>

<style scoped>
.hero-loader {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.307);
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hide-on-mobile-homepage {
  @media (max-width: 1023px) {
    display: none;
  }
}

.mobile-homepage-loader {
  display: none;
  
  @media (max-width: 1023px) {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.307);
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.unified-homepage-loader {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.4s ease;
  border-radius: 15px;
}

.add-list-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 10px;
  border: 1px solid rgba(139, 233, 253, 0.3);
  background: rgba(3, 4, 6, 0.85);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.5),
              inset 0 0 18px rgba(139, 233, 253, 0.05);
  border-radius: 14px;
  width: 220px;
  z-index: 100;
  overflow: hidden;
  text-align: left;
}

.menu-header {
  padding: 10px 15px;
  font-size: 1.2rem;
  font-weight: 600;
  color: #8F989E;
  text-transform: uppercase;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.menu-option {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 12px 15px;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.4rem;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s;
}

.menu-option:hover {
  background: rgba(255,255,255,0.05);
}

.list-scroll-area {
  max-height: 240px;
  overflow-y: auto;
  overflow-x: hidden;
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(139, 233, 253, 0.3);
    border-radius: 2px;
  }
}

.checkbox {
  width: 20px;
  min-width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
}

.no-lists-match {
  margin: 0;
  padding: 12px 15px;
  font-size: 1.3rem;
  line-height: 1.4;
  color: #8F989E;
  overflow-wrap: anywhere;
}

.list-name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.divider {
    height: 1px;
    background: rgba(255,255,255,0.1);
    margin: 5px 0;
}

.create-new {
    color: #8BE9FD;
    font-weight: 500;
}

.plus {
    margin-right: 10px;
    font-weight: bold;
    font-size: 1.6rem;
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0.95);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.upcomingBadge span {
  display: inline-block;
  animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; 
}

.actionButton {
   animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
   transform-origin: center center;
   backface-visibility: hidden;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.hero-news-panel-enter-active {
  transition: opacity 0.22s ease, transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.hero-news-panel-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.hero-news-panel-enter-from, .hero-news-panel-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}

.no-transition * {
  transition: none !important;
}

.nav-arrows {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 100%;
    z-index: 20;
    pointer-events: none;
    left: 0;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;

    @media (max-width: 767px) {
        padding: 0 12px;
    }
    
    @media (min-width: 1025px) {
        justify-content: flex-end;
    }
}

.arrow-nav {
    background: rgba(3, 4, 6, 0.35);
    border: 1px solid rgba(139, 233, 253, 0.55);
    border-radius: 50%;
    width: 42px;
    height: 42px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: inset 0 0 12px rgba(139, 233, 253, 0.08), 0 2px 12px rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    transition: background 0.3s, border-color 0.3s, opacity 0.3s, transform 0.2s;
    pointer-events: auto;

    @media (min-width: 768px) {
        width: 52px;
        height: 52px;
    }

    @media (min-width: 1200px) {
        width: 60px;
        height: 60px;
    }
}

.arrow-nav svg {
    width: 22px;
    height: 22px;

    @media (min-width: 768px) {
        width: 27px;
        height: 27px;
    }

    @media (min-width: 1200px) {
        width: 31px;
        height: 31px;
    }
}

@media (hover: hover) and (pointer: fine) {
    .arrow-nav:hover {
        background: rgba(3, 4, 6, 0.55);
        border-color: rgba(139, 233, 253, 0.85);
        transform: scale(1.05);
    }
}

.arrow-nav:focus-visible {
    outline: 2px solid rgba(139, 233, 253, 0.75);
    outline-offset: 2px;
}

.arrow-nav:active {
    background: rgba(3, 4, 6, 0.55);
    border-color: rgba(139, 233, 253, 0.7);
    transform: scale(0.94);
}

.arrow-nav.left {
    @media (min-width: 1025px) {
        display: none;
    }
}


/* ── Progress tracking in modal ──────────────────────────── */
.mpb-section { width:100%; background:rgba(0,0,0,0.15); border:1px solid rgba(138,232,252,0.1); border-radius:10px; padding:14px 16px; }
.mpb-section-label { display:flex; align-items:center; gap:6px; font-size:1.05rem; font-weight:700; letter-spacing:0.08em; color:rgba(255,255,255,0.55); text-transform:uppercase; margin-bottom:12px; }
.mpb-row { display:flex; align-items:center; gap:16px; }
.mpb-circle-wrap { position:relative; width:80px; height:80px; flex-shrink:0; }
.mpb-svg { width:100%; height:100%; }
.mpb-pct { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); text-align:center; line-height:1; }
.mpb-pct-num { font-size:1.8rem; font-weight:700; color:#fff; }
.mpb-pct-sign { font-size:1rem; color:rgba(138,232,252,0.8); font-weight:600; }
.mpb-controls { flex:1; min-width:0; }
.mpb-slider { -webkit-appearance:none; appearance:none; width:100%; height:5px; border-radius:3px; background:rgba(138,232,252,0.12); outline:none; cursor:pointer; margin-bottom:10px; }
.mpb-slider::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:#8AE8FC; border:2px solid rgba(10,30,38,0.9); cursor:pointer; box-shadow:0 0 6px rgba(138,232,252,0.4); }
.mpb-slider::-moz-range-thumb { width:16px; height:16px; border-radius:50%; background:#8AE8FC; border:2px solid rgba(10,30,38,0.9); cursor:pointer; }
.mpb-times { display:flex; justify-content:space-between; }
.mpb-time { display:flex; flex-direction:column; gap:1px; }
.mpb-time-label { font-size:1rem; color:rgba(255,255,255,0.4); text-transform:uppercase; letter-spacing:0.05em; font-weight:600; }
.mpb-time-val { font-size:1.3rem; color:#fff; font-weight:600; }

.mpb-time--right {
  text-align: right;
}

.mpb-time-entry {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid rgba(139, 233, 253, 0.18);
  background: rgba(0, 0, 0, 0.3);
  transition: border-color 0.2s ease, background 0.2s ease;
}

.mpb-time-entry:focus-within {
  border-color: rgba(139, 233, 253, 0.55);
  background: rgba(139, 233, 253, 0.06);
}

.mpb-time-entry input {
  width: 2.4ch;
  padding: 0;
  border: 0;
  background: transparent;
  color: #fff;
  font-family: inherit;
  font-size: 1.05rem;
  font-weight: 700;
  text-align: center;
  outline: none;
  -moz-appearance: textfield;
  appearance: textfield;
}

.mpb-time-entry input::-webkit-outer-spin-button,
.mpb-time-entry input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.mpb-time-entry em {
  color: #8BE9FD;
  font-style: normal;
  font-size: 0.85rem;
  font-weight: 700;
  margin-right: 3px;
}
.mpb-no-dur { font-size:1.1rem; color:rgba(255,255,255,0.3); font-style:italic; }
</style>
