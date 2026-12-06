import { combineReducers } from '@reduxjs/toolkit';
import { offersReducer } from './offers-slice';
import { userReducer } from './user-slice';

export const reducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
});
