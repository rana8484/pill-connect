import { useEffect } from "react";
import { Box, Typography } from "@mui/material";

interface GoogleLoginButtonProps {
  onSuccess: (credential: string) => void;
  onError?: (error: any) => void;
  text?: string;
}

declare global {
  interface Window {
    google: any;
  }
}

export default function GoogleLoginButton({ 
  onSuccess, 
  onError, 
  text = "Sign in with Google" 
}: GoogleLoginButtonProps) {
  
  const handleLogin = (response: any) => {
    if (response.credential) {
      onSuccess(response.credential);
    } else if (onError) {
      onError(new Error("No credential received"));
    }
  };

  useEffect(() => {
    const loadGoogleScript = () => {
      if (document.getElementById('google-oauth-script')) return;

      const script = document.createElement('script');
      script.id = 'google-oauth-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        if (onError) onError(new Error("Failed to load Google script"));
      };
      document.head.appendChild(script);
    };

    loadGoogleScript();

    const interval = setInterval(() => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: "413282529156-h2brfkncn6ashlk1sc0ddiv5clj99l4k.apps.googleusercontent.com",
          callback: handleLogin,
        });

        window.google.accounts.id.renderButton(
          document.getElementById("googleSignInButton")!,
          { 
            theme: "outline", 
            size: "large",
            text: "signin_with",
            width: 280,
            shape: "rectangular"
          }
        );

        clearInterval(interval);
      }
    }, 300);

    return () => clearInterval(interval);
  }, [onSuccess, onError]);

  return (
    <Box sx={{ mt: 2 }}>
      <Box 
        id="googleSignInButton" 
        sx={{ 
          display: 'flex',
          justifyContent: 'center',
          width: '100%',
        }}
      />
    </Box>
  );
}




