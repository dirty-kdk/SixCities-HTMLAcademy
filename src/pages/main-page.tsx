import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { changeCity } from '../store/action';
import { CITIES } from '../const';
import OffersList from '../components/OffersList/OffersList';
import Map from '../components/map/map';
import CitiesList from '../components/cities-list/cities-list';
import SortOptions from '../components/sort-options/sort-options';
import type { SortType } from '../types/sort';
import Spinner from '../components/spinner/spinner';
import { Link } from 'react-router-dom';
import { AppRoute } from '../const';
import { AuthorizationStatus } from '../types/authorization';
import { logout } from '../store/action';
import { selectCity, selectOffers, selectOffersByCity, selectSortedOffers } from '../store/offers-slice';

const MainPage = () => {
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [currentSort, setCurrentSort] = useState<SortType>('Popular');
  const city = useSelector(selectCity);
  const offers = useSelector(selectOffers);
  const offersByCity = useSelector(selectOffersByCity);
  const sortedOffers = useSelector((state: RootState) => selectSortedOffers(state, currentSort));
  const isOffersLoading = useSelector((state: RootState) => state.offers.isOffersLoading);
  const offersLoadingError = useSelector((state: RootState) => state.offers.offersLoadingError);
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const isAuthorized = authorizationStatus === AuthorizationStatus.Authorized;
  const isNotAuthorized = authorizationStatus === AuthorizationStatus.NotAuthorized;
  const dispatch = useDispatch<AppDispatch>();
  const handleCityChange = useCallback((newCity: typeof city) => {
    dispatch(changeCity(newCity));
  }, [dispatch]);

  return (
    <div>
      <div className="page page--gray page--main">
        <header className="header">
          <div className="container">
            <div className="header__wrapper">
              <div className="header__left">
                <a className="header__logo-link header__logo-link--active">
                  <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
                </a>
              </div>
              <nav className="header__nav">
                <ul className="header__nav-list">
                  {isAuthorized && (
                    <>
                      <li className="header__nav-item user">
                        <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Favorites}>
                          <div className="header__avatar-wrapper user__avatar-wrapper" />
                          <span className="header__user-name user__name">My account</span>
                        </Link>
                      </li>
                      <li className="header__nav-item">
                        <button className="header__nav-link button" type="button" onClick={() => {
                          localStorage.removeItem('token');
                          dispatch(logout());
                        }}
                        >
                          <span className="header__signout">Sign out</span>
                        </button>
                      </li>
                    </>
                  )}
                  {isNotAuthorized && (
                    <li className="header__nav-item">
                      <Link className="header__nav-link header__login" to={AppRoute.Login}>Sign in</Link>
                    </li>
                  )}
                </ul>
              </nav>
            </div>
          </div>
        </header>
        <main className="page__main page__main--index">
          <h1 className="visually-hidden">Cities</h1>
          <div className="tabs">
            <CitiesList
              cities={CITIES}
              currentCity={city}
              onCityChange={handleCityChange}
            />
          </div>
          <div className="cities">
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{offersByCity.length} places to stay in {city.name}</b>
                <SortOptions
                  currentSort={currentSort}
                  onSortChange={setCurrentSort}
                />
                {isOffersLoading && <Spinner />}
                {!isOffersLoading && offersLoadingError && (
                  <p role="alert">{offersLoadingError}</p>
                )}
                {!isOffersLoading && !offersLoadingError && (
                  <OffersList
                    offers={sortedOffers}
                    onOfferHover={setActiveOfferId}
                  />
                )}
              </section>
              <div className="cities__right-section">
                {!isOffersLoading && !offersLoadingError && offers.length > 0 && (
                  <Map
                    city={city}
                    offers={offersByCity}
                    activeOfferId={activeOfferId}
                  />
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainPage;
