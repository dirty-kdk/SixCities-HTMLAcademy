import { Link, Navigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchOffer, fetchNearbyOffers, fetchReviews } from '../store/action';
import ReviewForm from '../components/review-form/review-form';
import Spinner from '../components/spinner/spinner';
import { AppRoute } from '../const';
import { AuthorizationStatus } from '../types/authorization';

const OfferPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const offer = useSelector((state: RootState) => state.offers.currentOffer);
  const currentOfferId = useSelector((state: RootState) => state.offers.currentOfferId);
  const isOfferLoading = useSelector((state: RootState) => state.offers.isOfferLoading);
  const offerLoadingError = useSelector((state: RootState) => state.offers.offerLoadingError);
  const offerNotFound = useSelector((state: RootState) => state.offers.offerNotFound);
  const nearbyOffers = useSelector((state: RootState) => state.offers.nearbyOffers);
  const reviews = useSelector((state: RootState) => state.offers.reviews);
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);

  useEffect(() => {
    if (id) {
      void dispatch(fetchOffer(id));
      void dispatch(fetchNearbyOffers(id));
      void dispatch(fetchReviews(id));
    }
  }, [dispatch, id]);

  // Ignore Redux data left by a previously viewed route until this id is loaded.
  if (isOfferLoading || currentOfferId !== id) {
    return <Spinner />;
  }

  if (offerNotFound) {
    return <Navigate to={AppRoute.NotFound} replace />;
  }

  if (offerLoadingError) {
    return <p role="alert">{offerLoadingError}</p>;
  }

  if (!offer) {
    return <Navigate to={AppRoute.NotFound} replace />;
  }

  const offerImages = offer.images?.length ? offer.images : [offer.previewImage];
  const offerGoods = offer.goods ?? [];
  const offerHost = offer.host ?? { name: 'Host', avatarUrl: '', isPro: false };

  return (
    <div>
      <div className="page">
        <header className="header">
          <div className="container">
            <div className="header__wrapper">
              <div className="header__left">
                <a className="header__logo-link" href="main.html">
                  <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
                </a>
              </div>
              <nav className="header__nav">
                <ul className="header__nav-list">
                  <li className="header__nav-item user">
                    <a className="header__nav-link header__nav-link--profile" href="#">
                      <div className="header__avatar-wrapper user__avatar-wrapper">
                      </div>
                      <span className="header__user-name user__name">Oliver.conner@gmail.com</span>
                      <span className="header__favorite-count">3</span>
                    </a>
                  </li>
                  <li className="header__nav-item">
                    <a className="header__nav-link" href="#">
                      <span className="header__signout">Sign out</span>
                    </a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </header>
        <main className="page__main page__main--offer">
          <section className="offer">
            <div className="offer__gallery-container container">
              <div className="offer__gallery">
                {offerImages.map((image) => (
                  <div className="offer__image-wrapper" key={image}>
                    <img className="offer__image" src={image} alt={offer.title} />
                  </div>
                ))}
              </div>
            </div>
            <div className="offer__container container">
              <div className="offer__wrapper">
                {offer.isPremium && <div className="offer__mark"><span>Premium</span></div>}
                <div className="offer__name-wrapper">
                  <h1 className="offer__name">
                    {offer.title}
                  </h1>
                  <button className="offer__bookmark-button button" type="button">
                    <svg className="offer__bookmark-icon" width="31" height="33">
                      <use xlinkHref="#icon-bookmark"></use>
                    </svg>
                    <span className="visually-hidden">To bookmarks</span>
                  </button>
                </div>
                <div className="offer__rating rating">
                  <div className="offer__stars rating__stars">
                    <span style={{ width: `${(offer.rating / 5) * 100}%` }}></span>
                    <span className="visually-hidden">Rating</span>
                  </div>
                  <span className="offer__rating-value rating__value">{offer.rating}</span>
                </div>
                <ul className="offer__features">
                  <li className="offer__feature offer__feature--entire">
                    {offer.type}
                  </li>
                  <li className="offer__feature offer__feature--bedrooms">
                    {offer.bedrooms ?? 0} {(offer.bedrooms ?? 0) === 1 ? 'Bedroom' : 'Bedrooms'}
                  </li>
                  <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults ?? 1} {(offer.maxAdults ?? 1) === 1 ? 'adult' : 'adults'}
                  </li>
                </ul>
                <div className="offer__price">
                  <b className="offer__price-value">&euro;{offer.price}</b>
                  <span className="offer__price-text">&nbsp;night</span>
                </div>
                <div className="offer__inside">
                  <h2 className="offer__inside-title">What&apos;s inside</h2>
                  <ul className="offer__inside-list">
                    {offerGoods.map((good) => <li className="offer__inside-item" key={good}>{good}</li>)}
                  </ul>
                </div>
                <div className="offer__host">
                  <h2 className="offer__host-title">Meet the host</h2>
                  <div className="offer__host-user user">
                    <div className="offer__avatar-wrapper offer__avatar-wrapper--pro user__avatar-wrapper">
                      {offerHost.avatarUrl && <img className="offer__avatar user__avatar" src={offerHost.avatarUrl} width="74" height="74" alt={offerHost.name} />}
                    </div>
                    <span className="offer__user-name">
                      {offerHost.name}
                    </span>
                    <span className="offer__user-status">
                      {offerHost.isPro ? 'Pro' : ''}
                    </span>
                  </div>
                  <div className="offer__description">
                    <p className="offer__text">{offer.description ?? ''}</p>
                  </div>
                </div>
                <section className="offer__reviews reviews">
                  <h2 className="reviews__title">Reviews &middot; <span className="reviews__amount">{reviews.length}</span></h2>
                  <ul className="reviews__list">
                    {reviews.map((review) => {
                      const reviewDate = new Date(review.date);
                      return (
                        <li className="reviews__item" key={review.id}>
                          <div className="reviews__user user">
                            <div className="reviews__avatar-wrapper user__avatar-wrapper">
                              <img className="reviews__avatar user__avatar" src={review.user.avatarUrl} width="54" height="54" alt={review.user.name} />
                            </div>
                            <span className="reviews__user-name">{review.user.name}</span>
                          </div>
                          <div className="reviews__info">
                            <div className="reviews__rating rating">
                              <div className="reviews__stars rating__stars">
                                <span style={{ width: `${(review.rating / 5) * 100}%` }}></span>
                                <span className="visually-hidden">Rating</span>
                              </div>
                            </div>
                            <p className="reviews__text">{review.comment}</p>
                            <time className="reviews__time" dateTime={review.date}>{reviewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</time>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  {authorizationStatus === AuthorizationStatus.Authorized && id && <ReviewForm offerId={id} />}
                </section>
              </div>
            </div>
            <section className="offer__map map"></section>
          </section>
          <div className="container">
            <section className="near-places places">
              <h2 className="near-places__title">Other places in the neighbourhood</h2>
              <div className="near-places__list places__list">
                {nearbyOffers.map((nearbyOffer) => (
                  <article className="near-places__card place-card" key={nearbyOffer.id}>
                    {nearbyOffer.isPremium && <div className="place-card__mark"><span>Premium</span></div>}
                    <div className="near-places__image-wrapper place-card__image-wrapper">
                      <Link to={`${AppRoute.Offer}/${nearbyOffer.id}`}>
                        <img className="place-card__image" src={nearbyOffer.previewImage} width="260" height="200" alt={nearbyOffer.title} />
                      </Link>
                    </div>
                    <div className="place-card__info">
                      <div className="place-card__price-wrapper">
                        <div className="place-card__price"><b className="place-card__price-value">&euro;{nearbyOffer.price}</b><span className="place-card__price-text">&#47;&nbsp;night</span></div>
                      </div>
                      <div className="place-card__rating rating"><div className="place-card__stars rating__stars"><span style={{ width: `${(nearbyOffer.rating / 5) * 100}%` }}></span></div></div>
                      <h2 className="place-card__name"><Link to={`${AppRoute.Offer}/${nearbyOffer.id}`}>{nearbyOffer.title}</Link></h2>
                      <p className="place-card__type">{nearbyOffer.type}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default OfferPage;
