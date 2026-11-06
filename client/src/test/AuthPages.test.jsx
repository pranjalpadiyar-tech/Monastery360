import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';

describe('Auth Pages Requirements', () => {
  it('renders LoginPage with "Enter your gmail" and "Continue with Google", without Quick Demo Access', () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );

    // Check placeholder
    const emailInput = screen.getByPlaceholderText('Enter your gmail');
    expect(emailInput).toBeInTheDocument();

    // Check "Continue with Google"
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();

    // Check that Quick Demo Access is completely removed
    expect(screen.queryByText(/Quick Demo Access/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/tenzing@monastery360.org/i)).not.toBeInTheDocument();
  });

  it('renders SignupPage with "Enter your name", "Enter your email", "Continue with Google" and without Account Role selector', () => {
    render(
      <BrowserRouter>
        <SignupPage />
      </BrowserRouter>
    );

    // Check placeholders
    expect(screen.getByPlaceholderText('Enter your name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();

    // Check "Continue with Google"
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();

    // Check that Account Role selector is removed
    expect(screen.queryByText('Account Role')).not.toBeInTheDocument();
    expect(screen.queryByText('Visitor (General Explorer)')).not.toBeInTheDocument();
  });
});
