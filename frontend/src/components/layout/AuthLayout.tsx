import type { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <aside className="auth-layout__intro">
        <p className="auth-layout__wordmark">Gather</p>
        <h2>Make room for a good story.</h2>
        <p className="auth-layout__copy">
          Find live music, local favorites, and little moments that turn into lasting memories.
        </p>
        <p className="auth-layout__tagline">A better kind of going out</p>
      </aside>

      <section className="auth-layout__form" aria-labelledby="auth-title">
        <div className="auth-layout__form-inner">
          <h1 id="auth-title">
            {title}
          </h1>
          <p className="auth-layout__description">{description}</p>
          <div className="auth-layout__fields">{children}</div>
          <div className="auth-layout__footer">
            {footer}
          </div>
        </div>
      </section>
    </div>
  );
}
