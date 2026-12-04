import {
  ChangeDetectorRef, Component, computed, forwardRef, inject, Injector, input, OnInit,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  UntypedFormGroup,
  NgControl,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
  FormsModule
} from '@angular/forms';
import { Duration, MAX_SECONDS_FORMAT_DURATION, MAX_TIME_FORMAT_DURATION } from 'src/app/utils/duration';
import { FormErrorComponent } from '../form-error/form-error.component';
import { MaskDirective } from '../mask/mask.directive';

const MAX_HOURS_VALUE = 23;
const MAX_MINUTES_VALUE = 59;
const MAX_SECONDS_VALUE = 59;

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'alg-duration[ngModel], alg-duration[formControl], alg-duration[formControlName]',
  templateUrl: './duration.component.html',
  styleUrl: './duration.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DurationComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => DurationComponent),
      multi: true,
    },
  ],
  imports: [ FormsModule, FormErrorComponent, MaskDirective ]
})
export class DurationComponent implements OnInit, ControlValueAccessor, Validator {
  private injector = inject(Injector);
  private changeDetectorRef = inject(ChangeDetectorRef);

  name = input('');
  parentForm = input<UntypedFormGroup>();
  layout = input<'DHM' | 'HMS'>('HMS');
  /**
   * Currently, the backend stores duration values with 2 distinct formats:
   * - 'time': uses MySQL 'time' column, has the shape "h:m:s" and is limited to 838:59:59
   * - 'seconds': the duration is stored as a number of seconds, the limit is the integer limit which is `2147483647`
   *
   * This property allows to decide which limit to apply for validation.
   *
   * If you are using the 'time' format, set `limitToTimeMax` to true.
   */
  limitToTimeMax = input(false);

  control?: AbstractControl;

  protected readonly maxDuration = computed(() => (
    this.limitToTimeMax() ? MAX_TIME_FORMAT_DURATION : MAX_SECONDS_FORMAT_DURATION
  ));

  protected readonly showField = computed(() => ({
    days: this.layout() === 'DHM',
    hours: this.layout() === 'DHM' || this.layout() === 'HMS',
    minutes: this.layout() === 'DHM' || this.layout() === 'HMS',
    seconds: this.layout() === 'HMS',
  }));

  days = '0';
  hours = '0';
  minutes = '0';
  seconds = '0';

  ngOnInit(): void {
    // Inject NgControl at init to avoid circular dependency
    // https://stackoverflow.com/questions/39809084/injecting-ngcontrol-in-custom-validator-directive-causes-cyclic-dependency
    const parentForm = this.parentForm();
    const name = this.name();
    this.control = parentForm && name
      ? parentForm.get(name) ?? undefined
      : this.injector.get(NgControl, null)?.control ?? undefined;
  }

  private lastMs: number | null = null;
  private ignoringEchoes = false;
  private echoTimer: ReturnType<typeof setTimeout> | undefined;

  private onChange: (duration: Duration | null) => void = () => {};

  validate(control: AbstractControl): ValidationErrors | null {
    const duration = control.value as Duration | null;
    if (!duration) return null;
    if (!duration.isValid()) return { invalidDuration: { invalidDuration: true } };
    if (duration.ms > this.maxDuration()) {
      const duration = new Duration(this.maxDuration());
      switch (this.layout()) {
        case 'DHM':
          return { max: { max: duration.getDHM().join(':') } };
        case 'HMS':
          return { max: { max: duration.getHMS().join(':') } };
      }
    }
    return null;
  }

  writeValue(duration: Duration | null): void {
    if (!duration) {
      this.lastMs = null; // a reset must not make the previously stored duration look like an echo
      return;
    }
    this.lastMs = duration.ms;
    this.applySegments(duration);
    this.changeDetectorRef.markForCheck();
    // Firefox may dispatch an `input` on the fields after the programmatic write (see MaskDirective); those
    // echoes must not reach the parent form, which was just marked pristine.
    this.ignoringEchoes = true;
    clearTimeout(this.echoTimer);
    this.echoTimer = setTimeout(() => {
      this.ignoringEchoes = false;
    });
  }

  private applySegments(duration: Duration): void {
    switch (this.layout()) {
      case 'HMS':
        [ this.hours, this.minutes, this.seconds ] = duration.getHMS();
        break;
      case 'DHM':
        [ this.days, this.hours, this.minutes ] = duration.getDHM();
        break;
    }
  }

  registerOnChange(fn: (duration: Duration | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(_fn: (duration: Duration | null) => void): void {
  }

  emitValue(duration: Duration | null): void {
    this.lastMs = duration?.ms ?? null;
    this.onChange(duration);
  }

  handleChange(): void {
    const duration = this.layout() === 'DHM' ? this.handleDHMChange() : this.handleHMSChange();
    if (this.lastMs !== null && (this.ignoringEchoes || duration?.ms === this.lastMs)) {
      // Hydration echo, or the same duration typed differently (`01` vs `1`): restore the canonical segments
      this.applySegments(new Duration(this.lastMs));
      return;
    }
    this.emitValue(duration);
  }

  private handleHMSChange(): Duration | null {
    if (this.hours === '' || this.minutes === '' || this.seconds === '') return null;

    if (+this.minutes > MAX_MINUTES_VALUE) this.minutes = MAX_MINUTES_VALUE.toString();
    if (+this.seconds > MAX_SECONDS_VALUE) this.seconds = MAX_SECONDS_VALUE.toString();

    return Duration.fromHMS(+this.hours, +this.minutes, +this.seconds);
  }

  private handleDHMChange(): Duration | null {
    if (this.days === '' || this.hours === '' || this.minutes === '') return null;

    if (+this.hours > MAX_HOURS_VALUE) this.hours = MAX_HOURS_VALUE.toString();
    if (+this.minutes > MAX_MINUTES_VALUE) this.minutes = MAX_MINUTES_VALUE.toString();

    return Duration.fromDHM(+this.days, +this.hours, +this.minutes);
  }

}
