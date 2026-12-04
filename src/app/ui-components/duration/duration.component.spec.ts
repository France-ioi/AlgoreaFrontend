import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Duration } from 'src/app/utils/duration';
import { DurationComponent } from './duration.component';

@Component({
  template: '<alg-duration [formControl]="control" />',
  imports: [ ReactiveFormsModule, DurationComponent ],
})
class HostComponent {
  control = new FormControl<Duration | null>(null);
}

describe('DurationComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let control: FormControl<Duration | null>;

  const fields = (): HTMLInputElement[] => Array.from(fixture.nativeElement.querySelectorAll('input'));
  // ngModel writes in a microtask, which starts the echo-hold timers; wait for those timers to elapse
  const flushMacrotask = async (): Promise<void> => {
    await Promise.resolve();
    await new Promise(resolve => setTimeout(resolve));
  };
  const type =(index: number, value: string): void => {
    const field = fields()[index]!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ HostComponent ] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    control = fixture.componentInstance.control;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.nativeElement.querySelector('alg-duration')).toBeTruthy();
  });

  it('ignores a late empty input echo after a programmatic write', async () => {
    control.setValue(Duration.fromHMS(1, 10, 15));
    control.markAsPristine();
    fixture.detectChanges();
    await Promise.resolve();
    type(0, '');
    await flushMacrotask();
    fixture.detectChanges();

    expect(fields()[0]!.value).toBe('1');
    expect(control.pristine).toBeTrue();
    expect(control.value?.ms).toBe(Duration.fromHMS(1, 10, 15).ms);
  });

  it('does not become dirty when the same duration is typed differently', async () => {
    control.setValue(Duration.fromHMS(1, 10, 15));
    control.markAsPristine();
    fixture.detectChanges();
    await flushMacrotask();
    fixture.detectChanges();
    await flushMacrotask();
    type(0, '01');
    await flushMacrotask();
    fixture.detectChanges();

    expect(control.pristine).toBeTrue();
    expect(control.value?.ms).toBe(Duration.fromHMS(1, 10, 15).ms);
  });

  it('emits on a real edit', async () => {
    control.setValue(Duration.fromHMS(1, 10, 15));
    control.markAsPristine();
    fixture.detectChanges();
    await flushMacrotask();
    fixture.detectChanges();
    await flushMacrotask();
    type(1, '11');

    expect(control.dirty).toBeTrue();
    expect(control.value?.ms).toBe(Duration.fromHMS(1, 11, 15).ms);
  });
});
