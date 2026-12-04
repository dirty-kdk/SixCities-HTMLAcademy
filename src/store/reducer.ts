import { createReducer } from '@reduxjs/toolkit';
import { CITIES } from '../const';
import type { Offer } from '../mocks/offers';
import { changeCity, loadOffers } from './action';

type State = {
    city: typeof CITIES[number]
    offers: Offer[]
}

const initialState: State = {
    city: CITIES[0],
    offers: []
}

export const reducer = createReducer(initialState, (builder) => {
    builder.addCase(changeCity, (state, action) => {
        state.city = action.payload
    })
        .addCase(loadOffers, (state, action) => {
            state.offers = action.payload
        })
})