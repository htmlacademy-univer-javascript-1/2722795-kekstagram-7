const RANDOM_PHOTOS_COUNT = 10;
const FILTER_DELAY = 500;

const filters = document.querySelector('.img-filters');
const filtersForm = filters.querySelector('.img-filters__form');

const getRandomPhotos = (photos) => {
  const remainingPhotos = photos.slice();
  const randomPhotos = [];

  while (randomPhotos.length < RANDOM_PHOTOS_COUNT && remainingPhotos.length > 0) {
    const index = Math.floor(Math.random() * remainingPhotos.length);
    const [photo] = remainingPhotos.splice(index, 1);
    randomPhotos.push(photo);
  }

  return randomPhotos;
};

const filterPhotos = (photos, filterId) => {
  switch (filterId) {
    case 'filter-random':
      return getRandomPhotos(photos);
    case 'filter-discussed':
      return photos.slice().sort((first, second) => second.comments.length - first.comments.length);
    default:
      return photos;
  }
};

const initFilters = (photos, renderPhotos) => {
  let timeoutId;

  const onFiltersFormClick = (evt) => {
    const button = evt.target.closest('.img-filters__button');
    if (!button) {
      return;
    }

    filtersForm.querySelector('.img-filters__button--active').classList.remove('img-filters__button--active');
    button.classList.add('img-filters__button--active');

    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      renderPhotos(filterPhotos(photos, button.id));
    }, FILTER_DELAY);
  };

  filtersForm.addEventListener('click', onFiltersFormClick);
  filters.classList.remove('img-filters--inactive');
};

export { initFilters };
