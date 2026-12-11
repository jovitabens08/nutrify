import { useId } from 'react';

// Label above the input, exactly like the reference. Pass `as="select"` for a dropdown.
export default function Field({ label, hint, error, as = 'input', children, className = '', ...props }) {
  const id = useId();
  const Tag = as;
  const text = typeof error === 'string' ? error.trim() : '';
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={!!error} aria-describedby={hint || text ? `${id}-d` : undefined} {...props}>
        {children}
      </Tag>
      {(text || hint) && (
        <p id={`${id}-d`} className={text ? 'field__error' : 'field__hint'}>
          {text || hint}
        </p>
      )}
    </div>
  );
}
