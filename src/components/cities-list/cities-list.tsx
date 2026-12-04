import type { City } from "../../const";

type CitiesListProps = {
    cities: readonly City[]
    currentCity: City
    onCityChange: (city: City) => void
}

function CitiesList({
    cities,
    currentCity,
    onCityChange
}: CitiesListProps): JSX.Element {
    return (
        <section className="locations container">
            <ul className="locations__list tabs__list">
                {cities.map((city) => (
                    <li className="locations__item" key={city.name}>
                        <button
                            className={`locations__item-link tabs__item ${city.name === currentCity.name ? 'tabs__item--active' : ''
                                }`}
                            type="button"
                            onClick={() => onCityChange(city)}
                        >
                            <span>{city.name}</span>
                        </button>
                    </li>
                ))}
            </ul>
    </section>
    )
}

export default CitiesList