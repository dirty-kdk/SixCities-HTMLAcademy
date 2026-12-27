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
import { selectCity, selectOffersByCity, selectSortedOffers } from '../store/offers-slice';
import EmptyOffers from '../components/empty-offers/empty-offers';
import UserNavigation from '../components/user-navigation/user-navigation';

const MainPage = () => {
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [currentSort, setCurrentSort] = useState<SortType>('Popular');
  const city = useSelector(selectCity);
  const offersByCity = useSelector(selectOffersByCity);
  const sortedOffers = useSelector((state: RootState) => selectSortedOffers(state, currentSort));
  const isOffersLoading = useSelector((state: RootState) => state.offers.isOffersLoading);
  const offersLoadingError = useSelector((state: RootState) => state.offers.offersLoadingError);
  const dispatch = useDispatch<AppDispatch>();
  const handleCityChange = useCallback((newCity: typeof city) => {
    dispatch(changeCity(newCity));
  }, [dispatch]);
  const isEmptyCity = !isOffersLoading && !offersLoadingError && offersByCity.length === 0;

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
              <UserNavigation />
            </div>
          </div>
        </header>
        <main className={`page__main page__main--index${isEmptyCity ? ' page__main--index-empty' : ''}`}>
          <h1 className="visually-hidden">Cities</h1>
          <div className="tabs">
            <CitiesList
              cities={CITIES}
              currentCity={city}
              onCityChange={handleCityChange}
            />
          </div>
          <div className="cities">
            <div className={`cities__places-container${isEmptyCity ? ' cities__places-container--empty' : ''} container`}>
              {isEmptyCity ? (
                <EmptyOffers cityName={city.name} />
              ) : (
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
              )}
              <div className="cities__right-section">
                {!isOffersLoading && !offersLoadingError && offersByCity.length > 0 && (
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
