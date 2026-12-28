import { SuggestInput } from "./suggest-input";

// The fields used by the application form and the "To apply" form.

const box =
  "mt-1 block min-h-12 w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5 text-base text-ink focus-visible:border-brand-text aria-invalid:border-danger";

export const PICK_OR_TYPE = "Pick one or type your own";

// The names of the fields come from the form that uses them, so a typing mistake
// in a name is still an error in the editor.
type FieldProps<Name extends string> = {
  name: Name;
  label: string;
  values: Partial<Record<Name, string>>;
  errors: Partial<Record<Name, string>>;
};

export function TextField<Name extends string>({
  name,
  label,
  values,
  errors,
  hint,
  required,
  type = "text",
  inputMode,
  ideas,
}: FieldProps<Name> & {
  hint?: string;
  ideas?: string[];
  required?: boolean;
  type?: "text" | "date";
  inputMode?: "url" | "email";
}) {
  const describedBy = [hint && `${name}-hint`, errors[name] && `${name}-error`]
    .filter(Boolean)
    .join(" ");
  const input = {
    id: name,
    name,
    type,
    inputMode,
    autoComplete: "off",
    autoCapitalize: inputMode ? "none" : undefined,
    "aria-required": required,
    defaultValue: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": describedBy || undefined,
    className: box,
  };
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {label}
      </label>
      {ideas ? <SuggestInput {...input} label={label} ideas={ideas} /> : <input {...input} />}
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-muted">
          {hint}
        </p>
      )}
      <FieldError name={name} errors={errors} />
    </div>
  );
}

export function TextAreaField<Name extends string>({
  name,
  label,
  values,
  errors,
  rows,
}: FieldProps<Name> & { rows: number }) {
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={values[name]}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className={box}
      />
      <FieldError name={name} errors={errors} />
    </div>
  );
}

export function SelectField<Name extends string>({
  name,
  label,
  values,
  errors,
  options,
  fallback = "",
  emptyLabel,
}: FieldProps<Name> & { options: Record<string, string>; fallback?: string; emptyLabel?: string }) {
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {label}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={values[name] || fallback}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className={box}
      >
        {emptyLabel && <option value="">{emptyLabel}</option>}
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
      <FieldError name={name} errors={errors} />
    </div>
  );
}

function FieldError<Name extends string>({
  name,
  errors,
}: Pick<FieldProps<Name>, "name" | "errors">) {
  if (!errors[name]) return null;
  return (
    <p id={`${name}-error`} className="mt-1 font-bold text-danger">
      {errors[name]}
    </p>
  );
}
