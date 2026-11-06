import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AboutProjectPage from '../pages/AboutProjectPage';

describe('AboutProjectPage Component', () => {
  it('renders Project Vision and Capstone details without errors', () => {
    render(
      <BrowserRouter>
        <AboutProjectPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Digitize and Showcase Monasteries of Sikkim/i)).toBeInTheDocument();
    expect(screen.getByText(/Major Capstone Project/i)).toBeInTheDocument();
    expect(screen.getByText(/The Problem Statement/i)).toBeInTheDocument();
    expect(screen.getByText(/Explore All Digitized Monasteries/i)).toBeInTheDocument();
  });
});
