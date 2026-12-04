// Error-code → user-friendly message map (§13.3 error catalog)
// All error codes from DESCRIPTION.md §13.3
export const ERROR_MESSAGES = {
  VALIDATION_ERROR: 'Invalid input. Please check your data and try again.',
  INVALID_NIM: 'Invalid NIM. NIM must contain only digits.',
  INVALID_CREDENTIALS: 'Invalid e-mail or password. Please try again.',
  UNAUTHORIZED: 'You must be signed in to do this.',
  FORBIDDEN: 'You are not allowed to do this.',
  MATERIAL_ACCESS_DENIED: 'You are not registered for this workshop.',
  WORKSHOP_NOT_FOUND: 'Workshop not found.',
  STUDENT_NOT_FOUND: 'Student not found.',
  NOT_REGISTERED: 'You are not registered for this workshop.',
  ENTRY_NOT_FOUND: 'Attendance entry not found or already verified.',
  MATERIAL_NOT_FOUND: 'Material not found.',
  DUPLICATE: 'You are already registered for this workshop.',
  ACCOUNT_EXISTS: 'An account already exists for this e-mail.',
  REGISTRATION_CLOSED: 'Registration is closed for this workshop.',
  SESSION_NOT_ONGOING: 'Check-in is not available for this workshop.',
  ALREADY_RECORDED: 'Your attendance has already been recorded.',
  UNMATCHED_REMAIN: 'Unmatched attendance entries remain. Resolve them before finalizing.',
  WORKSHOP_NOT_ENDED: 'The workshop has not ended yet.',
  ALREADY_FINALIZED: 'Attendance has already been finalized.',
  INVALID_TRANSITION: 'Invalid workshop status transition.',
};

// Fallback message for unknown error codes
export function errorMessage(code) {
  return ERROR_MESSAGES[code] ?? `Error: ${code}`;
}
