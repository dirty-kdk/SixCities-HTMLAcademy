import { memo, useState } from 'react';
import type { SortType } from '../../types/sort';

export type { SortType } from '../../types/sort';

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
  const [isOpen, setIsOpen] = useState(false);

  return (
    <form className="places__sorting" action="#" method="get">
      <span className="places__sorting-caption">Sort by</span>
      <span
        className="places__sorting-type"
        tabIndex={0}
        role="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            setIsOpen((open) => !open);
          }
        }}
      >
        {currentSort}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </span>
      {isOpen && (
        <ul className="places__options places__options--custom places__options--opened">
          {SORT_OPTIONS.map((sortOption) => (
            <li
              className={`places__option ${sortOption === currentSort ? 'places__option--active' : ''}`}
              key={sortOption}
              tabIndex={0}
              onClick={() => {
                onSortChange(sortOption);
                setIsOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSortChange(sortOption);
                  setIsOpen(false);
                }
              }}
            >
              {sortOption}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

const MemoizedSortOptions = memo(SortOptions);

export default MemoizedSortOptions;
