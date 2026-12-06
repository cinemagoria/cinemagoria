<script setup>
const route = useRoute()
const pagePath = computed(() => route.path.replace(/\/+$/, ''))

useHead({
  titleTemplate: (title) => !title ? 'Cinemagoria — Film & TV Discovery Platform' : /cinemagoria/i.test(title) ? title : `${title} · Cinemagoria`,
  meta: computed(() => [
    { key: 'og:url', property: 'og:url', content: `https://cinemagoria.com${pagePath.value}` },
    { key: 'og:site_name', property: 'og:site_name', content: 'Cinemagoria' },
  ]),
  link: computed(() => [
    { rel: 'canonical', href: `https://cinemagoria.com${pagePath.value}` },
    { rel: 'alternate', hreflang: 'en', href: `https://cinemagoria.com${pagePath.value}` },
    { rel: 'alternate', hreflang: 'es', href: `https://es.cinemagoria.com${pagePath.value}` },
    { rel: 'alternate', hreflang: 'x-default', href: `https://cinemagoria.com${pagePath.value}` },
  ]),
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://cinemagoria.com/#organization',
            name: 'Cinemagoria',
            alternateName: 'Cinemagoria Film & TV Discovery',
            url: 'https://cinemagoria.com',
            description: 'Film and TV discovery platform — browse movies, series, festival coverage, awards, and streaming availability in one place.',
            disambiguatingDescription: 'Cinemagoria (cinemagoria.com) is a film and TV discovery website founded by Iván Luna. Not to be confused with the 2025 music album "Cinemagoria" by Mater Suspiria Vision.',
            foundingDate: '2023',
            founder: {
              '@type': 'Person',
              name: 'Iván Luna',
              url: 'https://ivanluna.dev',
              sameAs: [
                'https://github.com/imprvhub',
                'https://www.linkedin.com/in/ivanluna-dev',
              ],
            },
            logo: {
              '@type': 'ImageObject',
              url: 'https://cinemagoria.com/icons/icon-192x192.png?v=2',
              width: 192,
              height: 192,
            },
            sameAs: [
              'https://github.com/cinemagoria',
              'https://es.cinemagoria.com',
              'https://www.wikidata.org/wiki/Q138876072',
            ],
            subjectOf: {
              '@type': 'WebPage',
              url: 'https://ivanluna.dev/projects/post-cinemagoria',
            },
          },
          {
            '@type': 'WebSite',
            '@id': 'https://cinemagoria.com/#website',
            url: 'https://cinemagoria.com',
            name: 'Cinemagoria',
            description: 'Cinemagoria is a film and TV discovery platform. Browse movies, series, festival coverage, awards, and streaming availability in one place.',
            publisher: { '@id': 'https://cinemagoria.com/#organization' },
            inLanguage: 'en',
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: 'https://cinemagoria.com/search?q={search_term_string}',
              },
              'query-input': 'required name=search_term_string',
            },
          },
        ],
      }),
    },
  ],
})
</script>

<template>
  <div id="app">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
