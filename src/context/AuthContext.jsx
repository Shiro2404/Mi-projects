import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { ref, get, set } from 'firebase/database';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    // Roles: 'admin', 'employee', 'client', null (not logged in)
    const [userRole, setUserRole] = useState(null);
    const [userName, setUserName] = useState('');
    const [userId, setUserId] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Load session from localStorage on mount
    useEffect(() => {
        const savedRole = localStorage.getItem('trans_sync_role');
        const savedName = localStorage.getItem('trans_sync_name');
        const savedId = localStorage.getItem('trans_sync_uid');
        if (savedRole && savedId) {
            setUserRole(savedRole);
            setUserName(savedName || '');
            setUserId(savedId);
        }
        setAuthLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            // Simplified plain-text auth for demo purposes
            // In a real app, use Firebase Authentication (Email/Password)
            const usersRef = ref(db, 'users');
            const snapshot = await get(usersRef);

            if (snapshot.exists()) {
                const users = snapshot.val();
                // Find user by username
                const foundUserEntry = Object.entries(users).find(
                    ([id, user]) => user.username.toLowerCase() === username.toLowerCase() && user.password === password
                );

                if (foundUserEntry) {
                    const [id, userData] = foundUserEntry;
                    setUserRole(userData.role);
                    setUserName(userData.name);
                    setUserId(id);

                    localStorage.setItem('trans_sync_role', userData.role);
                    localStorage.setItem('trans_sync_name', userData.name);
                    localStorage.setItem('trans_sync_uid', id);
                    return { success: true, role: userData.role };
                }
            }
            return { success: false, message: 'Usuario o contraseña incorrectos.' };
        } catch (error) {
            console.error("Login error:", error);
            return { success: false, message: 'Error de conexión.' };
        }
    };

    const register = async (name, username, password, role) => {
        try {
            const usersRef = ref(db, 'users');
            const snapshot = await get(usersRef);

            if (snapshot.exists()) {
                const users = snapshot.val();
                // Check if username already exists
                const usernameExists = Object.values(users).some(
                    (u) => u.username.toLowerCase() === username.toLowerCase()
                );
                if (usernameExists) {
                    return { success: false, message: 'El nombre de usuario ya está en uso.' };
                }
            }

            const newId = `u_${Date.now()}`;
            const newUserRef = ref(db, `users/${newId}`);
            await set(newUserRef, {
                name,
                username,
                password, // Plain text for demo MVP
                role
            });

            // Auto login after register
            setUserRole(role);
            setUserName(name);
            setUserId(newId);
            localStorage.setItem('trans_sync_role', role);
            localStorage.setItem('trans_sync_name', name);
            localStorage.setItem('trans_sync_uid', newId);

            return { success: true, role };
        } catch (error) {
            console.error("Register error:", error);
            return { success: false, message: 'Error al registrar usuario.' };
        }
    };

    const logout = () => {
        setUserRole(null);
        setUserName('');
        setUserId(null);
        localStorage.removeItem('trans_sync_role');
        localStorage.removeItem('trans_sync_name');
        localStorage.removeItem('trans_sync_uid');
    };

    return (
        <AuthContext.Provider value={{ userRole, userName, userId, authLoading, login, register, logout }}>
            {!authLoading && children}
        </AuthContext.Provider>
    );
};
