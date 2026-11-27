'use client';

type GlobalErrorProps = {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
};

export default function GlobalErrorPage({ reset }: GlobalErrorProps) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          background: '#0f1117',
          color: '#f5f7fb',
        }}
      >
        <section
          role="alert"
          style={{
            maxWidth: 480,
            width: '100%',
            padding: '32px 24px',
            borderRadius: 16,
            border: '1px solid rgba(255,255,255,0.12)',
            background: '#171b24',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 800, color: '#ff6b6b' }}>HTTP 500</p>
          <h1 style={{ margin: '0 0 12px', fontSize: 22 }}>Erro interno do servidor</h1>
          <p style={{ margin: '0 0 24px', fontSize: 14, color: '#9ca3af', lineHeight: 1.5 }}>
            Encontramos um problema inesperado ao carregar a aplicação. Tente novamente em alguns instantes.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 'none',
              background: '#22c55e',
              color: '#052e16',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Tentar novamente
          </button>
        </section>
      </body>
    </html>
  );
}
