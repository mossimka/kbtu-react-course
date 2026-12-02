import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { storageService } from '../services/storageService.ts';
import type { Creature } from '../types/creature.ts';

export interface GuestFavoritesState {
  items: Creature[];
}

const initialState: GuestFavoritesState = {
  items: storageService.getGuestFavorites(),
};

const guestFavoritesSlice = createSlice({
  name: 'guestFavorites',
  initialState,
  reducers: {
    toggleGuestFavorite(state, action: PayloadAction<Creature>) {
      const exists = state.items.some((item) => item.id === action.payload.id);
      if (exists) {
        state.items = state.items.filter((item) => item.id !== action.payload.id);
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeGuestFavorite(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearGuestFavorites(state) {
      state.items = [];
    },
  },
});

export const { toggleGuestFavorite, removeGuestFavorite, clearGuestFavorites } =
  guestFavoritesSlice.actions;
export default guestFavoritesSlice.reducer;
