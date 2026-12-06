import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppRoute } from './const';
import MainPage from './pages/main-page';
import LoginPage from './pages/login-page';
import FavoritesPage from './pages/favorites-page';
import OfferPage from './pages/offer-page';
import NotFoundPage from './pages/not-found-page/not-found-page';
import PrivateRoute from './components/private-route/private-route';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';
import { fetchFavoriteOffers } from './store/action';
import { AuthorizationStatus } from './types/authorization';

const App = () => {
  const favoriteOffers = useSelector((state: RootState) => state.offers.favoriteOffers);
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (authorizationStatus === AuthorizationStatus.Authorized) {
      void dispatch(fetchFavoriteOffers());
    }
  }, [authorizationStatus, dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path={AppRoute.Main} element={<MainPage />} />
        <Route path={AppRoute.Login} element={<LoginPage />} />
        <Route
          path={AppRoute.Favorites}
          element={(
            <PrivateRoute>
              <FavoritesPage offers={favoriteOffers} />
            </PrivateRoute>
          )}
        />
        <Route path={`${AppRoute.Offer}/:id`} element={<OfferPage />} />
        <Route path={AppRoute.NotFound} element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
