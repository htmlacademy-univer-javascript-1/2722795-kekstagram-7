import { sendData } from './api.js';
import { showUploadMessage } from './messages.js';
import { isEscapeKey } from './util.js';
import { resetScale } from './scale.js';
import { resetEffects } from './effects.js';

const MAX_HASHTAGS_COUNT = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_REGEXP = /^#[a-zа-яё0-9]{1,19}$/i;

const ErrorText = {
  HASHTAG_FORMAT: 'Хэш-тег начинается с #, состоит из букв и цифр и содержит не более 20 символов',
  HASHTAG_COUNT: `Не более ${MAX_HASHTAGS_COUNT} хэш-тегов`,
  HASHTAG_UNIQUE: 'Хэш-теги не должны повторяться',
  COMMENT_LENGTH: `Не более ${MAX_COMMENT_LENGTH} символов`,
};

const form = document.querySelector('.img-upload__form');
const fileInput = form.querySelector('.img-upload__input');
const preview = form.querySelector('.img-upload__preview img');
const defaultPreview = preview.src;
const effectPreviews = form.querySelectorAll('.effects__preview');
const overlay = form.querySelector('.img-upload__overlay');
const submitButton = form.querySelector('.img-upload__submit');
const hashtagsInput = form.querySelector('.text__hashtags');
const commentInput = form.querySelector('.text__description');

let previewUrl = '';

const pristine = new Pristine(form, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--invalid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'img-upload__error',
});

const parseHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const isHashtagsFormatValid = (value) =>
  parseHashtags(value).every((hashtag) => HASHTAG_REGEXP.test(hashtag));

const isHashtagsCountValid = (value) =>
  parseHashtags(value).length <= MAX_HASHTAGS_COUNT;

const isHashtagsUnique = (value) => {
  const hashtags = parseHashtags(value).map((hashtag) => hashtag.toLowerCase());
  return new Set(hashtags).size === hashtags.length;
};

const isCommentValid = (value) => value.length <= MAX_COMMENT_LENGTH;

pristine.addValidator(hashtagsInput, isHashtagsFormatValid, ErrorText.HASHTAG_FORMAT, 3, true);
pristine.addValidator(hashtagsInput, isHashtagsCountValid, ErrorText.HASHTAG_COUNT, 2, true);
pristine.addValidator(hashtagsInput, isHashtagsUnique, ErrorText.HASHTAG_UNIQUE, 1, true);
pristine.addValidator(commentInput, isCommentValid, ErrorText.COMMENT_LENGTH);

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    form.reset();
  }
};

const onTextFieldKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.stopPropagation();
  }
};

const resetPreview = () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = '';
  }

  preview.src = defaultPreview;
  effectPreviews.forEach((effect) => {
    effect.style.backgroundImage = '';
  });
};

const onFileInputChange = async () => {
  const [file] = fileInput.files;
  if (!file) {
    return;
  }

  resetPreview();
  const url = URL.createObjectURL(file);
  previewUrl = url;
  preview.src = url;

  try {
    await preview.decode();
  } catch (error) {
    if (previewUrl === url) {
      form.reset();
      showUploadMessage('error');
    }
    return;
  }

  if (previewUrl !== url) {
    return;
  }

  effectPreviews.forEach((effect) => {
    effect.style.backgroundImage = `url("${url}")`;
  });
  openUploadForm();
};

const onFormSubmit = async (evt) => {
  evt.preventDefault();

  if (submitButton.disabled || !pristine.validate()) {
    return;
  }

  const formData = new FormData(form);
  submitButton.disabled = true;

  try {
    await sendData(formData);
  } catch (error) {
    showUploadMessage('error');
    return;
  } finally {
    submitButton.disabled = false;
  }

  form.reset();
  showUploadMessage('success');
};

function openUploadForm() {
  overlay.classList.remove('hidden');
  document.body.classList.add('modal-open');

  document.addEventListener('keydown', onDocumentKeydown);
}

const onFormReset = (evt) => {
  if (submitButton.disabled) {
    evt.preventDefault();
    return;
  }

  overlay.classList.add('hidden');
  document.body.classList.remove('modal-open');

  document.removeEventListener('keydown', onDocumentKeydown);

  resetPreview();
  resetScale();
  resetEffects();
  pristine.reset();
};

fileInput.addEventListener('change', onFileInputChange);
form.addEventListener('submit', onFormSubmit);
form.addEventListener('reset', onFormReset);
hashtagsInput.addEventListener('keydown', onTextFieldKeydown);
commentInput.addEventListener('keydown', onTextFieldKeydown);
