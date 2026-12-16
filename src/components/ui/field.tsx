import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Field shell matching the design reference: a bordered box with the label
 * sitting inside the top-left, an optional leading icon and a strong focus ring.
 */
interface FieldShellProps {
  label?: string;
  required?: boolean;
  icon?: React.ReactNode;
  error?: string;
  hint?: string;
  className?: string;
  htmlFor?: string;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}

export function FieldShell({ label, required, icon, error, hint, className, htmlFor, trailing, children }: FieldShellProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className={cn(
          "group relative flex min-h-[3.25rem] cursor-text flex-col justify-center rounded-lg border bg-white px-3 transition-colors focus-within:border-neutral-900",
          error ? "border-red-400" : "border-line hover:border-neutral-300",
        )}
      >
        {label && (
          <span className="pt-1.5 text-[11px] font-medium leading-4 text-gray-500">
            {label}
            {required && <span className="text-red-500">*</span>}
          </span>
        )}
        <span className="flex items-center gap-2 pb-1.5">
          {icon && <span className="flex shrink-0 items-center justify-center text-gray-400 [&_svg]:size-4">{icon}</span>}
          <span className="min-w-0 flex-1">{children}</span>
          {trailing}
        </span>
      </label>
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-500">{hint}</p>
      ) : null}
    </div>
  );
}

const controlClasses =
  "w-full bg-transparent text-sm font-medium text-gray-900 placeholder:font-normal placeholder:text-gray-400 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-500";

type BaseFieldProps = Omit<FieldShellProps, "children" | "htmlFor">;

export const TextField = forwardRef<HTMLInputElement, BaseFieldProps & InputHTMLAttributes<HTMLInputElement>>(
  ({ label, required, icon, error, hint, className, trailing, id, name, ...props }, ref) => {
    const fieldId = id ?? name;
    return (
      <FieldShell {...{ label, required, icon, error, hint, className, trailing }} htmlFor={fieldId}>
        <input ref={ref} id={fieldId} name={name} required={required} aria-invalid={!!error} className={controlClasses} {...props} />
      </FieldShell>
    );
  },
);
TextField.displayName = "TextField";

export const SelectField = forwardRef<HTMLSelectElement, BaseFieldProps & SelectHTMLAttributes<HTMLSelectElement>>(
  ({ label, required, icon, error, hint, className, id, name, children, ...props }, ref) => {
    const fieldId = id ?? name;
    return (
      <FieldShell
        {...{ label, required, icon, error, hint, className }}
        htmlFor={fieldId}
        trailing={<ChevronDown className="pointer-events-none size-4 text-gray-400" />}
      >
        <select ref={ref} id={fieldId} name={name} required={required} aria-invalid={!!error} className={cn(controlClasses, "cursor-pointer appearance-none")} {...props}>
          {children}
        </select>
      </FieldShell>
    );
  },
);
SelectField.displayName = "SelectField";

export const TextAreaField = forwardRef<HTMLTextAreaElement, BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ label, required, icon, error, hint, className, id, name, ...props }, ref) => {
    const fieldId = id ?? name;
    return (
      <FieldShell {...{ label, required, icon, error, hint, className }} htmlFor={fieldId}>
        <textarea ref={ref} id={fieldId} name={name} rows={3} aria-invalid={!!error} className={cn(controlClasses, "resize-none py-0.5")} {...props} />
      </FieldShell>
    );
  },
);
TextAreaField.displayName = "TextAreaField";

/** Plain search-style input used in toolbars. */
export const SearchInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { icon?: React.ReactNode; kbd?: string }>(
  ({ className, icon, kbd, ...props }, ref) => (
    <div className={cn("group relative flex h-9 items-center rounded-lg border border-line bg-neutral-100/60 px-3 transition-colors focus-within:border-neutral-900 focus-within:bg-white", className)}>
      {icon && (
        <span className="mr-2 text-neutral-400 transition-all duration-200 ease-out group-focus-within:-rotate-12 group-focus-within:scale-110 group-focus-within:text-neutral-900 [&_svg]:size-4">
          {icon}
        </span>
      )}
      <input ref={ref} className="h-full w-full bg-transparent text-sm placeholder:text-neutral-400 focus:outline-none" {...props} />
      {kbd && (
        <kbd className="ml-2 hidden shrink-0 whitespace-nowrap rounded border border-line bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-neutral-500 sm:inline">
          {kbd}
        </kbd>
      )}
    </div>
  ),
);
SearchInput.displayName = "SearchInput";
