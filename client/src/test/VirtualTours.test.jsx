import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import PannellumViewer from '../components/PannellumViewer';

describe('PannellumViewer Multi-Scene Tour Suite', () => {
  const mockTours = [
    {
      id: 'tour_1',
      title: 'Main Prayer Hall & Relic Altar',
      roomName: 'Main Sanctuary',
      panoramaUrl: 'https://pannellum.org/images/alma.jpg',
      thumbnailUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80',
      description: 'Sacred chanting hall with 16th century relics.',
      hotspots: [{ pitch: 0, yaw: 0, text: 'Main Golden Buddha' }]
    },
    {
      id: 'tour_2',
      title: 'Sacred Cham Mask Dance Courtyard',
      roomName: 'Cham Arena',
      panoramaUrl: 'https://pannellum.org/images/cerro-toco-0.jpg',
      thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80',
      description: 'Stone courtyard where annual Cham dances take place.',
      hotspots: [{ pitch: 5, yaw: 45, text: 'Cham stage center' }]
    },
    {
      id: 'tour_3',
      title: 'Ancient Scripture Vault',
      roomName: 'Scripture Vault',
      panoramaUrl: 'https://pannellum.org/images/jfk.jpg',
      thumbnailUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
      description: 'Preserving over 1,000 Tibetan woodblock scriptures.',
      hotspots: []
    }
  ];

  it('renders viewpoints counter and multiple rooms correctly', () => {
    render(<PannellumViewer tours={mockTours} title="Rumtek Monastery" />);

    expect(screen.getByText(/Viewpoint 1 of 3/i)).toBeInTheDocument();
    expect(screen.getByText(/Main Prayer Hall & Relic Altar/i)).toBeInTheDocument();
    expect(screen.getByText(/Available 360° Panoramic Viewpoints \(3 Scenes\)/i)).toBeInTheDocument();
  });

  it('switches viewpoints when thumbnail card is clicked', () => {
    render(<PannellumViewer tours={mockTours} title="Rumtek Monastery" />);

    // Click on the Cham Arena card
    const chamCards = screen.getAllByText(/Cham Arena/i);
    expect(chamCards.length).toBeGreaterThan(0);
    fireEvent.click(chamCards[0]);

    // Should now indicate Viewpoint 2 of 3
    expect(screen.getByText(/Viewpoint 2 of 3/i)).toBeInTheDocument();
  });

  it('navigates through next and previous buttons', () => {
    render(<PannellumViewer tours={mockTours} title="Rumtek Monastery" />);

    const nextBtn = screen.getByTitle(/Next 360 Viewpoint/i);
    fireEvent.click(nextBtn);
    expect(screen.getByText(/Viewpoint 2 of 3/i)).toBeInTheDocument();

    const prevBtn = screen.getByTitle(/Previous 360 Viewpoint/i);
    fireEvent.click(prevBtn);
    expect(screen.getByText(/Viewpoint 1 of 3/i)).toBeInTheDocument();
  });
});
