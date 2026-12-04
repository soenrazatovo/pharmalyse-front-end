import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(undefined);

async function getJson(res) {
    if (!res.ok) {
        // Fallback if error isn't JSON
        const err = await res.json().catch(() => ({}));
        const error = new Error(err.message || res.statusText);
        error.status = res.status;
        throw error;
    }

    return res.json();
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem('accessToken'));
    const [tokenDecoded, setTokenDecoded] = useState(null);
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (token) {
            try {
                setTokenDecoded(jwtDecode(token));
            }
            catch (error) {
                console.error(error);
                setTokenDecoded(null);
                setToken(null);
                localStorage.removeItem('accessToken');
            }
        } else {
            setTokenDecoded(null);
        }
    }, [token]);

    useEffect(() => {
        if (tokenDecoded) {
            setUser(tokenDecoded.user)
        } else {
            setUser(null)
        }
    }, [tokenDecoded])

    const isTokenExpired = useCallback(() => {
        if (!token) return true;
        if (!tokenDecoded?.exp) return false;
        return Date.now() / 1000 >= tokenDecoded.exp;
    }, [tokenDecoded?.exp]);

    const addToken = useCallback((newToken) => {
        localStorage.setItem('accessToken', newToken);
        setToken(newToken);
    }, []);

    const removeToken = useCallback(() => {
        localStorage.removeItem('accessToken');
        setToken(null);
    }, []);

    const signup = useCallback(async (payload) => {
        const res = await fetch(import.meta.env.VITE_BACKEND_URL + '/user/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        return getJson(res);
    }, []);

    const login = useCallback(async (payload) => {
        const res = await fetch(import.meta.env.VITE_BACKEND_URL + '/user/login', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const data = await getJson(res);
        addToken(data.accessToken);
        return data;
    }, [addToken]);

    const logout = useCallback(async (payload = {}) => {
        try {
            const res = await fetch(import.meta.env.VITE_BACKEND_URL + '/user/logout', {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            return await getJson(res);
        } finally {
            removeToken();
        }
    }, [removeToken]);

    const refresh = useCallback(async () => {
        const res = await fetch(import.meta.env.VITE_BACKEND_URL + '/user/refresh', {
            method: 'POST',
            credentials: 'include'
        });
        const data = await getJson(res);
        addToken(data.accessToken);
        console.log(data.message);
        return data;
    }, [addToken]);

    const authFetch = useCallback(async (url, options = {}) => {
        let currentToken = token;
        
        if (isTokenExpired()) {
            try {
                const res = await refresh();
                currentToken = res.accessToken;
            } catch (error) {
                removeToken();
                throw new Error(error?.message);
            }
        }

        const res = await fetch(import.meta.env.VITE_BACKEND_URL + url, {
            ...options,
            headers: {
                Authorization: `Bearer ${currentToken}`,
                ...options.headers,
            },
        });

        return res;

    }, [token, isTokenExpired, refresh, removeToken]);

    return (
        <AuthContext.Provider value={{ token, tokenDecoded, user, isTokenExpired, authFetch, addToken, removeToken, refresh, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth doit être utilisé dans <AuthProvider>.');
    return context;
}   