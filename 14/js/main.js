import { getData } from './api.js';
import { showDataError } from './messages.js';
import { renderThumbnails } from './thumbnails.js';
import { initFilters } from './filters.js';
import './form.js';

getData()
  .then((photos) => {
    renderThumbnails(photos);
    initFilters(photos, renderThumbnails);
  })
  .catch(showDataError);
