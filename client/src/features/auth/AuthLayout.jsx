import { Link } from 'react-router-dom';
import { BrandMark, Card } from '../../components/ui/index.js';

export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <main className="auth">
      <div className="auth__card">
        <div className="auth__brand">
          <Link to="/" className="brand">
            <BrandMark />
            Sweety
          </Link>
        </div>
        <h1 className="auth__title">{title}</h1>
        <p className="auth__subtitle">{subtitle}</p>
        <Card>{children}</Card>
        <p className="auth__footer">{footer}</p>
      </div>
    </main>
  );
}
