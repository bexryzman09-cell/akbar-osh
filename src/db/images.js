// Фото плова с Wikimedia Commons (свободные лицензии).
const commons = (file, w = 800) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${w}`;

export const PLOV_PICS = [
  commons("Tajik plov.jpg"),
  commons("Bukhari Meal - Pilaf.jpg"),
  commons("Samarkan Pilaf.jpg"),
  commons("Samarcanda, Siyab 8.jpg"),
  commons("Rice pilaf.jpg"),
];

// Старые вызовы pic("тег", n) на главной теперь отдают эти фото плова,
// так что home.js править не нужно.
export const pic = (_tag, n = 0) => PLOV_PICS[Math.abs(n) % PLOV_PICS.length];