import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFakeStorage } from '../testing/fake-storage';
import { App } from './app';

describe('App', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideFakeStorage()],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture;
  }

  it('renders the main navigation', async () => {
    const fixture = await render();
    const links = Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('nav a')).map((a) =>
      a.textContent?.trim(),
    );
    expect(links).toEqual(['📊 Dashboard', '🧭 Pipeline', '👤 Contatos', '🏢 Empresas']);
  });

  it('toggles the mobile menu', async () => {
    const fixture = await render();
    const el: HTMLElement = fixture.nativeElement;
    const toggle = el.querySelector<HTMLButtonElement>('.menu-toggle')!;
    expect(el.querySelector('.sidebar')?.classList.contains('open')).toBe(false);

    toggle.click();
    await fixture.whenStable();

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('.sidebar')?.classList.contains('open')).toBe(true);
  });
});
