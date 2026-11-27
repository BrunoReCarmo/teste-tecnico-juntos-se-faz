import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AxiosAdapter } from 'axios';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { httpClient } from '@/api/baseApi';
import type { Product } from '@/api/useProducts';
import { HighlightIcon, HttpStatus, NotificationType, ProductCategory, ProductEndpoint, ServerErrorCode, ThemeMode } from '@/enum';
import { useCart } from '@/hooks/useCart';
import { useTheme } from '@/hooks/useTheme';
import AuthProvider from '@/providers/AuthProvider';
import CartProvider from '@/providers/CartProvider';
import ThemeProvider from '@/providers/ThemeProvider';
import { createAxiosHttpError, createAxiosResponse, createWrapper } from '@/test/utils';

const SAMPLE_PRODUCT: Product = {
  id: 'prod-1',
  slug: 'apple-airpods-pro-2',
  name: 'APPLE AIRPODS PRO 2',
  subtitle: 'USB-C • Cancelamento Ativo',
  category: ProductCategory.AUDIO,
  description: 'Fones com ANC.',
  priceCents: 189900,
  rating: 4.8,
  stock: 1,
  imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
  highlights: [{ icon: HighlightIcon.AUDIO, label: 'ANC Adaptativo' }],
};

describe('ThemeProvider (Dark / Light mode)', () => {
  it('inicia em dark mode e alterna para light mode atualizando data-theme', () => {
    function Wrapper({ children }: { children: ReactNode }) {
      return <ThemeProvider>{children}</ThemeProvider>;
    }

    const { result } = renderHook(() => useTheme(), { wrapper: Wrapper });

    expect(result.current.theme).toBe(ThemeMode.DARK);
    expect(document.documentElement.dataset.theme).toBe(ThemeMode.DARK);

    act(() => result.current.toggleTheme());

    expect(result.current.theme).toBe(ThemeMode.LIGHT);
    expect(document.documentElement.dataset.theme).toBe(ThemeMode.LIGHT);

    act(() => result.current.setTheme(ThemeMode.DARK));
  });
});

describe('CartProvider (validação de estoque no back-end)', () => {
  it('valida no endpoint /cart/validate antes de adicionar e exibe warning ao exceder estoque', async () => {
    httpClient.defaults.adapter = vi.fn<AxiosAdapter>(async (config) => {
      if (config.url === ProductEndpoint.CART_VALIDATE) {
        const body = JSON.parse(String(config.data)) as { productId: string; quantity: number };
        if (body.quantity > SAMPLE_PRODUCT.stock) {
          throw createAxiosHttpError(config, 409, {
            error: {
              code: ServerErrorCode.OUT_OF_STOCK,
              message: 'Estoque insuficiente. Disponível: 1 unidade(s).',
            },
          });
        }
        return createAxiosResponse(config, HttpStatus.OK, {
          available: true,
          product: SAMPLE_PRODUCT,
          requestedQuantity: body.quantity,
          remainingStock: SAMPLE_PRODUCT.stock - body.quantity,
        });
      }
      return createAxiosResponse(config, HttpStatus.OK, {});
    });

    const { Wrapper } = createWrapper();
    const user = userEvent.setup();

    function TestHarness() {
      const { addItem, totalItems } = useCart();
      return (
        <div>
          <span data-testid="count">{totalItems}</span>
          <button type="button" onClick={() => void addItem(SAMPLE_PRODUCT, 1)}>
            Adicionar
          </button>
        </div>
      );
    }

    render(
      <Wrapper>
        <AuthProvider>
          <CartProvider>
            <TestHarness />
          </CartProvider>
        </AuthProvider>
      </Wrapper>,
    );

    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    await waitFor(() => expect(screen.getByTestId('count').textContent).toBe('1'));

    // Segunda tentativa excede estoque (1) -> back retorna 409 OUT_OF_STOCK -> toast de warning
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    const warningToast = (await screen.findByText('Estoque indisponível')).closest('[data-toast-type]');
    expect(warningToast?.getAttribute('data-toast-type')).toBe(NotificationType.WARNING);
    expect(screen.getByTestId('count').textContent).toBe('1');
  });
});
