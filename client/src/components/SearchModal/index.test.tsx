import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { AxiosAdapter } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { httpClient } from '@/api/baseApi';
import { HighlightIcon, HttpStatus, ProductCategory } from '@/enum';
import SearchProvider from '@/providers/SearchProvider';
import { createAxiosResponse, createWrapper } from '@/test/utils';

describe('SearchProvider & SearchModal (Ctrl+K / ⌘K)', () => {
  it('abre com Ctrl+K ou Command+K, exibe resultados e fecha com Escape', async () => {
    httpClient.defaults.adapter = vi.fn<AxiosAdapter>(async (config) =>
      createAxiosResponse(config, HttpStatus.OK, {
        products: [
          {
            id: 'prod-1',
            slug: 'macbook-pro-16-m3',
            name: 'MACBOOK PRO 16" M3',
            subtitle: '18GB RAM • 512GB SSD',
            category: ProductCategory.COMPUTERS,
            description: 'Notebook Pro.',
            priceCents: 1849900,
            rating: 4.9,
            stock: 5,
            imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
            highlights: [{ icon: HighlightIcon.CPU, label: 'Chip M3 Pro' }],
          },
        ],
      }),
    );

    const { Wrapper } = createWrapper();
    render(
      <Wrapper>
        <SearchProvider>
          <div>Conteúdo</div>
        </SearchProvider>
      </Wrapper>,
    );

    expect(screen.queryByRole('dialog')).toBeNull();

    // Ctrl+K
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(await screen.findByText('MACBOOK PRO 16" M3')).toBeTruthy();

    // Escape fecha
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    // Command+K (macOS / iOS)
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });
});
