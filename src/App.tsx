import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppRoute } from './const';
import MainPage from './pages/main-page';
import LoginPage from './pages/login-page';
import FavoritesPage from './pages/favorites-page';
import OfferPage from './pages/offer-page';
import NotFoundPage from './pages/not-found-page/not-found-page';
import PrivateRoute from './components/private-route/private-route';
import Spinner from './components/spinner/spinner';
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

  let loginPage = <Spinner />;
  if (authorizationStatus === AuthorizationStatus.Authorized) {
    loginPage = <Navigate to={AppRoute.Main} replace />;
  } else if (authorizationStatus === AuthorizationStatus.NotAuthorized) {
    loginPage = <LoginPage />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path={AppRoute.Main} element={<MainPage />} />
        <Route path={AppRoute.Login} element={loginPage} />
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
        <Route path="*" element={<Navigate to={AppRoute.NotFound} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
