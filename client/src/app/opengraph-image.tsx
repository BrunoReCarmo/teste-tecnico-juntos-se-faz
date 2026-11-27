import { ImageResponse } from 'next/og';

export const alt = 'Juntos se Faz — Loja de Eletrônicos e Equipamentos Tech';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: '#191a1d',
          color: '#f5f6f8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: '#f7f052',
              color: '#18191c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 900,
            }}
          >
            ⚡
          </div>
          <span style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '0.02em' }}>
            JUNTOS SE FAZ
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span style={{ fontSize: '62px', fontWeight: 900, lineHeight: 1.05 }}>ENCONTRE O</span>
          <span
            style={{
              fontSize: '62px',
              fontWeight: 900,
              lineHeight: 1.05,
              background: '#f7f052',
              color: '#18191c',
              padding: '6px 18px',
              borderRadius: '10px',
              alignSelf: 'flex-start',
            }}
          >
            MELHOR EQUIPAMENTO
          </span>
          <span style={{ fontSize: '62px', fontWeight: 900, lineHeight: 1.05 }}>PARA VOCÊ</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', color: '#9ca0aa' }}>
          <span>Apple Watch • AirPods • MacBook • iPhone • Acessórios</span>
          <span style={{ color: '#f7f052', fontWeight: 700 }}>Entrega rápida & Checkout seguro</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
