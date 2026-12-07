import { AlertCircle } from 'lucide-react';

export default function Field({ label, htmlFor, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[12px] font-semibold text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p className="flex items-center gap-1 text-[11.5px] font-semibold text-destructive" role="alert">
          <AlertCircle className="h-3 w-3 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11.5px] leading-snug text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}