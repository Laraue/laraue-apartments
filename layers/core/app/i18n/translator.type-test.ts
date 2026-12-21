import { createTranslator } from './translator'

// Compile-time regression cases; this function is never executed.
export const assertTranslationTypes = () => {
  // @ts-expect-error Every supported language is required.
  createTranslator({ en: { save: 'Save' } }, 'en')
  const en = { cancel: 'Cancel', save: 'Save' }
  // @ts-expect-error Every key in English must also exist in the other languages.
  createTranslator({ en, ka: { save: 'შენახვა' }, ru: { save: 'Сохранить' } }, 'ru')
  const { t } = createTranslator(
    { en: { save: 'Save' }, ka: { save: 'შენახვა' }, ru: { save: 'Сохранить' } },
    'en',
  )
  // @ts-expect-error Unknown keys are rejected.
  t('missing')
}
