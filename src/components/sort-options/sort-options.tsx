export type SortType =
  | 'Popular'
  | 'Price: low to high'
  | 'Price: high to low'
  | 'Top rated first';

type SortOptionsProps = {
  currentSort: SortType;
  onSortChange: (sort: SortType) => void;
};

const SORT_OPTIONS: SortType[] = [
  'Popular',
  'Price: low to high',
  'Price: high to low',
  'Top rated first',
];

function SortOptions({ currentSort, onSortChange }: SortOptionsProps): JSX.Element {
  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by</span>
      <span className="places__sorting-type" tabIndex={0}>
        {currentSort}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </span>
      <ul className="places__options places__options--custom places__options--opened">
        {SORT_OPTIONS.map((sortOption) => (
          <li
            className={`places__option ${sortOption === currentSort ? 'places__option--active' : ''}`}
            key={sortOption}
            tabIndex={0}
            onClick={() => onSortChange(sortOption)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                onSortChange(sortOption);
              }
            }}
          >
            {sortOption}
          </li>
        ))}
      </ul>
    </form>
  );
}

export default SortOptions;
