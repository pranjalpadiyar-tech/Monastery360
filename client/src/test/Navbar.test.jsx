import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';

test('renders Monastery360 brand name in Navbar', () => {
  render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  );

  const brand = screen.getByText(/MONASTERY/i);
  expect(brand).toBeInTheDocument();
});
