import React from 'react';
import { TextField, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import {type SignupFormData } from '../../types/auth';

interface FormInputProps {
  label: string;
  name: keyof SignupFormData;
  type?: string;
  value: string;
  error?: string;
  placeholder?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const FormInput = ({
  label,
  name,
  type = "text",
  value,
  error,
  placeholder,
  onChange,
}: FormInputProps) => (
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

interface UserTypeSelectorProps {
  value: "user" | "pharmacy";
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const UserTypeSelector = ({ value, onChange }: UserTypeSelectorProps) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-3">
      Account Type
    </label>
    <RadioGroup
      name="userType"
      value={value}
      onChange={onChange}
      className="grid grid-cols-2 gap-3"
    >
      <FormControlLabel
        value="user"
        control={<Radio className="sr-only" />}
        label={
          <div className={`p-4 border-2 border-slate-300 rounded-lg text-center cursor-pointer transition-all ${
            value === 'user' 
              ? 'border-blue-500 bg-blue-50' 
              : 'bg-white/70 hover:bg-white/90'
          }`}>
            <div className="text-2xl mb-2">
              👤
            </div>
            <div className="font-medium text-slate-700">
              User
            </div>
          </div>
        }
        className="m-0"
      />
      <FormControlLabel
        value="pharmacy"
        control={<Radio className="sr-only" />}
        label={
          <div className={`p-4 border-2 border-slate-300 rounded-lg text-center cursor-pointer transition-all ${
            value === 'pharmacy' 
              ? 'border-blue-500 bg-blue-50' 
              : 'bg-white/70 hover:bg-white/90'
          }`}>
            <div className="text-2xl mb-2">
              🏥
            </div>
            <div className="font-medium text-slate-700">
              Pharmacy
            </div>
          </div>
        }
        className="m-0"
      />
    </RadioGroup>
  </div>
);

interface SubmitButtonProps {
  loading?: boolean;
}

export const SubmitButton = ({ loading = false }: SubmitButtonProps) => (
  <button
    type="submit"
    disabled={loading}
    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl normal-case text-sm disabled:opacity-50 disabled:cursor-not-allowed"
    style={{
      background: '#77accfff',
    }}
  >
    {loading ? 'Creating Account...' : 'Create Account'}
  </button>
);