import React from 'react';
import { useNavigate } from 'react-router-dom';

interface FormFooterProps {
  text: string;
  linkText: string;
  linkHref: string;
  onLinkClick?: () => void;
}

export const FormFooter = ({ 
  text, 
  linkText, 
  linkHref,
  onLinkClick 
}: FormFooterProps) => {
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onLinkClick) {
      onLinkClick();
    } else {
      navigate(linkHref);
    }
  };

  return (
    <div className="text-center mt-6 text-slate-600 text-sm">
      {text}{' '}
      <a 
        href={linkHref} 
        onClick={handleClick}
        className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
      >
        {linkText}
      </a>
    </div>
  );
};


