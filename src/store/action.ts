import { createAction } from '@reduxjs/toolkit';
import { Offer } from '../mocks/offers';
import { City } from '../const';

export const changeCity = createAction<City>('main/changeCity');
export const loadOffers = createAction<Offer[]>('data/loadOffers');
