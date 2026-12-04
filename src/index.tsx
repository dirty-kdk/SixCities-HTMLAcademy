import { Provider } from 'react-redux';
import { store } from './store';
import { loadOffers } from './store/action';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import offers from './mocks/offers';


const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

store.dispatch(loadOffers(offers));

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App offers={offers}/>
    </Provider>
  </React.StrictMode>
);
