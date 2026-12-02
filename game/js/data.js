// data.js — static tables for Kebun Lestari: crops, seasons, weather,
// decor, orders. Pure data, no logic, no randomness.

// 10 crops. grow = days to mature at full water. water = moisture the crop
// wants each day (1..3). seasons = best seasons (growth x1.25 there, x0.6
// out of season). yield = units harvested. price = base sell price / unit.
export const CROPS = {
  tomat:    { name: 'Tomat',    color: '#e5484d', leaf: '#3f9e4d', grow: 3, water: 2, seasons: ['semi', 'kemarau'], price: 8,  xp: 6,  yield: 3, unlock: 1, seed: 4,  desc: 'Buah merah segar, panen cepat.' },
  wortel:   { name: 'Wortel',   color: '#f28c28', leaf: '#4caf50', grow: 3, water: 1, seasons: ['gugur', 'hujan'],  price: 7,  xp: 6,  yield: 3, unlock: 1, seed: 3,  desc: 'Akar oranye, tahan cuaca dingin.' },
  bayam:    { name: 'Bayam',    color: '#2e9e5b', leaf: '#57b25e', grow: 2, water: 2, seasons: ['semi', 'hujan'],    price: 5,  xp: 4,  yield: 4, unlock: 1, seed: 2,  desc: 'Daun hijau, tumbuh paling cepat.' },
  cabai:    { name: 'Cabai',    color: '#d92626', leaf: '#2f7d32', grow: 4, water: 2, seasons: ['kemarau'],          price: 12, xp: 10, yield: 2, unlock: 2, seed: 6,  desc: 'Pedas! Suka panas terik.' },
  jagung:   { name: 'Jagung',   color: '#f7c948', leaf: '#6db33f', grow: 4, water: 2, seasons: ['semi', 'kemarau'], price: 11, xp: 10, yield: 2, unlock: 2, seed: 6,  desc: 'Tongkol kuning manis.' },
  bawang:   { name: 'Bawang',   color: '#e8dcc8', leaf: '#5da85a', grow: 3, water: 1, seasons: ['gugur', 'hujan'],  price: 9,  xp: 8,  yield: 3, unlock: 3, seed: 5,  desc: 'Bumbu dapur wajib.' },
  terong:   { name: 'Terong',   color: '#7b4ba8', leaf: '#3e8e41', grow: 4, water: 2, seasons: ['kemarau', 'semi'], price: 13, xp: 12, yield: 2, unlock: 3, seed: 7,  desc: 'Ungu mengkilap, disukai pasar.' },
  labu:     { name: 'Labu',     color: '#e8862e', leaf: '#4a9e3f', grow: 5, water: 2, seasons: ['gugur'],            price: 16, xp: 14, yield: 2, unlock: 4, seed: 8,  desc: 'Besar dan berat, panen musim gugur.' },
  stroberi: { name: 'Stroberi', color: '#ff5d8f', leaf: '#43a047', grow: 4, water: 3, seasons: ['semi'],            price: 18, xp: 16, yield: 2, unlock: 4, seed: 9,  desc: 'Manis, haus air, harga tinggi.' },
  melon:    { name: 'Melon',    color: '#8bc34a', leaf: '#558b2f', grow: 6, water: 3, seasons: ['kemarau'],          price: 24, xp: 20, yield: 1, unlock: 5, seed: 12, desc: 'Raja kebun: lama, mahal, berharga.' },
  marigold: { name: 'Marigold', color: '#ffb300', leaf: '#7cb342', grow: 2, water: 1, seasons: ['semi', 'kemarau', 'gugur', 'hujan'], price: 4, xp: 5, yield: 1, unlock: 2, seed: 3, desc: 'Bunga pengusir kutu — lindungi tetangga!' },
};
export const CROP_ORDER = ['tomat', 'wortel', 'bayam', 'cabai', 'jagung', 'bawang', 'terong', 'labu', 'stroberi', 'melon', 'marigold'];

export const SEASONS = [
  { id: 'semi',    name: 'Semi',    tint: '#bfe8a8', sky: '#aee2ff', ground: '#7cbf5e', days: 7 },
  { id: 'kemarau', name: 'Kemarau', tint: '#ffe9a8', sky: '#ffd97a', ground: '#a8a05a', days: 7 },
  { id: 'gugur',   name: 'Gugur',   tint: '#f7c489', sky: '#f2b879', ground: '#9c7a4a', days: 7 },
  { id: 'hujan',   name: 'Hujan',   tint: '#a8c8e8', sky: '#8fb4d9', ground: '#5e8f5a', days: 7 },
];

export const WEATHER = {
  cerah:  { name: 'Cerah',   icon: 'matahari', rain: false, water: 0, desc: 'Tanah cepat kering.' },
  berawan:{ name: 'Berawan', icon: 'awan',     rain: false, water: 0, desc: 'Teduh, tanah awet lembap.' },
  hujan:  { name: 'Hujan',   icon: 'hujan',    rain: true,  water: 2, desc: 'Hujan menyiram semua bedeng!' },
  badai:  { name: 'Badai',   icon: 'badai',    rain: true,  water: 2, desc: 'Angin kencang — tanaman bisa rusak!' },
};

export const PESTS = {
  kutu:  { name: 'Kutu Daun', color: '#2f2f2f', effect: 'Tumbuh melambat', counter: 'Semprot / Marigold' },
  keong: { name: 'Keong',     color: '#8d6e63', effect: 'Memakan daun',    counter: 'Semprot' },
  burung:{ name: 'Burung',    color: '#5d4037', effect: 'Mematuk buah matang', counter: 'Orang-orangan' },
};

// Decor placed on 6 slots around the garden. beauty feeds the market premium.
export const DECOR = {
  scarecrow: { name: 'Orang-orangan', price: 30, beauty: 6,  desc: 'Mengusir burung di sekitarnya.' },
  beehive:   { name: 'Sarang Lebah',  price: 35, beauty: 8,  desc: 'Lebah mempercepat tumbuh tetangga.' },
  pond:      { name: 'Kolam',         price: 40, beauty: 10, desc: 'Air tenang, kebun makin cantik.' },
  flowers:   { name: 'Bedeng Bunga',  price: 15, beauty: 5,  desc: 'Warna-warni penambah keindahan.' },
  lamp:      { name: 'Lampion',       price: 20, beauty: 7,  desc: 'Menerangi malam, +semangat.' },
  fence:     { name: 'Pagar Kayu',    price: 25, beauty: 6,  desc: 'Menahan angin badai.' },
};
export const DECOR_ORDER = ['scarecrow', 'beehive', 'pond', 'flowers', 'lamp', 'fence'];

// Tools. Keys 1..8.
export const TOOLS = [
  { id: 'plant',   name: 'Tanam',   key: '1', desc: 'Tanam benih terpilih' },
  { id: 'water',   name: 'Siram',   key: '2', desc: 'Siram bedeng (isi air)' },
  { id: 'fert',    name: 'Pupuk',   key: '3', desc: '+tumbuh, butuh 1 pupuk' },
  { id: 'spray',   name: 'Semprot', key: '4', desc: 'Usir hama (2 koin)' },
  { id: 'harvest', name: 'Panen',   key: '5', desc: 'Petik hasil matang' },
  { id: 'hoe',     name: 'Cangkul', key: '6', desc: 'Bersihkan bedeng layu' },
  { id: 'decor',   name: 'Dekor',   key: '7', desc: 'Pasang dekorasi' },
  { id: 'inspect', name: 'Periksa', key: '8', desc: 'Lihat info bedeng' },
];

export const ORDER_NAMES = ['Bu Sari', 'Pak Budi', 'Neng Rina', 'Mang Ujang', 'Teh Dewi', 'Kang Asep'];
export const YEAR_DAYS = 28;
export const WIN_COINS = 1000;
export const FERT_PRICE = 5;
export const SPRAY_PRICE = 2;
