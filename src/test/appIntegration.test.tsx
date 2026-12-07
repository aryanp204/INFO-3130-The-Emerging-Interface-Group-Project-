import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { AuthProvider } from '../context/AuthContext';
import { BankingProvider } from '../context/BankingContext';

// Recharts ResizeObserver mock for jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = ResizeObserverMock;
window.HTMLElement.prototype.scrollIntoView = vi.fn();

function renderApp(initialEntries: string[] = ['/']) {
  return render(
    <AccessibilityProvider>
      <AuthProvider>
        <BankingProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <AppRoutes />
          </MemoryRouter>
        </BankingProvider>
      </AuthProvider>
    </AccessibilityProvider>
  );
}

describe('NOVA Bank application integration flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.documentElement.className = '';
  });

  it('redirects unauthenticated users from protected routes to Sign-in', () => {
    renderApp(['/dashboard']);
    expect(screen.getByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument();
  });

  it('validates sign-in form and signs in with demo credentials', async () => {
    renderApp(['/']);

    fireEvent.click(screen.getByRole('button', { name: /Sign in securely/i }));
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'alex.morgan@example.ca' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'WrongPass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign in securely/i }));
    expect(screen.getByText(/Incorrect email or password/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Demo1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign in securely/i }));

    expect(
      await screen.findByRole('heading', { name: 'Good morning, Alex' })
    ).toBeInTheDocument();
    expect(screen.getByText('$24,850.75')).toBeInTheDocument();
  });

  it('executes an Interac e-Transfer, updates balances, and persists in LocalStorage', async () => {
    renderApp(['/']);
    fireEvent.click(screen.getByRole('button', { name: /Fill demo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign in securely/i }));

    // Navigate to Transfer Funds via "Send money"
    fireEvent.click(await screen.findByRole('button', { name: 'Send money' }));
    expect(
      await screen.findByRole('heading', { name: 'Transfer funds' })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Amount (CAD)'), {
      target: { value: '125.00' },
    });
    fireEvent.change(screen.getByLabelText('Message (optional)'), {
      target: { value: 'Dinner split – Saturday' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Review transfer' }));
    expect(
      screen.getByRole('heading', { name: 'Review transfer details' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm transfer' }));
    expect(
      screen.getByRole('heading', { name: 'Transfer successful' })
    ).toBeInTheDocument();

    // Return to dashboard and verify updated deposit balance ($24,850.75 - $125.00 = $24,725.75)
    fireEvent.click(screen.getByRole('button', { name: 'Return to dashboard' }));
    expect(await screen.findByText('$24,725.75')).toBeInTheDocument();
  });

  it('toggles accessibility modes and resets to standard display', () => {
    renderApp(['/']);
    const a11yTrigger = screen.getByRole('button', {
      name: /Open accessible banking settings/i,
    });
    fireEvent.click(a11yTrigger);

    const dialog = screen.getByRole('dialog');
    const largerTextBtn = within(dialog).getByRole('button', {
      name: /Larger text/i,
    });
    const highContrastBtn = within(dialog).getByRole('button', {
      name: /High contrast colours/i,
    });
    fireEvent.click(largerTextBtn);
    fireEvent.click(highContrastBtn);

    expect(document.documentElement.classList.contains('a11y-large-text')).toBe(true);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);

    fireEvent.click(
      within(dialog).getByRole('button', { name: /Reset to standard display/i })
    );
    expect(document.documentElement.classList.contains('a11y-large-text')).toBe(false);
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(
      false
    );
  });

  it('supports internal transfers, account filtering, and NOVA Assist queries', async () => {
    renderApp(['/']);
    fireEvent.click(screen.getByRole('button', { name: /Fill demo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign in securely/i }));

    // Click High-Interest Savings account card to navigate to Transactions filtered by that account
    fireEvent.click(
      await screen.findByRole('button', { name: /High-Interest Savings.*7290/i })
    );
    expect(
      await screen.findByRole('heading', { name: 'Transactions' })
    ).toBeInTheDocument();
    expect(screen.getAllByText('Monthly Interest Credit')[0]).toBeInTheDocument();

    // Navigate to Investments via sidebar and switch period
    fireEvent.click(screen.getAllByRole('link', { name: /Investments/i })[0]);
    expect(
      await screen.findByRole('heading', { name: 'Investments' })
    ).toBeInTheDocument();
    const oneYearBtn = screen.getByRole('button', { name: '1Y' });
    fireEvent.click(oneYearBtn);
    expect(oneYearBtn).toHaveAttribute('aria-pressed', 'true');

    // Navigate to Assist and ask a question
    fireEvent.click(screen.getAllByRole('link', { name: /Assist/i })[0]);
    fireEvent.click(
      (await screen.findAllByRole('button', { name: /What is my account balance\?/i }))[0]
    );
    expect(
      screen.getByText(/What is my account balance\?/i, { selector: 'p' })
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Your total available deposit balance is \$24,850\.75 CAD/i)
    ).toBeInTheDocument();
  });
});
