// ProtectedRoute.jsx
import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ProtectedRoute() {
    const { token, isTokenExpired, refresh, removeToken } = useAuth();
    const location = useLocation();
    const [refreshState, setRefreshState] = useState('idle');
    const requiresRefresh = !token || isTokenExpired();

    useEffect(() => {
        if (!requiresRefresh) {
            setRefreshState('idle');
            return;
        }

        let active = true;
        setRefreshState('refreshing');

        refresh()
            .then(() => {
                if (active) setRefreshState('refreshed');
            })
            .catch((error) => {
                console.error(
                    error?.message,
                    'Redirection vers la page de connexion.'
                );
                removeToken();
                if (active) setRefreshState('failed');
            });

        return () => {
            active = false;
        };
    }, [requiresRefresh, refresh, removeToken]);

    if (token && !isTokenExpired() || refreshState === 'refreshed') {
        return <Outlet />;
    }

    if (refreshState === 'failed') {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return null;
}   