import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from 'react';
import { useMemo, useState } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

const API_URL = 'https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup';

const GENERIC_ERROR_MESSAGE = 'Something went wrong, please try again.';
const PASSWORD_NOT_ALLOWED_MESSAGE = 'Sorry, the entered password is not allowed, please try a different one.';
const AUTHENTICATION_NOT_ALLOWED_MESSAGE = 'Not authenticated to access this resource.';

function getAuthorizationToken() {
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const challengeDetailsIndex = pathParts.findIndex((part) => part === 'challenge-details');
  if (challengeDetailsIndex >= 0 && pathParts[challengeDetailsIndex + 1]) {
    return decodeURIComponent(pathParts[challengeDetailsIndex + 1]).trim();
  }

  return '';
}

function getAuthorizationHeaderValue() {
  const token = getAuthorizationToken();
  return token.trim();
}

function getPasswordErrors(password: string) {
  const errors: string[] = [];

  if (password.length < 10) {
    errors.push('Password must be at least 10 characters long');
  }
  if (password.length > 24) {
    errors.push('Password must be at most 24 characters long');
  }
  if (/\s/.test(password)) {
    errors.push('Password cannot contain spaces');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  return errors;
}

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordErrors = useMemo(() => getPasswordErrors(password), [password]);
  const usernameIsEmpty = username.trim().length === 0;
  const passwordIsInvalid = passwordErrors.length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError('');

    if (usernameIsEmpty || passwordIsInvalid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const authorizationHeader = getAuthorizationHeaderValue();
      if (!authorizationHeader) {
        console.warn('[Auth Debug] Missing token in /challenge-details/{token} path.');
        setApiError(AUTHENTICATION_NOT_ALLOWED_MESSAGE);
        return;
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorizationHeader,
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        setUserWasCreated(true);
        return;
      }

      if (response.status === 401 || response.status === 403) {
        const responseText = await response.text().catch(() => '');
        console.error('[Auth Debug] Unauthorized response:', {
          status: response.status,
          body: responseText,
        });
        setApiError(AUTHENTICATION_NOT_ALLOWED_MESSAGE);
        return;
      }

      if (response.status === 400) {
        setApiError(PASSWORD_NOT_ALLOWED_MESSAGE);
        return;
      }

      if (response.status === 500) {
        setApiError(GENERIC_ERROR_MESSAGE);
        return;
      }

      setApiError(GENERIC_ERROR_MESSAGE);

    } catch {
      setApiError(GENERIC_ERROR_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div style={formWrapper}>
      <form style={form} onSubmit={handleSubmit}>
        <label htmlFor="username" style={formLabel}>Username</label>
        <input
          style={formInput}
          id="username"
          name="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          aria-invalid={usernameIsEmpty}
        />

        <label htmlFor="password" style={formLabel}>Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={passwordIsInvalid}
          aria-describedby='password-errors'
          style={formInput}
        />

        {passwordErrors.length > 0 && (
          <ul id="password-errors" style={errorList}>
            {passwordErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}

        {apiError && <p style={apiErrorText}>{apiError}</p>}

        <button type="submit" style={formButton} disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </div>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: '500px',
  width: '80%',
  backgroundColor: '#efeef5',
  padding: '24px',
  borderRadius: '8px',
};

const form: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: 'none',
  padding: '8px 16px',
  height: '40px',
  fontSize: '14px',
  backgroundColor: '#f8f7fa',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  borderRadius: '4px',
};

const formButton: CSSProperties = {
  outline: 'none',
  borderRadius: '4px',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  backgroundColor: '#7135d2',
  color: 'white',
  fontSize: '16px',
  fontWeight: 500,
  height: '40px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '8px',
  alignSelf: 'flex-end',
  cursor: 'pointer',
};

const errorList: CSSProperties = {
  margin: 0,
  paddingLeft: '20px',
};

const apiErrorText: CSSProperties = {
  margin: 0,
}


