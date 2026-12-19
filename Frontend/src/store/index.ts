import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from '@/store/slices/auth.slice';
import lookupReducer from '@/store/slices/lookup.slice';

const persistConfig = {
    key: 'root',
    version: 1,
    storage,
    whitelist: ['auth'], // Auth (including tokens) persisted to localStorage. Known tradeoff: XSS could read tokens; HttpOnly cookies would reduce that risk.
};

const rootReducer = combineReducers({
    auth: authReducer,
    lookups: lookupReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
