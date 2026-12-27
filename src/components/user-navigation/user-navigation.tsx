import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppRoute } from '../../const';
import { logout } from '../../store/action';
import { TOKEN_KEY } from '../../api';
import type { AppDispatch, RootState } from '../../store';
import { AuthorizationStatus } from '../../types/authorization';
import { selectFavoriteCount } from '../../store/offers-slice';

const UserNavigation = () => {
  const dispatch = useDispatch<AppDispatch>();
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const email = useSelector((state: RootState) => state.user.email);
  const favoriteCount = useSelector(selectFavoriteCount);

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    dispatch(logout());
  };

  if (authorizationStatus === AuthorizationStatus.Authorized) {
    return (
      <nav className="header__nav">
        <ul className="header__nav-list">
          <li className="header__nav-item user">
            <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Favorites}>
              <div className="header__avatar-wrapper user__avatar-wrapper" />
              <span className="header__user-name user__name">{email}</span>
              <span className="header__favorite-count">{favoriteCount}</span>
            </Link>
          </li>
          <li className="header__nav-item">
            <button className="header__nav-link button" type="button" onClick={handleLogout}>
              <span className="header__signout">Sign out</span>
            </button>
          </li>
        </ul>
      </nav>
    );
  }

  if (authorizationStatus === AuthorizationStatus.NotAuthorized) {
    return (
      <nav className="header__nav">
        <ul className="header__nav-list">
          <li className="header__nav-item">
            <Link className="header__nav-link header__login" to={AppRoute.Login}>Sign in</Link>
          </li>
        </ul>
      </nav>
    );
  }

  return <nav className="header__nav" />;
};

export default UserNavigation;
