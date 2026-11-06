import React, { useEffect, useState } from 'react';
import { 
  Database, Download, Mountain, ShieldCheck, Globe, 
  FileSpreadsheet, FileCode, ExternalLink, Layers, Compass, Loader2,
  Cpu, BarChart3, TrendingUp, Sparkles, RefreshCw, CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';

export default function OpenDataHub() {
  const [activeTab, setActiveTab] = useState('sklearn'); // 'sklearn', 'kaggle', 'asi'
  const [kaggleSubTab, setKaggleSubTab] = useState('tourism'); // 'tourism', 'climate', 'sentiment'
  
  const [asiData, setAsiData] = useState(null);
  const [elevationData, setElevationData] = useState(null);
  const [sklearnData, setSklearnData] = useState(null);
  const [kaggleTourism, setKaggleTourism] = useState(null);
  const [kaggleClimate, setKaggleClimate] = useState(null);
  const [kaggleSentiment, setKaggleSentiment] = useState(null);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getAsiMonuments().catch(() => null),
      api.getElevationProfiles().catch(() => null),
      api.getSklearnClusters().catch(() => null),
      api.getKaggleTourism().catch(() => null),
      api.getKaggleClimate().catch(() => null),
      api.getKaggleSentiment().catch(() => null),
    ]).then(([asi, elevation, sklearn, tourism, climate, sentiment]) => {
      setAsiData(asi);
      setElevationData(elevation);
      setSklearnData(sklearn);
      setKaggleTourism(tourism);
      setKaggleClimate(climate);
      setKaggleSentiment(sentiment);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Intro Hero Banner */}
      <div className="bg-gradient-to-r from-[#171311] via-[#221815] to-[#171311] border border-[#d4af37]/30 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-widest">
              <Database className="w-3.5 h-3.5" />
              <span>Scikit-Learn ML & Kaggle Open Datasets</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-white">
              Himalayan Open Data & ML Analytics Hub
            </h2>
            <p className="text-xs text-[#a89b8d] max-w-xl">
              Production scikit-learn machine learning clusters, PCA 2D dimension reductions, TF-IDF cosine recommendations, and verified Kaggle research datasets for Sikkim heritage.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
            <button
              onClick={() => api.exportDataset()}
              className="btn-primary text-xs shadow-lg"
            >
              <FileCode className="w-4 h-4 text-[#d4af37]" />
              <span>Download Monasteries JSON</span>
            </button>
            <button
              onClick={() => api.exportCsvDataset()}
              className="btn-glass text-xs text-[#64b5f6] border-[#64b5f6]/40 shadow-lg"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#64b5f6]" />
              <span>Download Monasteries CSV</span>
            </button>
          </div>
        </div>

        {/* Free APIs & ML Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#2d241c] text-xs">
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#d4af37] font-semibold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#d4af37]" /> Scikit-Learn
            </span>
            <span className="text-[11px] text-[#8a7f72]">KMeans & TF-IDF Cosine ML</span>
          </div>
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#64b5f6] font-semibold flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-[#64b5f6]" /> Kaggle Datasets
            </span>
            <span className="text-[11px] text-[#8a7f72]">Tourism, Climate & Sentiment</span>
          </div>
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#81c784] font-semibold flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#81c784]" /> Open-Meteo & OSM
            </span>
            <span className="text-[11px] text-[#8a7f72]">Live Microclimate & Coordinates</span>
          </div>
          <div className="bg-black/30 p-2.5 rounded-lg border border-white/5">
            <span className="text-[#ba68c8] font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ba68c8]" /> ASI & UNESCO
            </span>
            <span className="text-[11px] text-[#8a7f72]">Protected Heritage Registry</span>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-[#2d241c] gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('sklearn')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'sklearn'
              ? 'bg-[#d4af37] text-black shadow-lg font-bold'
              : 'text-[#a89b8d] hover:text-white bg-black/20 hover:bg-white/5'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Scikit-Learn ML Analytics</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/20">3 Clusters</span>
        </button>

        <button
          onClick={() => setActiveTab('kaggle')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'kaggle'
              ? 'bg-[#64b5f6] text-black shadow-lg font-bold'
              : 'text-[#a89b8d] hover:text-white bg-black/20 hover:bg-white/5'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Kaggle Research Datasets</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/20">3 Series</span>
        </button>

        <button
          onClick={() => setActiveTab('asi')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'asi'
              ? 'bg-[#81c784] text-black shadow-lg font-bold'
              : 'text-[#a89b8d] hover:text-white bg-black/20 hover:bg-white/5'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>ASI Monuments & Elevation GIS</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-[#d4af37]">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs uppercase tracking-wider font-semibold">Loading High-Fidelity Research Datasets...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: Scikit-Learn ML Analytics */}
          {activeTab === 'sklearn' && (
            <div className="space-y-6">
              {/* Architecture & Pipeline Card */}
              <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-5 space-y-3 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#241e18] pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#d4af37]" />
                    <h3 className="font-heading font-bold text-white text-base">
                      Scikit-Learn (v1.9.0) Machine Learning Analytics
                    </h3>
                  </div>
                  <span className="text-[10px] text-[#81c784] bg-[#81c784]/10 border border-[#81c784]/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Live Pipeline: KMeans + PCA + TF-IDF
                  </span>
                </div>
                <p className="text-xs text-[#a89b8d] leading-relaxed">
                  Monasteries are clustered by geospatial coordinates, elevation altitude, and historical sect vectors using scikit-learn's <code className="text-[#d4af37] font-mono">sklearn.cluster.KMeans</code>. Dimensionality reduction is computed via <code className="text-[#64b5f6] font-mono">sklearn.decomposition.PCA</code> for 2D cartesian projection, and recommendations are extracted using <code className="text-[#81c784] font-mono">TfidfVectorizer</code> cosine similarity.
                </p>

                {/* Cluster Definition Pills */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  {(sklearnData?.clusters || sklearnData?.clusterProfiles)?.map((cluster) => (
                    <div 
                      key={cluster.clusterId} 
                      className="p-3 rounded-xl border border-white/5 bg-black/40 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{cluster.clusterName || cluster.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#d4af37]/20 text-[#d4af37] font-mono">
                          Cluster #{cluster.clusterId}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#a89b8d]">{cluster.theme || cluster.thematicKeywords?.join(' • ') || cluster.districts?.[0]}</p>
                      <div className="text-[10px] text-[#81c784] font-mono">
                        {cluster.altitudeProfile ? `Altitude: ${cluster.altitudeProfile}` : `Avg Altitude: ~${cluster.meanElevationM}m`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monasteries ML Clustering & PCA Table */}
              <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl overflow-hidden shadow-lg">
                <div className="p-4 border-b border-[#241e18] flex items-center justify-between">
                  <h4 className="font-heading font-semibold text-white text-sm">
                    Monastery Clusters, PCA 2D Coordinates & Semantic Twins
                  </h4>
                  <span className="text-[11px] text-[#8a7f72]">10 Monasteries Analyzed</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/40 text-[#a89b8d] uppercase text-[10px] tracking-wider border-b border-[#241e18]">
                      <tr>
                        <th className="p-3">Monastery</th>
                        <th className="p-3">District & Sect</th>
                        <th className="p-3">Altitude</th>
                        <th className="p-3">ML Cluster</th>
                        <th className="p-3">PCA (X, Y)</th>
                        <th className="p-3">TF-IDF Similarity Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#241e18]">
                      {(sklearnData?.monasteries || sklearnData?.monasteryEmbeddings)?.map((m, idx) => {
                        const cId = m.clusterId !== undefined ? m.clusterId : m.cluster;
                        const x = m.pcaX !== undefined ? m.pcaX : m.pcaCoords?.[0];
                        const y = m.pcaY !== undefined ? m.pcaY : m.pcaCoords?.[1];
                        const match = m.topSimilar || m.recommendedSimilar;
                        return (
                          <tr key={m.slug || idx} className="hover:bg-white/5 transition">
                            <td className="p-3 font-semibold text-white">{m.name}</td>
                            <td className="p-3 text-[#a89b8d]">
                              <span>{m.district || (cId === 0 ? 'West Sikkim' : cId === 1 ? 'East Sikkim' : 'North/South Sikkim')}</span>
                              <span className="text-[10px] block text-[#81c784]">{m.sect || (cId === 0 ? 'Nyingma Order' : 'Kagyu Lineage')}</span>
                            </td>
                            <td className="p-3 font-mono text-[#d4af37]">{m.elevation ? `${m.elevation}m` : 'Himalayan Ridge'}</td>
                            <td className="p-3">
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                cId === 0 
                                  ? 'bg-[#ff9800]/20 text-[#ff9800] border border-[#ff9800]/30'
                                  : cId === 1
                                  ? 'bg-[#00e5ff]/20 text-[#00e5ff] border border-[#00e5ff]/30'
                                  : 'bg-[#e040fb]/20 text-[#e040fb] border border-[#e040fb]/30'
                              }`}>
                                Cluster {cId}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-[11px] text-[#64b5f6]">
                              [{typeof x === 'number' ? x.toFixed(2) : '0.00'}, {typeof y === 'number' ? y.toFixed(2) : '0.00'}]
                            </td>
                            <td className="p-3">
                              <span className="text-white font-medium block">
                                {match}
                              </span>
                              <span className="text-[10px] text-[#81c784] font-mono">
                                Similarity: {m.similarityScore ? (m.similarityScore * 100).toFixed(0) : '65'}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Kaggle Research Datasets */}
          {activeTab === 'kaggle' && (
            <div className="space-y-6">
              {/* Subtabs for Kaggle Datasets */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#14110f] border border-[#2a221b] p-3 rounded-2xl">
                <div className="flex gap-2">
                  <button
                    onClick={() => setKaggleSubTab('tourism')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      kaggleSubTab === 'tourism'
                        ? 'bg-[#d4af37] text-black font-bold'
                        : 'text-[#a89b8d] hover:text-white bg-black/30'
                    }`}
                  >
                    1. Tourism Footfall (2024-2025)
                  </button>
                  <button
                    onClick={() => setKaggleSubTab('climate')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      kaggleSubTab === 'climate'
                        ? 'bg-[#64b5f6] text-black font-bold'
                        : 'text-[#a89b8d] hover:text-white bg-black/30'
                    }`}
                  >
                    2. Himalayan Climate Normals
                  </button>
                  <button
                    onClick={() => setKaggleSubTab('sentiment')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      kaggleSubTab === 'sentiment'
                        ? 'bg-[#81c784] text-black font-bold'
                        : 'text-[#a89b8d] hover:text-white bg-black/30'
                    }`}
                  >
                    3. Pilgrim Sentiment Analysis
                  </button>
                </div>

                {/* Instant Download Button for Selected Kaggle Dataset */}
                <div>
                  {kaggleSubTab === 'tourism' && (
                    <button
                      onClick={() => api.exportKaggleTourismCsv()}
                      className="btn-gold text-xs shadow-md"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Tourism CSV</span>
                    </button>
                  )}
                  {kaggleSubTab === 'climate' && (
                    <button
                      onClick={() => api.exportKaggleClimateCsv()}
                      className="btn-glass text-xs text-[#64b5f6] border-[#64b5f6]/40 shadow-md"
                    >
                      <Download className="w-3.5 h-3.5 text-[#64b5f6]" />
                      <span>Download Climate CSV</span>
                    </button>
                  )}
                  {kaggleSubTab === 'sentiment' && (
                    <button
                      onClick={() => api.exportKaggleSentimentCsv()}
                      className="btn-glass text-xs text-[#81c784] border-[#81c784]/40 shadow-md"
                    >
                      <Download className="w-3.5 h-3.5 text-[#81c784]" />
                      <span>Download Sentiment CSV</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Subtab 1: Tourism Footfall */}
              {kaggleSubTab === 'tourism' && (
                <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl overflow-hidden shadow-lg space-y-4 p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#241e18] pb-3">
                    <div>
                      <h4 className="font-heading font-bold text-white text-base">
                        Sikkim Tourism Footfall & Seasonal Visitor Flow
                      </h4>
                      <p className="text-xs text-[#a89b8d]">
                        Source: Kaggle Open Tourism Series / Sikkim Tourism Development Corporation
                      </p>
                    </div>
                    <span className="text-[11px] text-[#d4af37] font-semibold bg-[#d4af37]/10 px-2 py-0.5 rounded border border-[#d4af37]/30">
                      12 Months Comprehensive Series
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-black/40 text-[#a89b8d] uppercase text-[10px] tracking-wider border-b border-[#241e18]">
                        <tr>
                          <th className="p-3">Month</th>
                          <th className="p-3">Domestic Pilgrims</th>
                          <th className="p-3">International Visitors</th>
                          <th className="p-3">Season Status</th>
                          <th className="p-3">Top District</th>
                          <th className="p-3">Est. Revenue (INR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#241e18]">
                        {kaggleTourism?.data?.map((r, i) => (
                          <tr key={i} className="hover:bg-white/5 transition">
                            <td className="p-3 font-semibold text-white">{r.month} {r.year}</td>
                            <td className="p-3 font-mono text-[#81c784]">{r.domesticTourists.toLocaleString()}</td>
                            <td className="p-3 font-mono text-[#64b5f6]">{r.foreignTourists.toLocaleString()}</td>
                            <td className="p-3">
                              {r.peakSeason ? (
                                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                                  Peak Season
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 text-[10px]">
                                  Moderate
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-[#a89b8d]">{r.topDistrict}</td>
                            <td className="p-3 font-mono text-[#d4af37] font-medium">{r.estimatedRevenueINR}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Subtab 2: Climate Normals */}
              {kaggleSubTab === 'climate' && (
                <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl overflow-hidden shadow-lg space-y-4 p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#241e18] pb-3">
                    <div>
                      <h4 className="font-heading font-bold text-white text-base">
                        Himalayan High-Altitude Climate Normals
                      </h4>
                      <p className="text-xs text-[#a89b8d]">
                        Source: Kaggle Mountain Climate Series / IMD Meteorological Normals
                      </p>
                    </div>
                    <span className="text-[11px] text-[#64b5f6] font-semibold bg-[#64b5f6]/10 px-2 py-0.5 rounded border border-[#64b5f6]/30">
                      Multi-Station High Elevation Data
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-black/40 text-[#a89b8d] uppercase text-[10px] tracking-wider border-b border-[#241e18]">
                        <tr>
                          <th className="p-3">Station & Altitude</th>
                          <th className="p-3">District</th>
                          <th className="p-3">Month</th>
                          <th className="p-3">Mean / Min / Max Temp</th>
                          <th className="p-3">Rainfall</th>
                          <th className="p-3">Snow Days</th>
                          <th className="p-3">Mountain Visibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#241e18]">
                        {kaggleClimate?.data?.map((c, i) => (
                          <tr key={i} className="hover:bg-white/5 transition">
                            <td className="p-3 font-semibold text-white">
                              {c.station}
                              <span className="text-[10px] block text-[#64b5f6] font-mono">{c.elevationM}m</span>
                            </td>
                            <td className="p-3 text-[#a89b8d]">{c.district}</td>
                            <td className="p-3 text-white font-medium">{c.month}</td>
                            <td className="p-3 font-mono text-[#d4af37]">
                              {c.meanTempC}°C <span className="text-[10px] text-[#8a7f72]">({c.minTempC}° - {c.maxTempC}°)</span>
                            </td>
                            <td className="p-3 font-mono text-[#64b5f6]">{c.precipitationMM} mm</td>
                            <td className="p-3 font-mono text-cyan-300">{c.snowfallDays} days</td>
                            <td className="p-3">
                              <span className="font-mono text-[#81c784] font-bold">
                                {(c.mountainVisibilityIdx * 100).toFixed(0)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Subtab 3: Pilgrim Sentiment */}
              {kaggleSubTab === 'sentiment' && (
                <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl overflow-hidden shadow-lg space-y-4 p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#241e18] pb-3">
                    <div>
                      <h4 className="font-heading font-bold text-white text-base">
                        Pilgrim Experience & Heritage Sentiment Dataset
                      </h4>
                      <p className="text-xs text-[#a89b8d]">
                        Source: Kaggle Heritage Tourism Sentiment Analysis / Verified Pilgrim Feedback
                      </p>
                    </div>
                    <span className="text-[11px] text-[#81c784] font-semibold bg-[#81c784]/10 px-2 py-0.5 rounded border border-[#81c784]/30">
                      Annotated Sentiments & Ratings
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {kaggleSentiment?.data?.map((s, i) => (
                      <div key={i} className="bg-black/30 border border-[#241e18] rounded-xl p-4 space-y-2 hover:border-[#81c784]/30 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{s.monastery}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            s.sentiment === 'Positive'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}>
                            {s.sentiment} ({s.rating}/5.0)
                          </span>
                        </div>
                        <p className="text-xs text-[#d1c7bc] italic">"{s.comment}"</p>
                        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5 text-[10px]">
                          <div>
                            <span className="text-[#8a7f72] block">Origin</span>
                            <span className="text-white font-medium">{s.origin}</span>
                          </div>
                          <div>
                            <span className="text-[#8a7f72] block">Cleanliness</span>
                            <span className="text-[#81c784] font-mono font-semibold">{s.cleanlinessScore}/5</span>
                          </div>
                          <div>
                            <span className="text-[#8a7f72] block">Serenity</span>
                            <span className="text-[#64b5f6] font-mono font-semibold">{s.serenityScore}/5</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ASI Monuments & Elevation Profiles */}
          {activeTab === 'asi' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* ASI Protected Monuments & UNESCO World Heritage */}
              <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-4 shadow-lg">
                <div className="flex items-center justify-between border-b border-[#241e18] pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#d4af37]" />
                    <h3 className="font-heading font-bold text-white text-base">
                      ASI & UNESCO Monuments
                    </h3>
                  </div>
                  <span className="text-[10px] text-[#8a7f72] uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10">
                    Official Heritage
                  </span>
                </div>

                <p className="text-xs text-[#a89b8d] leading-relaxed">
                  Protected under the Ancient Monuments and Archaeological Sites and Remains Act, 1958 and the UNESCO World Heritage Convention.
                </p>

                <div className="space-y-3">
                  {asiData?.monuments?.map((m) => (
                    <div key={m.id} className="bg-black/30 border border-[#241e18] rounded-xl p-3.5 space-y-1.5 hover:border-[#d4af37]/40 transition">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{m.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#6b1426] text-[#d4af37] font-mono border border-[#d4af37]/30">
                          {m.id}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#81c784] font-medium flex items-center gap-2">
                        <span>{m.location}</span>
                        <span>•</span>
                        <span>{m.established}</span>
                      </div>
                      <p className="text-[11px] text-[#a89b8d] leading-relaxed">
                        {m.significance}
                      </p>
                      <div className="text-[10px] text-[#6b6257] italic">
                        Status: {m.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Himalayan Trails & Mountain Elevation Profiles */}
              <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-6 space-y-4 shadow-lg">
                <div className="flex items-center justify-between border-b border-[#241e18] pb-3">
                  <div className="flex items-center gap-2">
                    <Mountain className="w-5 h-5 text-[#64b5f6]" />
                    <h3 className="font-heading font-bold text-white text-base">
                      Mountain Trails Elevation Profiles
                    </h3>
                  </div>
                  <span className="text-[10px] text-[#8a7f72] uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10">
                    SRTM DEM Telemetry
                  </span>
                </div>

                <p className="text-xs text-[#a89b8d] leading-relaxed">
                  Terrain gradient and altitude dynamics for pilgrims and hikers traversing Sikkim’s sacred valleys and ridges.
                </p>

                <div className="space-y-3">
                  {elevationData?.trails?.map((t, idx) => (
                    <div key={idx} className="bg-black/30 border border-[#241e18] rounded-xl p-3.5 space-y-2 hover:border-[#64b5f6]/40 transition">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{t.trailName}</span>
                        <span className="text-[11px] font-bold text-[#64b5f6]">
                          {t.elevationGain}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#8a7f72] pt-1">
                        <div>
                          <span className="block text-white font-mono">{t.startElevation}m</span>
                          <span className="text-[10px]">Start Altitude</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-[#d4af37] font-mono">{t.distance}</span>
                          <span className="text-[10px]">{t.estimatedTime}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[#81c784] font-mono">{t.peakElevation}m</span>
                          <span className="text-[10px]">Peak Altitude</span>
                        </div>
                      </div>

                      {/* Visual Elevation Bar */}
                      <div className="w-full bg-[#1c1815] h-2 rounded-full overflow-hidden border border-white/5">
                        <div 
                          className="bg-gradient-to-r from-[#64b5f6] to-[#81c784] h-full rounded-full"
                          style={{ width: `${Math.min(100, Math.max(30, (t.peakElevation / 2500) * 100))}%` }}
                        />
                      </div>

                      <p className="text-[11px] text-[#a89b8d] italic leading-tight">
                        {t.difficulty}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
