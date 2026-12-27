import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppRoute, CITIES } from '../const';
import UserNavigation from '../components/user-navigation/user-navigation';
import type { AppDispatch } from '../store';
import { changeCity, login } from '../store/action';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const [city] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!password.trim()) {
      setErrorMessage('Password cannot contain only spaces.');
      return;
    }

    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage('Password must contain a Latin letter and a number.');
      return;
    }

    setIsSubmitting(true);
    const result = await dispatch(login({ email, password }));
    setIsSubmitting(false);

    if (login.rejected.match(result)) {
      setErrorMessage(result.payload ?? 'Unable to sign in. Check your email and password.');
    }
  };

  return (
    <div>
      <div className="page page--gray page--login">
        <header className="header">
          <div className="container">
            <div className="header__wrapper">
              <div className="header__left">
                <Link className="header__logo-link" to={AppRoute.Main}>
                  <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
                </Link>
              </div>
              <UserNavigation />
            </div>
          </div>
        </header>
        <main className="page__main page__main--login">
          <div className="page__login-container container">
            <section className="login">
              <h1 className="login__title">Sign in</h1>
              <form className="login__form form" onSubmit={(event) => {
                void handleSubmit(event);
              }}
              >
                <div className="login__input-wrapper form__input-wrapper">
                  <label className="visually-hidden">E-mail</label>
                  <input
                    className="login__input form__input"
                    type="email"
                    value={email}
                    name="email"
                    placeholder="Email"
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
                <div className="login__input-wrapper form__input-wrapper">
                  <label className="visually-hidden">Password</label>
                  <input
                    className="login__input form__input"
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>
                {errorMessage && <p role="alert">{errorMessage}</p>}
                <button className="login__submit form__submit button" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            </section>
            <section className="locations locations--login locations--current">
              <div className="locations__item">
                <Link className="locations__item-link" to={AppRoute.Main} onClick={() => dispatch(changeCity(city))}>
                  <span>{city.name}</span>
                </Link>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LoginPage;
