/* eslint-disable react-refresh/only-export-components */

import bcrypt from 'bcryptjs';
import { createContext, useContext, useState } from 'react';

const OWNER_EMAIL = 'buildforscale@gmail.com';
const AuthContext = createContext(null);

function getUsers() {
  try { return JSON.parse(localStorage.getItem('restaurant_users') || '[]'); }
  catch { return []; }
}

function toSafeUser(userWithPassword) {
  const safeUser = { ...userWithPassword };
  delete safeUser.password;
  return safeUser;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const s = localStorage.getItem('restaurant_user');
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });

  const register = ({ name, email, phone, password }) => {
    const emailLc = email.toLowerCase().trim();

    if (!emailLc.endsWith('@gmail.com'))
      return { success: false, error: 'Only Gmail addresses (@gmail.com) are accepted.' };

    const users = getUsers();
    if (users.find(u => u.email === emailLc))
      return { success: false, error: 'This email is already registered.' };
    if (users.find(u => u.phone === phone))
      return { success: false, error: 'This phone number is already registered.' };

    const role = emailLc === OWNER_EMAIL ? 'owner' : 'customer';
    const hashedPw = bcrypt.hashSync(password, 8);
    const newUser = { name, email: emailLc, phone, password: hashedPw, role };
    localStorage.setItem('restaurant_users', JSON.stringify([...users, newUser]));

    const safeUser = toSafeUser(newUser);
    localStorage.setItem('restaurant_user', JSON.stringify(safeUser));
    setUser(safeUser);
    return { success: true, user: safeUser };
  };

  const login = ({ identifier, password }) => {
    const users = getUsers();
    const id = identifier.toLowerCase().trim();
    const found = users.find(u => u.email === id || u.phone === identifier.trim());
    if (!found) return { success: false, error: 'No account found with this email or phone.' };

    // Support both bcrypt hashed and legacy plain-text passwords
    const isValid = found.password.startsWith('$2')
      ? bcrypt.compareSync(password, found.password)
      : found.password === password;
    if (!isValid) return { success: false, error: 'Incorrect password.' };

    const safeUser = toSafeUser(found);
    localStorage.setItem('restaurant_user', JSON.stringify(safeUser));
    setUser(safeUser);
    return { success: true, user: safeUser };
  };

  const logout = () => {
    localStorage.removeItem('restaurant_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
