import '@formatjs/intl-locale/polyfill-force';
import '@formatjs/intl-pluralrules/polyfill-force';
import '@formatjs/intl-pluralrules/locale-data/en';
import '@formatjs/intl-pluralrules/locale-data/lt';

import { i18n, type Values } from '@lingui/core';
import { useLingui } from '@lingui/react';
import { generateMessageId } from '@lingui/message-utils/generateMessageId';
import { getLocales } from 'expo-localization';

import { storage } from '@/lib/storage';
import { messages as en } from '@/locales/en/messages.js';
import { messages as lt } from '@/locales/lt/messages.js';
import type { MessageId } from '@/locales/message-id';

const LOCALE_KEY = 'locale';

export const APP_LOCALES = ['en', 'lt'] as const;
export type AppLocale = (typeof APP_LOCALES)[number];

const catalogs = { en, lt } as const;

export function isAppLocale(
  value: string | null | undefined,
): value is AppLocale {
  return value === 'en' || value === 'lt';
}

function deviceLocale(): AppLocale {
  const languageCode = getLocales()[0]?.languageCode;
  return isAppLocale(languageCode) ? languageCode : 'en';
}

function resolveLocale(): AppLocale {
  const stored = storage.getString(LOCALE_KEY);
  return isAppLocale(stored) ? stored : deviceLocale();
}

i18n.load(catalogs);
i18n.activate(resolveLocale());

export function getAppLocale(): AppLocale {
  return isAppLocale(i18n.locale) ? i18n.locale : 'en';
}

export function setAppLocale(locale: AppLocale) {
  if (locale === i18n.locale) {
    return;
  }
  i18n.activate(locale);
  storage.set(LOCALE_KEY, locale);
}

export type AppMessage = {
  message: MessageId;
  values?: Values;
};

export function t(id: MessageId, values?: Values, locale = i18n.locale) {
  void locale;
  return i18n._(generateMessageId(id), values, { message: id });
}

export function useTranslation() {
  const { i18n } = useLingui();
  const locale = i18n.locale;

  return (id: MessageId, values?: Values) => t(id, values, locale);
}

export { i18n };
