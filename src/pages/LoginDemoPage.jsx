import React, { useState } from 'react';
import { ArrowRight, KeyRound, LockOpen } from 'lucide-react';
import { DEMO_ADMIN_CREDENTIALS } from '../data/mockData.js';
import { DemoNotice } from '../components/ui/DemoNotice.jsx';

export function LoginDemoPage({ onEnterDemo }) {
  const [email, setEmail] = useState(DEMO_ADMIN_CREDENTIALS.email);
  const [code, setCode] = useState(DEMO_ADMIN_CREDENTIALS.code);

  function handleSubmit(e) {
    e.preventDefault();
    onEnterDemo();
  }

  return (
    <main className="public-main">
      <div className="container" style={{ maxWidth: '500px' }}>
        <div className="surface-card" style={{ display: 'grid', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--accent-beige-soft)',
                border: '1px solid var(--accent-beige-border)',
                color: 'var(--accent-beige)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <KeyRound size={20} aria-hidden="true" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                Acceso a Administración (Demo)
              </h1>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Vista previa visual del panel interno con credenciales de muestra
              </p>
            </div>
          </div>

          <DemoNotice>
            Esta pantalla es exclusivamente ilustrativa. No representa autenticación real ni
            protege datos sensibles, ya que toda la información es ficticia y vive en tu navegador.
          </DemoNotice>

          <div
            style={{
              padding: '0.9rem 1rem',
              backgroundColor: 'var(--bg-main)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.84rem',
              display: 'grid',
              gap: '4px',
            }}
          >
            <span style={{ color: 'var(--text-secondary)' }}>Credenciales de muestra visibles:</span>
            <span>
              Usuario: <strong style={{ color: 'var(--accent-beige)' }}>{DEMO_ADMIN_CREDENTIALS.email}</strong>
            </span>
            <span>
              Clave demo: <strong style={{ color: 'var(--accent-beige)' }}>{DEMO_ADMIN_CREDENTIALS.code}</strong>
            </span>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <div className="field-group">
              <label htmlFor="demo-admin-email" className="field-label">
                Correo de demostración
              </label>
              <input
                id="demo-admin-email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="demo-admin-code" className="field-label">
                Clave de demostración
              </label>
              <input
                id="demo-admin-code"
                type="text"
                className="field-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <LockOpen size={16} aria-hidden="true" />
              Entrar a la demo
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
