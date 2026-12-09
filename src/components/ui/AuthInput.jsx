import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthInput({ icon: Icon, error, type = "text", ...rest }) {
  const [show, setShow] = useState(false);
  const pw = type === "password";
  return (
    <div>
      <label className={`ak-ain ${error ? "has-err" : ""}`}>
        {Icon && <Icon size={18} className="ak-ain__ic" />}
        <input type={pw && show ? "text" : type} {...rest} />
        {pw && (
          <button type="button" className="ak-ain__eye" tabIndex={-1} aria-label="Show password" onClick={() => setShow((s) => !s)}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </label>
      {error && <p className="ak-ain__err">{error}</p>}
    </div>
  );
}
