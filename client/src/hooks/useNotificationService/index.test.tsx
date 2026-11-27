import { act, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { NotificationType } from '@/enum';
import I18nProvider from '@/providers/I18nProvider';
import NotificationProvider from '@/providers/NotificationProvider';
import { useNotificationService } from '.';

function createNotificationWrapper(defaultDurationMs?: number) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <I18nProvider>
        <NotificationProvider defaultDurationMs={defaultDurationMs}>{children}</NotificationProvider>
      </I18nProvider>
    );
  };
}

describe('useNotificationService', () => {
  it('lança erro quando utilizado fora do NotificationProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      expect(() => renderHook(() => useNotificationService())).toThrow(
        'useNotificationService deve ser utilizado dentro de NotificationProvider.',
      );
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it('dispara toasts de success, error e warning com title e subtitle opcional', () => {
    const { result } = renderHook(() => useNotificationService(), {
      wrapper: createNotificationWrapper(0),
    });

    act(() => {
      result.current.success({ title: 'Salvo', subtitle: 'Alterações gravadas.' });
      result.current.error({ title: 'Falhou', subtitle: 'Tente novamente.' });
      result.current.warning({ title: 'Atenção' });
    });

    const successToast = screen.getByText('Salvo').closest('[data-toast-type]');
    expect(successToast?.getAttribute('data-toast-type')).toBe(NotificationType.SUCCESS);
    expect(screen.getByText('Alterações gravadas.')).toBeTruthy();

    const errorToast = screen.getByText('Falhou').closest('[data-toast-type]');
    expect(errorToast?.getAttribute('data-toast-type')).toBe(NotificationType.ERROR);
    expect(screen.getByText('Tente novamente.')).toBeTruthy();

    const warningToast = screen.getByText('Atenção').closest('[data-toast-type]');
    expect(warningToast?.getAttribute('data-toast-type')).toBe(NotificationType.WARNING);
  });

  it('permite fechar um toast pelo botão de fechar ou por dismiss', async () => {
    const user = userEvent.setup();
    const { result } = renderHook(() => useNotificationService(), {
      wrapper: createNotificationWrapper(0),
    });

    let secondId = '';
    act(() => {
      result.current.success({ title: 'Primeiro' });
      secondId = result.current.warning({ title: 'Segundo' });
    });

    const closeButtons = screen.getAllByRole('button', { name: 'Fechar notificação' });
    await user.click(closeButtons[0]);

    expect(screen.queryByText('Primeiro')).toBeNull();
    expect(screen.getByText('Segundo')).toBeTruthy();

    act(() => result.current.dismiss(secondId));
    expect(screen.queryByText('Segundo')).toBeNull();
  });

  it('remove o toast automaticamente após o tempo configurado', () => {
    vi.useFakeTimers();
    try {
      const { result } = renderHook(() => useNotificationService(), {
        wrapper: createNotificationWrapper(1500),
      });

      act(() => {
        result.current.success({ title: 'Temporário' });
      });

      expect(screen.getByText('Temporário')).toBeTruthy();

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      expect(screen.queryByText('Temporário')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
