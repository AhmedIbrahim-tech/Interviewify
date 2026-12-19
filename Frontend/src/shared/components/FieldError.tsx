/** A server validation message under its field. `field` is the input's id. */
export function FieldError({ field, message }: { field: string; message?: string }) {
    return message ? <p id={`${field}-error`} className="field__error" role="alert">{message}</p> : null;
}

export const invalidProps = (message: string | undefined, field: string) =>
    message ? { 'aria-invalid': true as const, 'aria-describedby': `${field}-error` } : {};
