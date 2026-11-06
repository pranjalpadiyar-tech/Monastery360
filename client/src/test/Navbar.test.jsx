import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';

test('renders Monastery360 brand name and navigation without Project Vision', () => {
  render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  );

  const brand = screen.getByText(/MONASTERY/i);
  expect(brand).toBeInTheDocument();

  // Project Vision must NOT be present
  expect(screen.queryByText(/Project Vision/i)).toBeNull();

  // Core navigation must be present
  expect(screen.getByText(/Monasteries/i)).toBeInTheDocument();
  expect(screen.getByText(/360° Tours/i)).toBeInTheDocument();
  expect(screen.getByText(/Interactive Map/i)).toBeInTheDocument();
  expect(screen.getByText(/Sacred Archive/i)).toBeInTheDocument();
});
