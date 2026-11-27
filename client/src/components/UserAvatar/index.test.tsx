import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import UserAvatar from '@/components/UserAvatar';
import { AvatarColor } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import AuthProvider from '@/providers/AuthProvider';
import { createWrapper } from '@/test/utils';

describe('UserAvatar & customização de cor', () => {
  it('exibe a primeira letra do nome e permite trocar a cor de fundo via useAuth', async () => {
    const { Wrapper } = createWrapper();
    const user = userEvent.setup();

    function AvatarTester() {
      const { avatarColor, setAvatarColor } = useAuth();
      return (
        <div>
          <UserAvatar name="Bruno Silva" color={avatarColor} size="lg" />
          <button type="button" onClick={() => setAvatarColor(AvatarColor.VIOLET)}>
            Roxo
          </button>
        </div>
      );
    }

    render(
      <Wrapper>
        <AuthProvider>
          <AvatarTester />
        </AuthProvider>
      </Wrapper>,
    );

    const avatar = screen.getByText('B');
    expect(avatar.style.backgroundColor).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Roxo' }));
    await waitFor(() =>
      expect([AvatarColor.VIOLET, 'rgb(124, 58, 237)']).toContain(avatar.style.backgroundColor),
    );
  });
});
