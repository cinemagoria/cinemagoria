// Spanish display labels for the editorial taxonomy. The DB value (English,
// lowercase) is the canonical key, used by the article sidebar Categories
// block and the badge on news search cards (NewsResultCard).
//
// The DB value stays English. Only the visible string changes.
// Some buckets are compound (one token, several editorial angles).

export const CATEGORY_LABELS_ES = {
    review:      'Críticas',
    interview:   'Entrevistas',
    opinion:     'Análisis y opinión',
    production:  'Desarrollo y rodaje',
    cast:        'Reparto y equipo',
    trailer:     'Tráilers y adelantos',
    premiere:    'Estrenos en festivales',
    release:     'Estrenos en cines',
    streaming:   'Streaming',
    awards:      'Premios',
    classic:     'Clásicos y restauraciones',
    acquisition: 'Adquisiciones y distribución',
    boxoffice:   'Taquilla',
    lineup:      'Programaciones y selecciones',
    industry:    'Industria',
    festival:    'Festival',
    market:      'Mercado',
    documentary: 'Documental',
    series:      'Serie',
    animation:   'Animación',
    short:       'Cortometraje',
};

export function categoryLabelES(cat) {
    if (!cat) return '';
    return CATEGORY_LABELS_ES[String(cat).toLowerCase()] || String(cat);
}
