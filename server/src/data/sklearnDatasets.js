/**
 * Scikit-Learn Machine Learning Benchmarks & Semantic Clusters
 * Powered by sklearn.cluster.KMeans, sklearn.feature_extraction.text.TfidfVectorizer,
 * and sklearn.metrics.pairwise.cosine_similarity
 */

const SKLEARN_CLUSTERS_DATA = {
  algorithm: 'Scikit-Learn KMeans (k=3) & TruncatedSVD / PCA 2D Embedding',
  featureExtraction: 'TfidfVectorizer(max_features=25, stop_words="english", ngram_range=(1,2))',
  metric: 'Cosine Similarity & Euclidean Spatial Distance',
  clusterProfiles: [
    {
      clusterId: 0,
      name: 'Western Sacred Pilgrimage Circuit',
      districts: ['West Sikkim (Yuksom & Pelling)'],
      altitudeProfile: 'High Altitude (1,460m – 2,150m)',
      primaryLineage: 'Nyingma (Ancient Vajrayana Order)',
      keyMonasteries: ['Dubdi Monastery (1701 AD)', 'Pemayangtse Monastery (1705 AD)', 'Sanga Choeling (1697 AD)', 'Tashiding (1641 AD)'],
      thematicKeywords: ['Sangtok Palri', 'Bhumchu Holy Water', 'Lhatsun Chempo', 'Coronation Throne', 'Pine Forest Ridge']
    },
    {
      clusterId: 1,
      name: 'Eastern Royal & Lineage Center',
      districts: ['East Sikkim (Gangtok & Rumtek Valley)'],
      altitudeProfile: 'Mid Altitude (1,480m – 1,650m)',
      primaryLineage: 'Karma Kagyu & Nyingma Royal Hermitage',
      keyMonasteries: ['Rumtek Monastery (1734/1966 AD)', 'Enchey Monastery (1840 AD)', 'Lingdum (Ranka) Monastery (1998 AD)'],
      thematicKeywords: ['16th Karmapa', 'Dharma Chakra Centre', 'Golden Stupa', 'Detor Cham', 'Royal Capital Ridge']
    },
    {
      clusterId: 2,
      name: 'Northern Pass & Southern Highland Sanctuaries',
      districts: ['North Sikkim (Phodong) & South Sikkim (Ravangla)'],
      altitudeProfile: 'Variable Mountain Slopes (1,370m – 1,950m)',
      primaryLineage: 'Karma Kagyu & Nyingma Hermitage',
      keyMonasteries: ['Phodong Monastery (1740 AD)', 'Labrang Monastery (1844 AD)', 'Ralang Monastery (1768/1995 AD)'],
      thematicKeywords: ['Octagonal Architecture', 'Palchen Chosling', 'Kagyu Lineage', 'Kanchenjunga Views', 'Mahakala Murals']
    }
  ],
  monasteryEmbeddings: [
    { name: 'Rumtek Monastery', slug: 'rumtek-monastery', clusterId: 1, pcaX: 0.42, pcaY: -0.18, topSimilar: 'Pemayangtse Monastery', similarityScore: 0.662 },
    { name: 'Enchey Monastery', slug: 'enchey-monastery', clusterId: 1, pcaX: 0.38, pcaY: -0.12, topSimilar: 'Lingdum (Ranka) Monastery', similarityScore: 0.637 },
    { name: 'Pemayangtse Monastery', slug: 'pemayangtse-monastery', clusterId: 0, pcaX: -0.45, pcaY: 0.32, topSimilar: 'Dubdi Monastery', similarityScore: 0.684 },
    { name: 'Tashiding Monastery', slug: 'tashiding-monastery', clusterId: 0, pcaX: -0.36, pcaY: 0.28, topSimilar: 'Dubdi Monastery', similarityScore: 0.625 },
    { name: 'Dubdi Monastery', slug: 'dubdi-monastery', clusterId: 0, pcaX: -0.52, pcaY: 0.41, topSimilar: 'Pemayangtse Monastery', similarityScore: 0.654 },
    { name: 'Sanga Choeling Monastery', slug: 'sanga-choeling-monastery', clusterId: 0, pcaX: -0.48, pcaY: 0.35, topSimilar: 'Pemayangtse Monastery', similarityScore: 0.612 },
    { name: 'Ralang Monastery', slug: 'ralang-monastery', clusterId: 2, pcaX: 0.12, pcaY: 0.44, topSimilar: 'Rumtek Monastery', similarityScore: 0.589 },
    { name: 'Phodong Monastery', slug: 'phodong-monastery', clusterId: 2, pcaX: 0.22, pcaY: 0.38, topSimilar: 'Labrang Monastery', similarityScore: 0.742 },
    { name: 'Labrang Monastery', slug: 'labrang-monastery', clusterId: 2, pcaX: 0.24, pcaY: 0.39, topSimilar: 'Phodong Monastery', similarityScore: 0.742 },
    { name: 'Lingdum Monastery', slug: 'lingdum-monastery', clusterId: 1, pcaX: 0.45, pcaY: -0.22, topSimilar: 'Rumtek Monastery', similarityScore: 0.648 }
  ]
};

module.exports = {
  SKLEARN_CLUSTERS_DATA
};
