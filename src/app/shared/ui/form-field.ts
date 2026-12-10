import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';

const MESSAGES: Record<string, (e: Record<string, unknown>) => string> = {
  required: () => 'Campo obrigatório',
  email: () => 'E-mail inválido',
  minlength: (e) => `Mínimo de ${e['requiredLength']} caracteres`,
  pattern: () => 'Formato inválido',
  min: (e) => `O valor mínimo é ${e['min']}`,
};

/** Wraps a label + control and shows the first validation error once the control was touched. */
@Component({
  selector: 'app-form-field',
  template: `
    <div class="field" [class.invalid]="error()">
      <label [for]="controlId()">{{ label() }}</label>
      <ng-content />
      @if (error(); as message) {
        <span class="field-error" [id]="controlId() + '-erro'" role="alert">{{ message }}</span>
      }
    </div>
  `,
  styles: ':host { display: block; }',
})
export class FormField {
  readonly label = input.required<string>();
  readonly controlId = input.required<string>();
  readonly control = input.required<AbstractControl>();

  // Reactive forms are not signal-based, so control events (touched, value, status) are bridged to a signal.
  private readonly changes = toSignal(
    toObservable(this.control).pipe(switchMap((control) => control.events.pipe(startWith(null)))),
  );

  protected readonly error = computed(() => {
    this.changes();
    const control = this.control();
    if (!(control.touched || control.dirty) || !control.errors) return null;
    const [key, value] = Object.entries(control.errors)[0];
    return (MESSAGES[key] ?? (() => 'Valor inválido'))(value as Record<string, unknown>);
  });
}
