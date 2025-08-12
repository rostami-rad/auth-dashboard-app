import React, { forwardRef } from 'react';
import styles from './Input.module.scss';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  success?: string;
  info?: string;
  required?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, info, required = false, className = '', ...props }, ref) => {
    const inputClassName = `${styles.input} ${error ? styles.error : ''} ${className}`.trim();
    
    // Determine message type and content
    let messageContent = null;
    let messageClassName = '';
    
    if (error) {
      messageContent = error;
      messageClassName = styles.errorMessage;
    } else if (success) {
      messageContent = success;
      messageClassName = `${styles.errorMessage} ${styles.success}`;
    } else if (info) {
      messageContent = info;
      messageClassName = `${styles.errorMessage} ${styles.info}`;
    }

    return (
      <div className={styles.inputContainer}>
        <label className={`${styles.label} ${required ? styles.required : ''}`}>
          {label}
        </label>
        <input
          ref={ref}
          className={inputClassName}
          {...props}
        />
        {messageContent && (
          <div className={messageClassName}>
            {messageContent}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

