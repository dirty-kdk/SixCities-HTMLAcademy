import { Navigate } from 'react-router-dom';
import { AppRoute } from '../../const';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { AuthorizationStatus } from '../../types/authorization';
import Spinner from '../spinner/spinner';

type PrivateRouteProps = {
  children: JSX.Element;
};

const PrivateRoute = ({ children }: PrivateRouteProps): JSX.Element => {
  const status = useSelector((state: RootState) => state.user.authorizationStatus);

  if (status === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (status === AuthorizationStatus.Authorized) {
    return children;
  }

  return <Navigate to={AppRoute.Login} replace />;
};

export default PrivateRoute;
