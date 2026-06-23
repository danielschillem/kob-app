import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // recharge user au démarrage
    useEffect(() => {
        const storedUser = localStorage.getItem('user');

        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                localStorage.removeItem('user');
            }
        }

        setLoading(false);
    }, []);

    const login = async (email, mot_de_passe) => {
        const { data } = await api.post('/auth/login', {
            email,
            mot_de_passe
        });

        const utilisateur = data?.utilisateur;
        const token = data?.token;

        if (!utilisateur || !token) {
            throw new Error("Réponse login invalide");
        }

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(utilisateur));

        setUser(utilisateur);

        return data;
    };

    const loginWithToken = ({ utilisateur, token }) => {
        if (!utilisateur || !token) {
            throw new Error('Réponse login invalide');
        }

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(utilisateur));
        setUser(utilisateur);

        return { utilisateur, token };
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                loginWithToken,
                logout,
                isAuthenticated: !!user,
                loading
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth doit être utilisé dans AuthProvider");
    }

    return context;
};