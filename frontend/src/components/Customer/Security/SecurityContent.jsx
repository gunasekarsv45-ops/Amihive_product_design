import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PanelHead } from '../Profile/AccountShared';
import SecurityChangePassword from './SecurityChangePassword';
import SecurityTwoStep from './SecurityTwoStep';
import SecuritySessions from './SecuritySessions';
import SecurityDeleteAccount from './SecurityDeleteAccount';
import securityService from '../../../services/Customer/securityService';

const EMPTY_SESSIONS = Object.freeze([]);

export default function SecurityContent({
  user,
  initialSessions = EMPTY_SESSIONS,
  toast,
  loading: propLoading,
}) {
  const navigate = useNavigate();
  const [twoStep, setTwoStep] = useState(false);
  const [sessions, setSessions] = useState(initialSessions);
  const [loading, setLoading] = useState(propLoading !== undefined ? propLoading : true);

  // Load 2FA status and active browser session using .then(), .catch(), .finally()
  useEffect(() => {
    setLoading(true);
    Promise.all([
      securityService
        .getTwoStepStatus()
        .then((status) => {
          setTwoStep(status);
        })
        .catch((err) => {
          console.warn('Could not read 2FA status:', err);
        }),
      initialSessions.length === 0
        ? securityService
            .getCurrentSession()
            .then((detectedSessions) => {
              if (Array.isArray(detectedSessions)) {
                setSessions(detectedSessions);
              }
            })
            .catch((err) => {
              console.warn('Could not detect session:', err);
            })
        : Promise.resolve(),
    ]).finally(() => {
      setLoading(false);
    });
  }, [initialSessions]);

  const handlePasswordUpdated = () => {
    if (toast) {
      toast('Password updated successfully. Redirecting to login...');
    }
    // Old tokens stop working per backend spec; redirect to /login
    sessionStorage.removeItem('amihive_auth');
    sessionStorage.removeItem('token');
    localStorage.removeItem('amihive_auth');
    localStorage.removeItem('token');

    setTimeout(() => {
      navigate('/login');
    }, 1400);
  };

  const handleToggleTwoStep = () => {
    const next = !twoStep;
    securityService
      .setTwoStepStatus(next)
      .then(() => {
        setTwoStep(next);
        if (toast) {
          toast(next ? 'Two-step verification turned on.' : 'Two-step verification turned off.');
        }
      })
      .catch(() => {
        if (toast) toast('Could not update two-step verification setting.');
      });
  };

  const handleSignOutSession = (sessionId) => {
    setSessions((l) => l.filter((x) => x.id !== sessionId));
    if (toast) toast('Signed out of that device.');
  };

  const handleDeleteConfirmed = () => {
    if (toast) toast('Account deletion request received.');
  };

  return (
    <>
      <PanelHead title="Login and security" text="Keep your account safe." />

      {loading && (
        <div className="flex flex-col gap-6 animate-pulse pt-2">
          <div className="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col gap-4 shadow-xs">
            <div className="h-5 w-44 rounded bg-gray-200" />
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 rounded bg-gray-100" />
                <div className="h-10 w-full rounded-lg bg-gray-50 border border-gray-200" />
              </div>
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 rounded bg-gray-100" />
                <div className="h-10 w-full rounded-lg bg-gray-50 border border-gray-200" />
              </div>
              <div className="h-10 w-36 rounded-xl bg-gray-200 mt-2" />
            </div>
          </div>
        </div>
      )}

      {!loading && (
        <>
          <SecurityChangePassword user={user} onPasswordUpdated={handlePasswordUpdated} />
          <SecurityTwoStep twoStep={twoStep} onToggle={handleToggleTwoStep} />
          <SecuritySessions
            sessions={sessions}
            onSignOutSession={handleSignOutSession}
          />
          <SecurityDeleteAccount onDeleteConfirmed={handleDeleteConfirmed} />
        </>
      )}
    </>
  );
}
