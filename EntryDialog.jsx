import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function EntryDialog({
  title,
  description,
  fields,
  submitLabel = 'Enregistrer',
  onSubmit,
  onClose
}) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map(field => [
      field.name,
      field.defaultValue ?? ''
    ]))
  );

  useEffect(() => {
    const closeOnEscape = event => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const updateField = (name, value) => {
    setValues(current => ({ ...current, [name]: value }));
  };

  const submit = event => {
    event.preventDefault();
    onSubmit(values);
    onClose();
  };

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="entry-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-dialog-title"
      >
        <div className="dialog-heading">
          <div>
            <h2 id="entry-dialog-title">{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit}>
          {fields.map((field, index) => (
            <label className="form-field" key={field.name}>
              <span>{field.label}</span>
              {field.type === 'select' ? (
                <select
                  autoFocus={index === 0}
                  required={field.required}
                  value={values[field.name]}
                  onChange={event => updateField(field.name, event.target.value)}
                >
                  {field.options.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  autoFocus={index === 0}
                  required={field.required}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  rows={field.rows || 3}
                  value={values[field.name]}
                  onChange={event => updateField(field.name, event.target.value)}
                />
              ) : (
                <input
                  autoFocus={index === 0}
                  type={field.type || 'text'}
                  required={field.required}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  value={values[field.name]}
                  onChange={event => updateField(field.name, event.target.value)}
                />
              )}
            </label>
          ))}

          <div className="dialog-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="small-btn">
              {submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
