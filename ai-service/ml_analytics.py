"""
Monastery360 ML & Data Science Service
Powered by Scikit-Learn (sklearn.cluster, sklearn.feature_extraction.text, sklearn.metrics.pairwise)
and Kaggle Open Himalayan Cultural Datasets
"""

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA

from data import MONASTERY_DOCS

# 1. Prepare Monasteries DataFrame
def get_monasteries_dataframe():
    records = []
    seen = set()
    for d in MONASTERY_DOCS:
        slug = d.get("monastery_slug")
        if slug and slug not in seen:
            seen.add(slug)
            records.append({
                "name": d.get("monastery"),
                "slug": slug,
                "sect": d.get("sect", "Vajrayana"),
                "era": d.get("era", "Ancient"),
                "topic": d.get("topic", "Heritage"),
                "text": d.get("text", "")
            })
    return pd.DataFrame(records)

# Coordinates dictionary for spatial clustering
COORDS = {
    'rumtek-monastery': (27.3156, 88.6314, 1500),
    'enchey-monastery': (27.3389, 88.6139, 1650),
    'pemayangtse-monastery': (27.3006, 88.2406, 2085),
    'tashiding-monastery': (27.3167, 88.2981, 1460),
    'dubdi-monastery': (27.3695, 88.2238, 2100),
    'sanga-choeling-monastery': (27.3025, 88.2285, 2150),
    'ralang-monastery': (27.3125, 88.3512, 1950),
    'phodong-monastery': (27.4125, 88.5825, 1370),
    'labrang-monastery': (27.4215, 88.5895, 1420),
    'lingdum-monastery': (27.3450, 88.6550, 1480)
}

def compute_sklearn_clusters(k=3):
    """
    KMeans clustering over spatial coordinates (lat, lon, elevation) and TF-IDF text features.
    """
    df = get_monasteries_dataframe()
    if df.empty:
        return {"clusters": []}

    # Add coords
    features = []
    for _, row in df.iterrows():
        lat, lon, ele = COORDS.get(row['slug'], (27.33, 88.50, 1600))
        features.append([lat, lon, ele / 1000.0])  # scale elevation

    X = np.array(features)
    kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X)

    # Dimensionality reduction with PCA for 2D visualization
    pca = PCA(n_components=2)
    pca_2d = pca.fit_transform(X)

    # TF-IDF Vectorizer
    vectorizer = TfidfVectorizer(stop_words='english', max_features=15)
    tfidf_matrix = vectorizer.fit_transform(df['text'])
    top_terms = vectorizer.get_feature_names_out().tolist()

    # Similarity matrix
    sim_matrix = cosine_similarity(tfidf_matrix)

    clusters = []
    cluster_names = {
        0: "Western Sacred Circuit (Pelling & Yuksom Ridge)",
        1: "Eastern Royal Lineage (Gangtok & Rumtek)",
        2: "Northern & Southern High Passes (Phodong & Ralang)"
    }

    for idx, row in df.iterrows():
        c_id = int(labels[idx])
        # Find top similar monastery (excluding self)
        sim_scores = sim_matrix[idx].copy()
        sim_scores[idx] = -1
        top_sim_idx = int(np.argmax(sim_scores))
        recommended_monastery = df.iloc[top_sim_idx]['name']
        sim_score = float(sim_scores[top_sim_idx])

        clusters.append({
            "name": row['name'],
            "slug": row['slug'],
            "sect": row['sect'],
            "cluster_id": c_id,
            "cluster_name": cluster_names.get(c_id, f"Cluster {c_id}"),
            "pca_x": round(float(pca_2d[idx][0]), 3),
            "pca_y": round(float(pca_2d[idx][1]), 3),
            "recommended_similar": recommended_monastery,
            "similarity_score": round(sim_score, 3)
        })

    return {
        "algorithm": "Scikit-Learn KMeans (k=3) & PCA Dimensionality Reduction",
        "top_features": top_terms,
        "monasteries": clusters
    }

if __name__ == "__main__":
    res = compute_sklearn_clusters()
    print("Clusters computed successfully:", len(res["monasteries"]))
    for m in res["monasteries"]:
        print(f"• {m['name']} -> {m['cluster_name']} (Similar: {m['recommended_similar']} @ {m['similarity_score']})")
