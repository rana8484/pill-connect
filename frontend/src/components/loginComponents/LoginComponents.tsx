import React from 'react';
import { TextField } from '@mui/material';
import {type LoginFormData } from '../../types/auth';

interface LoginInputProps {
  label: string;
  name: keyof LoginFormData;
  type?: string;
  value: string;
  error?: string;
  placeholder?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const LoginInput = ({
  label,
  name,
  type = 'text',
  value,
  error,
  placeholder,
  onChange,
}: LoginInputProps) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-2">
      {label}
    </label>
    <TextField
      fullWidth
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      error={!!error}
      helperText={error}
      placeholder={placeholder}
      className="[&_.MuiOutlinedInput-root]:bg-white/70 [&_.MuiOutlinedInput-root]:border-slate-300 [&_.MuiOutlinedInput-root]:rounded-lg"
      InputProps={{
        className: "px-4 py-3 text-slate-700 placeholder-slate-400"
      }}
    />
  </div>
);

interface LoginButtonProps {
  loading?: boolean;
}

export const LoginButton = ({ loading = false }: LoginButtonProps) => (
  <button
    type="submit"
    disabled={loading}
    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl normal-case text-base disabled:opacity-50 disabled:cursor-not-allowed"
    style={{
      background: '#57b0ebff',
    }}
  >
    {loading ? 'Signing In...' : 'Sign In'}
  </button>
);