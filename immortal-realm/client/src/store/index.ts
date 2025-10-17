import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import characterReducer from './slices/characterSlice'
import battleReducer from './slices/battleSlice'
import { api } from './api'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    character: characterReducer,
    battle: battleReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
