import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { storageService } from '../services/storageService.ts';
import authReducer from '../store/authSlice.ts';
import guestFavoritesReducer, {
  clearGuestFavorites,
  removeGuestFavorite,
  toggleGuestFavorite,
} from '../store/guestFavoritesSlice.ts';

const storageListener = createListenerMiddleware();

storageListener.startListening({
  matcher: isAnyOf(toggleGuestFavorite, removeGuestFavorite, clearGuestFavorites),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as {
      guestFavorites: { items: ReturnType<typeof storageService.getGuestFavorites> };
    };
    storageService.setGuestFavorites(state.guestFavorites.items);
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    guestFavorites: guestFavoritesReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(storageListener.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
