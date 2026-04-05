export const getFirebaseErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong'
) => {
  const message =
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
      ? (error as { message: string }).message
      : null

  const code =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code?: unknown }).code === 'string'
      ? (error as { code: string }).code
      : null

  if (message?.includes('ERR_BLOCKED_BY_CLIENT')) {
    return 'The browser blocked Firebase requests. Disable Brave Shields or any ad blocker for localhost and googleapis.com, then reload.'
  }

  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email address is already in use.'
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Invalid email or password.'
    case 'auth/user-not-found':
      return 'No account was found for that email address.'
    case 'auth/wrong-password':
      return 'Invalid email or password.'
    case 'auth/network-request-failed':
      return 'The browser blocked Firebase requests. Disable Brave Shields or any ad blocker for localhost and googleapis.com, then reload.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'firestore/permission-denied':
    case 'permission-denied':
      return 'Firestore blocked this request. Deploy the Firebase rules in this project, then try again.'
    default:
      if (message?.includes('Missing user profile')) {
        return message
      }

      if (message) {
        return message
      }

      return fallback
  }
}
