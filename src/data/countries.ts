export interface CountryData {
  code: string;       // Телефонный код (+7)
  name: string;       // Название на русском
  iso: string;        // ISO 3166-1 alpha-2 (ru, us, gb) — для react-flag-icons
}

// В реальном проекте этот массив лучше генерировать скриптом, 
// чтобы включить все 250+ стран.
export const ALL_COUNTRIES: CountryData[] = [
  { code: '+7', name: 'Россия', iso: 'ru' },
  { code: '+1', name: 'США', iso: 'us' },
  { code: '+44', name: 'Великобритания', iso: 'gb' },
  { code: '+380', name: 'Украина', iso: 'ua' },
  { code: '+375', name: 'Беларусь', iso: 'by' },
  { code: '+998', name: 'Узбекистан', iso: 'uz' },
  { code: '+7', name: 'Казахстан', iso: 'kz' },
  { code: '+90', name: 'Турция', iso: 'tr' },
  { code: '+49', name: 'Германия', iso: 'de' },
  { code: '+33', name: 'Франция', iso: 'fr' },
  { code: '+86', name: 'Китай', iso: 'cn' },
  { code: '+81', name: 'Япония', iso: 'jp' },
  // ... добавь остальные страны по аналогии
];