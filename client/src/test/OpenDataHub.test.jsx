import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import OpenDataHub from '../components/OpenDataHub';

// Mock API calls
vi.mock('../services/api', () => ({
  api: {
    getAsiMonuments: vi.fn().mockResolvedValue({ monuments: [] }),
    getElevationProfiles: vi.fn().mockResolvedValue({ trails: [] }),
    getSklearnClusters: vi.fn().mockResolvedValue({ clusters: [], monasteries: [] }),
    getKaggleTourism: vi.fn().mockResolvedValue({ data: [] }),
    getKaggleClimate: vi.fn().mockResolvedValue({ data: [] }),
    getKaggleSentiment: vi.fn().mockResolvedValue({ data: [] }),
    exportDataset: vi.fn(),
    exportCsvDataset: vi.fn(),
    exportKaggleTourismCsv: vi.fn(),
    exportKaggleClimateCsv: vi.fn(),
    exportKaggleSentimentCsv: vi.fn()
  }
}));

describe('OpenDataHub Component', () => {
  it('renders hero title and tabs for Scikit-Learn and Kaggle datasets', () => {
    render(<OpenDataHub />);

    expect(screen.getByText(/Himalayan Open Data & ML Analytics Hub/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Scikit-Learn ML Analytics/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Kaggle Research Datasets/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ASI Monuments & Elevation GIS/i })).toBeInTheDocument();
  });
});
