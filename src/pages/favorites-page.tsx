import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchFavoriteOffers } from '../store/action';
import OffersList from '../components/OffersList/OffersList';
import UserNavigation from '../components/user-navigation/user-navigation';
import Spinner from '../components/spinner/spinner';

type FavoritesPageProps = {
  offers: RootState['offers']['favoriteOffers'];
};

const FavoritesPage = ({ offers }: FavoritesPageProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector((state: RootState) => state.offers.isFavoritesLoading);
  const loadingError = useSelector((state: RootState) => state.offers.favoritesLoadingError);
  const areFavoritesLoaded = useSelector((state: RootState) => state.offers.areFavoritesLoaded);

  useEffect(() => {
    if (!isLoading && !areFavoritesLoaded) {
      void dispatch(fetchFavoriteOffers());
    }
  }, [areFavoritesLoaded, dispatch, isLoading]);

  const cities = [...new Set(offers.map((offer) => offer.city.name))];

  if (isLoading || !areFavoritesLoaded) {
    return <Spinner />;
  }

  let favoritesContent;
  if (loadingError) {
    favoritesContent = <p role="alert">{loadingError}</p>;
  } else if (offers.length === 0) {
    favoritesContent = (
      <section className="favorites favorites--empty">
        <h1 className="visually-hidden">Favorites (empty)</h1>
        <div className="favorites__status-wrapper">
          <b className="favorites__status">Nothing yet saved.</b>
          <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
        </div>
      </section>
    );
  } else {
    favoritesContent = (
      <section className="favorites">
        <h1 className="favorites__title">Saved listing</h1>
        <ul className="favorites__list">
          {cities.map((city) => (
            <li className="favorites__locations-items" key={city}>
              <div className="favorites__locations locations locations--current">
                <div className="locations__item">
                  <span className="locations__item-link">{city}</span>
                </div>
              </div>
              <div className="favorites__places">
                <OffersList
                  offers={offers.filter((offer) => offer.city.name === city)}
                  variant="favorites"
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <div>
      <div className="page">
        <header className="header">
          <div className="container">
            <div className="header__wrapper">
              <div className="header__left">
                <a className="header__logo-link" href="/">
                  <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
                </a>
              </div>
              <UserNavigation />
            </div>
          </div>
        </header>
        <main className={`page__main page__main--favorites${offers.length === 0 ? ' page__main--favorites-empty' : ''}`}>
          <div className="page__favorites-container container">
            {favoritesContent}
          </div>
        </main>
        <footer className="footer container">
          <a className="footer__logo-link" href="/">
            <img className="footer__logo" src="img/logo.svg" alt="6 cities logo" width="64" height="33" />
          </a>
        </footer>
      </div>
    </div>
  );
};

export default FavoritesPage;
