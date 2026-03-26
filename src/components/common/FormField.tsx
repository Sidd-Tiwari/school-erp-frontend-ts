import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

type SharedProps = {
  label: string;
  name: string;
  error?: string;
  registration?: UseFormRegisterReturn;
};

type InputProps = SharedProps & InputHTMLAttributes<HTMLInputElement> & { as?: 'input' };
type TextareaProps = SharedProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { as: 'textarea' };

type Props = InputProps | TextareaProps;

export function FormField(props: Props) {
  const { label, name, error, registration } = props;
  const inputClass = `input ${error ? 'input-error' : ''}`;

  if ('as' in props && props.as === 'textarea') {
    const { as, label: _label, error: _error, registration: _registration, ...textareaProps } = props;
    return (
      <label className="field">
        <span className="field-label">{label}</span>
        <textarea id={name} className={inputClass} {...textareaProps} {...registration} />
        {error ? <span className="field-error">{error}</span> : null}
      </label>
    );
  }

  const { as: _as, label: _label, error: _error, registration: _registration, ...inputProps } = props;
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input id={name} className={inputClass} {...inputProps} {...registration} />
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  );
}
