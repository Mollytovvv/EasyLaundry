
import type { ReactNode } from "react";
import "../../styles/admin/AdminPageHeader.css";
type AdminPageHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  eyebrow?: string;
};

function AdminPageHeader({
  title,
  description,
  action,
  eyebrow,
}: AdminPageHeaderProps) {
  return (
    <div className="admin-page-header">
      <div className="admin-page-header__content">
        {eyebrow && (
          <span className="admin-page-header__eyebrow">
            {eyebrow}
          </span>
        )}

        <h2 className="admin-page-header__title">{title}</h2>

        {description && (
          <p className="admin-page-header__description">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="admin-page-header__action">
          {action}
        </div>
      )}
    </div>
  );
}

export default AdminPageHeader;
