'use client';
import { useState } from 'react';
import BootAnimation from '@/components/Boot/BootAnimation';
import LoginScreen from '@/components/Login/LoginScreen';
import Home from './Home';

export default function Page() {
  const [booted, setBooted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userMode, setUserMode] = useState<'local' | 'online'>('local');
  const [username, setUsername] = useState('');

  const handleBootComplete = () => {
    setBooted(true);
  };

  const handleLogin = (mode: 'local' | 'online', name?: string) => {
    setUserMode(mode);
    if (name) {
      setUsername(name);
    }
    setLoggedIn(true);
  };

  const handleFatalOnlineError = (_message: string) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("desktop_logged_in", "false");
      window.localStorage.setItem("realtime_authorized", "false");
    }

    setLoggedIn(false);
  };

  if (!booted) {
    return <BootAnimation onComplete={handleBootComplete} />;
  }

  if (!loggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <Home mode={userMode} username={username} onFatalOnlineError={handleFatalOnlineError} />;
}
