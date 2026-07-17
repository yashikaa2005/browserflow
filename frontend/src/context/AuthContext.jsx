import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { STORAGE_KEY_TOKEN } from '../constants/storage';
import api from '../api/axios';
import { queryClient } from '../providers/QueryProvider';

const LOGIN = 'LOGIN';
const LOGOUT = 'LOGOUT';
const SET_LOADING = 'SET_LOADING';
const SET_USER = 'SET_USER';

const initialState = {
  token: localStorage.getItem(STORAGE_KEY_TOKEN) || null,
  user: null,
  loading: true, // Start loading to bootstrap auth
};

function authReducer(state, action) {
  switch (action.type) {
    case LOGIN:
      return { ...state, token: action.payload };
    case LOGOUT:
      return { ...state, token: null, user: null, loading: false };
    case SET_USER:
      return { ...state, user: action.payload, loading: false };
    case SET_LOADING:
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const bootstrapAuth = async () => {
      if (!state.token) {
        dispatch({ type: SET_LOADING, payload: false });
        return;
      }
      
      try {
        const response = await api.get('/auth/me');
        dispatch({ type: SET_USER, payload: response.data.data.user });
      } catch (error) {
        console.error('Auth bootstrap failed:', error);
        localStorage.removeItem(STORAGE_KEY_TOKEN);
        dispatch({ type: LOGOUT });
      }
    };

    bootstrapAuth();
  }, [state.token]); // If token changes (e.g. login), fetch user

  const login = (token, user) => {
    queryClient.clear();
    localStorage.setItem(STORAGE_KEY_TOKEN, token);
    dispatch({ type: LOGIN, payload: token });
    if (user) {
      dispatch({ type: SET_USER, payload: user });
    }
  };

  const logout = () => {
    queryClient.clear();
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    dispatch({ type: LOGOUT });
  };

  const value = {
    token: state.token,
    user: state.user,
    loading: state.loading,
    login,
    logout,
    isAuthenticated: !!state.token && !!state.user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
