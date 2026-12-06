import { Provider } from 'react-redux';
import { store } from './store';
import { fetchOffers } from './store/action';
import { checkAuth } from './store/action';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

void store.dispatch(fetchOffers());
void store.dispatch(checkAuth());

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
