
import type { InputHTMLAttributes } from "react";
import { AlertCircle } from "lucide-react";
import "../../styles/user/LoadingSpinner.css";
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

function Input({
  label,
  error,
  icon,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id || props.name || label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={inputId}>
        {label}
      </label>

      <div className={`form-field__control ${error ? "form-field__control--error" : ""}`}>
        {icon && <span className="form-field__icon">{icon}</span>}

        <input
          id={inputId}
          className={`form-field__input ${icon ? "form-field__input--icon" : ""} ${className}`}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>

      {error && (
        <span className="form-field__error">
          <AlertCircle size={13} />
          {error}
        </span>
      )}
    </div>
  );
}

export default Input;
