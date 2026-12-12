
import type { ReactNode } from "react";
import { Droplets, Sparkles, ShieldCheck, Clock3 } from "lucide-react";
import "../styles/user/AuthLayout.css";
interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="auth-layout">
      <section className="auth-layout__visual">
        <div className="auth-layout__visual-content">
          <a href="/login" className="auth-brand">
            <span className="auth-brand__icon">
              <Droplets size={24} />
            </span>
            <span>EasyLaundry</span>
          </a>

          <div className="auth-hero">
            <span className="auth-hero__eyebrow">
              <Sparkles size={14} />
              SMARTER LAUNDRY MANAGEMENT
            </span>

            <h1>
              Fresh clothes.
              <br />
              <span>More time</span>
              <br />
              for life.
            </h1>

            <p>
              Experience a simpler way to schedule laundry services,
              manage your orders, and keep track of every cycle.
            </p>
          </div>

          <div className="auth-benefits">
            <div className="auth-benefit">
              <span className="auth-benefit__icon">
                <Clock3 size={19} />
              </span>
              <div>
                <strong>Convenient scheduling</strong>
                <span>Book your laundry whenever you need.</span>
              </div>
            </div>

            <div className="auth-benefit">
              <span className="auth-benefit__icon">
                <ShieldCheck size={19} />
              </span>
              <div>
                <strong>Reliable order tracking</strong>
                <span>Stay updated on your laundry progress.</span>
              </div>
            </div>
          </div>

          <div className="auth-visual-footer">
            © 2026 EasyLaundry. All rights reserved.
          </div>
        </div>

        <div className="auth-decoration auth-decoration--one" />
        <div className="auth-decoration auth-decoration--two" />
        <div className="auth-decoration auth-decoration--three" />
      </section>

      <section className="auth-layout__form-section">
        <div className="auth-form-container">
          <div className="auth-form-heading">
            <span className="auth-form-heading__eyebrow">
              WELCOME TO EASYLAUNDRY
            </span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>

          {children}

          {footer && <div className="auth-form-footer">{footer}</div>}
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;
