import React from 'react';
import { RadioGroup, FormControlLabel, Radio } from '@mui/material';

interface RoleSelectorProps {
  value: 'user' | 'pharmacy';
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const RoleSelector = ({ value, onChange }: RoleSelectorProps) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-3">
      Login As
    </label>
    <RadioGroup
      name="role"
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
            <div className="text-2xl mb-2">👤</div>
            <div className="font-medium text-slate-700">User</div>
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
            <div className="text-2xl mb-2">🏥</div>
            <div className="font-medium text-slate-700">Pharmacy</div>
          </div>
        }
        className="m-0"
      />
    </RadioGroup>
  </div>
);