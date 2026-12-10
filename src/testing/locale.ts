import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID, Provider } from '@angular/core';

registerLocaleData(localePt);

/** Same locale as the app (pt-BR), so currency and date pipes render like in production. */
export const providePtBr: Provider = { provide: LOCALE_ID, useValue: 'pt-BR' };
