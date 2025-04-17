import { forwardRef, useState } from "react";
import { Input, InputProps } from "./input";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  function PasswordInput({ className, ...props }, ref) {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <div className="relative">
        <Input 
          ref={ref}
          type={showPassword ? "text" : "password"} 
          className={className}
          {...props}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
          onClick={() => setShowPassword(!showPassword)}
          tabIndex={-1}
        >
          {showPassword ? (
            <EyeOffIcon className="h-4 w-4" />
          ) : (
            <EyeIcon className="h-4 w-4" />
          )}
        </button>
      </div>
    );
  }
);

// Add display name
PasswordInput.displayName = "PasswordInput";