import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../../const';
import type { AppDispatch, RootState } from '../../store';
import { changeFavoriteStatus } from '../../store/action';
import { AuthorizationStatus } from '../../types/authorization';

type FavoriteButtonProps = {
  offerId: string;
  isFavorite: boolean;
  variant?: 'card' | 'offer';
};

const FavoriteButton = ({ offerId, isFavorite, variant = 'card' }: FavoriteButtonProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [hasError, setHasError] = useState(false);
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const isUpdating = useSelector((state: RootState) => state.offers.favoriteUpdatingIds.includes(offerId));
  const isOfferButton = variant === 'offer';
  const buttonClass = isOfferButton ? 'offer__bookmark-button' : 'place-card__bookmark-button';
  const iconClass = isOfferButton ? 'offer__bookmark-icon' : 'place-card__bookmark-icon';

  const handleClick = async () => {
    if (authorizationStatus !== AuthorizationStatus.Authorized) {
      navigate(AppRoute.Login);
      return;
    }
    if (isUpdating) {
      return;
    }

    setHasError(false);
    try {
      await dispatch(changeFavoriteStatus({ offerId, status: isFavorite ? 0 : 1 })).unwrap();
    } catch (error) {
      if (error === '401') {
        navigate(AppRoute.Login);
      } else {
        setHasError(true);
      }
    }
  };

  return (
    <>
      <button
        className={`${buttonClass} button${isFavorite ? ` ${buttonClass}--active` : ''}`}
        type="button"
        aria-pressed={isFavorite}
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        disabled={isUpdating}
        onClick={() => {
          void handleClick();
        }}
      >
        <svg className={iconClass} width={isOfferButton ? '31' : '18'} height={isOfferButton ? '33' : '19'}>
          <use xlinkHref="#icon-bookmark"></use>
        </svg>
        <span className="visually-hidden">{isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {hasError && <span role="alert">Unable to update favorites. Please try again.</span>}
    </>
  );
};

export default FavoriteButton;
