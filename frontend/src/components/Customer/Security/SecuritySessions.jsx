import React from 'react';

export default function SecuritySessions({ sessions = [], onSignOutSession }) {
  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3>Where you are signed in</h3>
      </header>

      {sessions.length === 0 ? (
        <p className="ac-note">You are currently signed in on this device.</p>
      ) : (
        <ul className="ac-list">
          {sessions.map((s) => (
            <li key={s.id}>
              <div>
                <strong>{s.device}</strong>
                <p>{s.note}</p>
              </div>

              {!s.current && (
                <button
                  type="button"
                  className="sx-linkbtn"
                  onClick={() => onSignOutSession && onSignOutSession(s.id)}
                >
                  Sign out
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
