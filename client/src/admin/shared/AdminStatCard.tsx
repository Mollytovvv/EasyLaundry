
import type { LucideIcon } from "lucide-react";
import "../../styles/admin/AdminStatCard.css";
type AdminStatCardProps = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: "blue" | "green" | "orange" | "red" | "purple";
  description?: string;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
};

function AdminStatCard({
  title,
  value,
  icon: Icon,
  color = "blue",
  description,
  trend,
}: AdminStatCardProps) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-card__top">
        <div
          className={`admin-stat-card__icon admin-stat-card__icon--${color}`}
        >
          <Icon size={20} strokeWidth={1.9} />
        </div>

        {trend && (
          <span
            className={`admin-stat-card__trend admin-stat-card__trend--${trend.direction}`}
          >
            {trend.direction === "up"
              ? "↑"
              : trend.direction === "down"
                ? "↓"
                : "—"}
            {trend.value}
          </span>
        )}
      </div>

      <div className="admin-stat-card__content">
        <span className="admin-stat-card__title">{title}</span>

        <strong className="admin-stat-card__value">{value}</strong>

        {description && (
          <span className="admin-stat-card__description">
            {description}
          </span>
        )}
      </div>
    </article>
  );
}

export default AdminStatCard;
