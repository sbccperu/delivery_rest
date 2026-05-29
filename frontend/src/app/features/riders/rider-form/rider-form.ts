import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Rider } from '../../../core/models/rider.model';
import { RiderService } from '../../../core/services/rider.service';

@Component({
  selector: 'app-rider-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './rider-form.html',
  styleUrls: ['./rider-form.scss']
})
export class RiderFormComponent implements OnInit {
  @Input() rider: Rider | null = null;
  @Input() isViewMode: boolean = false;
  @Output() closeForm = new EventEmitter<void>();
  @Output() saveSuccess = new EventEmitter<void>();

  riderForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';

  constructor(private fb: FormBuilder, private riderService: RiderService) {
    this.riderForm = this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]*$')]],
      documentType: ['DNI', Validators.required],
      documentNumber: ['', Validators.required],
      vehiclePlate: ['', Validators.required],
      vehicleBrand: [''],
      vehicleModel: [''],
      vehicleColor: [''],
      vehicleType: ['MOTO', Validators.required],
      password: ['']
    });
  }

  ngOnInit(): void {
    if (this.rider) {
      this.riderForm.patchValue(this.rider);
      this.riderForm.get('password')?.setValidators([Validators.minLength(4)]);
    } else {
      this.riderForm.get('password')?.setValidators([Validators.required, Validators.minLength(4)]);
    }
    this.riderForm.get('password')?.updateValueAndValidity();

    if (this.isViewMode) {
      this.riderForm.disable();
    }
  }

  onSubmit() {
    if (this.riderForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';
    const formValue = { ...this.riderForm.value };

    if (this.rider && this.rider.id) {
      if (!formValue.password) {
        delete formValue.password;
      }
      this.riderService.updateRider(this.rider.id, formValue).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.saveSuccess.emit();
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage = err.error?.message || 'Error al actualizar';
        }
      });
    } else {
      this.riderService.createRider(formValue).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.saveSuccess.emit();
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage = err.error?.message || 'Error al crear';
        }
      });
    }
  }

  onCancel() {
    this.closeForm.emit();
  }
}
