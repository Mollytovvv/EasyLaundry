
import { motion } from "motion/react";
import type { ReactNode } from "react";
import "../../styles/user/StatusBadge.css";
type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

function PageHeader({
  eyebrow,
  title,
  subtitle,
  description,
  action,
  icon,
  className = "",
}: PageHeaderProps) {
  return (
    <motion.header
      className={`page-header ${className}`.trim()}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="page-header__content">
        <div className="page-header__text">
          {eyebrow && (
            <span className="page-header__eyebrow">
              {eyebrow}
            </span>
          )}

          <div className="page-header__title-row">
            {icon && (
              <span className="page-header__icon">
                {icon}
              </span>
            )}

            <h1 className="page-header__title">
              {title}
            </h1>
          </div>

          {subtitle && (
            <h2 className="page-header__subtitle">
              {subtitle}
            </h2>
          )}

          {description && (
            <p className="page-header__description">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="page-header__action">
            {action}
          </div>
        )}
      </div>
    </motion.header>
  );
}

export default PageHeader;
