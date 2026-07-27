/* ============================================================
   auth.js — signup / login / session (localStorage-backed demo auth)
   ============================================================ */
const Auth = (() => {
  const USERS_KEY = 'users';
  const SESSION_KEY = 'session';

  function getUsers() { return Storage.get(USERS_KEY, []); }
  function saveUsers(u) { Storage.set(USERS_KEY, u); }

  function currentUser() {
    const s = Storage.get(SESSION_KEY, null);
    if (!s) return null;
    const users = getUsers();
    return users.find(u => u.email === s.email) || null;
  }

  function isLoggedIn() { return !!currentUser(); }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function passwordStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score; // 0-4
  }

  function signup({ name, email, password }) {
    if (!name || name.trim().length < 2) return { ok: false, error: 'Please enter your full name.' };
    if (!isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const user = { name: name.trim(), email: email.toLowerCase(), password, joined: Date.now() };
    users.push(user);
    saveUsers(users);
    Storage.set(SESSION_KEY, { email: user.email, remember: true });
    return { ok: true, user };
  }

  function login({ email, password, remember }) {
    if (!isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
    if (!password) return { ok: false, error: 'Please enter your password.' };
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      return { ok: false, error: 'Incorrect email or password.' };
    }
    Storage.set(SESSION_KEY, { email: user.email, remember: !!remember });
    return { ok: true, user };
  }

  function logout() {
    Storage.remove(SESSION_KEY);
    Utils.toast('You have been signed out', 'fa-solid fa-right-from-bracket');
    setTimeout(() => window.location.href = 'index.html', 500);
  }

  function requestPasswordReset(email) {
    if (!isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
    const users = getUsers();
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    // Always respond generically for privacy, but simulate success either way (demo only)
    return { ok: true, message: exists
      ? 'Password reset instructions have been sent to your email.'
      : 'If an account exists for this email, reset instructions have been sent.' };
  }

  return { signup, login, logout, currentUser, isLoggedIn, isValidEmail, passwordStrength, requestPasswordReset };
})();
