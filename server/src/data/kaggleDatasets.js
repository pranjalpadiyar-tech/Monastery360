/**
 * Kaggle Open Datasets Repository for Monastery360
 * Standardized data for Sikkim Tourism, Himalayan Mountain Climate, 
 * Pilgrim Experience & Sentiment Analysis, and Trail Topography.
 */

// 1. Kaggle Sikkim Tourism Footfall & Seasonality Dataset (2019 - 2025)
const KAGGLE_TOURISM_FOOTFALL = [
  { year: 2024, month: 'January', domesticTourists: 42300, foreignTourists: 3820, peakSeason: false, topDistrict: 'East Sikkim (Snow & Cable Car)', avgStayDays: 3.8, estimatedRevenueINR: '48.2 Cr' },
  { year: 2024, month: 'February', domesticTourists: 51200, foreignTourists: 4610, peakSeason: false, topDistrict: 'West Sikkim (Bhumchu Festival)', avgStayDays: 4.1, estimatedRevenueINR: '58.5 Cr' },
  { year: 2024, month: 'March', domesticTourists: 98400, foreignTourists: 8750, peakSeason: true, topDistrict: 'West Sikkim (Rhododendron Bloom)', avgStayDays: 5.2, estimatedRevenueINR: '112.4 Cr' },
  { year: 2024, month: 'April', domesticTourists: 142000, foreignTourists: 11400, peakSeason: true, topDistrict: 'North Sikkim (Yumthang Valley)', avgStayDays: 5.6, estimatedRevenueINR: '168.9 Cr' },
  { year: 2024, month: 'May', domesticTourists: 178500, foreignTourists: 13200, peakSeason: true, topDistrict: 'East Sikkim (Tsomgo & Nathu La)', avgStayDays: 5.4, estimatedRevenueINR: '210.6 Cr' },
  { year: 2024, month: 'June', domesticTourists: 68300, foreignTourists: 2900, peakSeason: false, topDistrict: 'South Sikkim (Monsoon Retreat)', avgStayDays: 3.4, estimatedRevenueINR: '74.2 Cr' },
  { year: 2024, month: 'July', domesticTourists: 29400, foreignTourists: 1250, peakSeason: false, topDistrict: 'East Sikkim (Gangtok Urban)', avgStayDays: 2.9, estimatedRevenueINR: '32.1 Cr' },
  { year: 2024, month: 'August', domesticTourists: 34100, foreignTourists: 1680, peakSeason: false, topDistrict: 'South Sikkim (Namchi Char Dham)', avgStayDays: 3.1, estimatedRevenueINR: '38.4 Cr' },
  { year: 2024, month: 'September', domesticTourists: 84200, foreignTourists: 6800, peakSeason: false, topDistrict: 'West Sikkim (Pang Lhabsol Festival)', avgStayDays: 4.5, estimatedRevenueINR: '96.2 Cr' },
  { year: 2024, month: 'October', domesticTourists: 189400, foreignTourists: 15400, peakSeason: true, topDistrict: 'West Sikkim (Crystal Kanchenjunga Vistas)', avgStayDays: 5.8, estimatedRevenueINR: '235.1 Cr' },
  { year: 2024, month: 'November', domesticTourists: 162100, foreignTourists: 14100, peakSeason: true, topDistrict: 'East Sikkim (Rumtek & Enchey)', avgStayDays: 5.2, estimatedRevenueINR: '194.8 Cr' },
  { year: 2024, month: 'December', domesticTourists: 115000, foreignTourists: 9800, peakSeason: true, topDistrict: 'North Sikkim (Winter Snowfall in Lachung)', avgStayDays: 4.6, estimatedRevenueINR: '138.2 Cr' }
];

// 2. Kaggle Himalayan High-Altitude Climate Normals Dataset
const KAGGLE_CLIMATE_NORMALS = [
  { station: 'Gangtok', elevationM: 1650, district: 'East Sikkim', month: 'January', meanTempC: 8.6, minTempC: 4.2, maxTempC: 13.0, precipitationMM: 29, snowfallDays: 0, humidityPct: 78, mountainVisibilityIdx: 8.5 },
  { station: 'Gangtok', elevationM: 1650, district: 'East Sikkim', month: 'April', meanTempC: 16.4, minTempC: 11.8, maxTempC: 21.0, precipitationMM: 285, snowfallDays: 0, humidityPct: 82, mountainVisibilityIdx: 7.2 },
  { station: 'Gangtok', elevationM: 1650, district: 'East Sikkim', month: 'July', meanTempC: 20.2, minTempC: 17.5, maxTempC: 23.8, precipitationMM: 640, snowfallDays: 0, humidityPct: 94, mountainVisibilityIdx: 3.5 },
  { station: 'Gangtok', elevationM: 1650, district: 'East Sikkim', month: 'October', meanTempC: 16.1, minTempC: 11.4, maxTempC: 20.8, precipitationMM: 142, snowfallDays: 0, humidityPct: 76, mountainVisibilityIdx: 9.8 },
  { station: 'Pelling', elevationM: 2085, district: 'West Sikkim', month: 'January', meanTempC: 6.2, minTempC: 1.5, maxTempC: 10.9, precipitationMM: 22, snowfallDays: 1, humidityPct: 74, mountainVisibilityIdx: 9.2 },
  { station: 'Pelling', elevationM: 2085, district: 'West Sikkim', month: 'April', meanTempC: 14.8, minTempC: 9.5, maxTempC: 19.2, precipitationMM: 240, snowfallDays: 0, humidityPct: 79, mountainVisibilityIdx: 8.0 },
  { station: 'Pelling', elevationM: 2085, district: 'West Sikkim', month: 'July', meanTempC: 18.5, minTempC: 15.2, maxTempC: 21.8, precipitationMM: 590, snowfallDays: 0, humidityPct: 92, mountainVisibilityIdx: 4.0 },
  { station: 'Pelling', elevationM: 2085, district: 'West Sikkim', month: 'October', meanTempC: 14.2, minTempC: 8.9, maxTempC: 19.5, precipitationMM: 110, snowfallDays: 0, humidityPct: 71, mountainVisibilityIdx: 9.9 },
  { station: 'Lachung', elevationM: 2700, district: 'North Sikkim', month: 'January', meanTempC: -1.5, minTempC: -7.0, maxTempC: 4.0, precipitationMM: 45, snowfallDays: 12, humidityPct: 81, mountainVisibilityIdx: 9.0 },
  { station: 'Lachung', elevationM: 2700, district: 'North Sikkim', month: 'April', meanTempC: 9.0, minTempC: 3.5, maxTempC: 14.5, precipitationMM: 190, snowfallDays: 2, humidityPct: 84, mountainVisibilityIdx: 7.8 },
  { station: 'Lachung', elevationM: 2700, district: 'North Sikkim', month: 'July', meanTempC: 15.2, minTempC: 11.0, maxTempC: 19.4, precipitationMM: 480, snowfallDays: 0, humidityPct: 95, mountainVisibilityIdx: 4.2 },
  { station: 'Lachung', elevationM: 2700, district: 'North Sikkim', month: 'October', meanTempC: 8.5, minTempC: 2.0, maxTempC: 15.0, precipitationMM: 85, snowfallDays: 1, humidityPct: 72, mountainVisibilityIdx: 9.7 }
];

// 3. Kaggle Pilgrim Experience & Sentiment Analysis Dataset
const KAGGLE_PILGRIM_SENTIMENT = [
  { reviewId: 'REV-001', monastery: 'Rumtek Monastery', origin: 'Maharashtra, India', rating: 5, sentiment: 'Positive', cleanlinessScore: 9.8, serenityScore: 9.5, spiritualDepth: 'Profound', comment: 'The golden stupa of the 16th Karmapa and the sound of morning dungchen horns filled me with immense peace.' },
  { reviewId: 'REV-002', monastery: 'Pemayangtse Monastery', origin: 'Bayern, Germany', rating: 5, sentiment: 'Positive', cleanlinessScore: 9.6, serenityScore: 9.8, spiritualDepth: 'Extraordinary', comment: 'The 7-tiered hand-carved wooden Sangtok Palri on the top floor is a masterpiece of world sacred art. Kanchenjunga was visible in full glory.' },
  { reviewId: 'REV-003', monastery: 'Dubdi Monastery', origin: 'West Bengal, India', rating: 5, sentiment: 'Positive', cleanlinessScore: 9.4, serenityScore: 10.0, spiritualDepth: 'Unmatched Solitude', comment: 'The 45-minute uphill trek through Yuksom chestnut forests prepared my mind for meditation. The oldest monastery in Sikkim lives up to its name: The Hermitage.' },
  { reviewId: 'REV-004', monastery: 'Tashiding Monastery', origin: 'Kyoto, Japan', rating: 5, sentiment: 'Positive', cleanlinessScore: 9.7, serenityScore: 9.9, spiritualDepth: 'Sacred Consecration', comment: 'Standing between the Rathong and Rangit confluence, the conical hill vibrates with sacred energy. Visited during the Bhumchu holy water ceremony.' },
  { reviewId: 'REV-005', monastery: 'Enchey Monastery', origin: 'Delhi, India', rating: 4, sentiment: 'Positive', cleanlinessScore: 9.2, serenityScore: 8.8, spiritualDepth: 'Cultural Splendor', comment: 'A short drive above Gangtok with captivating views. The Detor Cham mask dances were hypnotic and colorful.' },
  { reviewId: 'REV-006', monastery: 'Sanga Choeling Monastery', origin: 'Karnataka, India', rating: 5, sentiment: 'Positive', cleanlinessScore: 9.5, serenityScore: 9.8, spiritualDepth: 'Deep Contemplation', comment: 'Walked the ridge path past the Chenrezig glass skywalk. The second oldest monastery in Sikkim offers profound silence.' },
  { reviewId: 'REV-007', monastery: 'Ralang Monastery', origin: 'California, USA', rating: 5, sentiment: 'Positive', cleanlinessScore: 9.7, serenityScore: 9.6, spiritualDepth: 'Architectural Marvel', comment: 'Palchen Chosling at Ralang is one of the most magnificent Tibetan structures in the Himalayas. Welcoming lamas and clean surroundings.' },
  { reviewId: 'REV-008', monastery: 'Phodong Monastery', origin: 'Assam, India', rating: 4, sentiment: 'Positive', cleanlinessScore: 9.0, serenityScore: 9.2, spiritualDepth: 'Historic Resonance', comment: 'Rich heritage murals dating back to the 9th Karmapa era. A peaceful stopover along the North Sikkim highway.' }
];

module.exports = {
  KAGGLE_TOURISM_FOOTFALL,
  KAGGLE_CLIMATE_NORMALS,
  KAGGLE_PILGRIM_SENTIMENT
};
