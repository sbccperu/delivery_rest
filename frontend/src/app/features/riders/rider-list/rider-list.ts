import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { RiderService } from '../../../core/services/rider.service';
import { RealtimeService } from '../../../core/services/realtime.service';
import { Rider } from '../../../core/models/rider.model';
import { RiderFormComponent } from '../rider-form/rider-form';

@Component({
  selector: 'app-rider-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RiderFormComponent],
  templateUrl: './rider-list.html',
  styleUrls: ['./rider-list.scss']
})
export class RiderListComponent implements OnInit, OnDestroy {
  riders: Rider[] = [];
  filteredRiders: Rider[] = [];
  isLoading = true;
  searchTerm = '';

  showForm = false;
  selectedRider: Rider | null = null;
  isViewMode = false;
  activeDropdownId: number | null = null;

  stats = {
    total: 0,
    active: 0,
    activePercent: 0,
    inactive: 0,
    inactivePercent: 0,
    withVehicle: 0,
    withVehiclePercent: 0
  };

  private subscriptions = new Subscription();

  constructor(
    private riderService: RiderService,
    private realtimeService: RealtimeService
  ) {}

  ngOnInit(): void {
    this.loadRiders();
    this.setupRealtimeListeners();
  }

  @HostListener('window:tenantChanged')
  onTenantChanged() {
    this.loadRiders();
  }

  loadRiders() {
    this.isLoading = true;
    this.riderService.getAllRiders(false).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.riders = res.data;
          this.applyFilter();
        } else {
          this.riders = [];
          this.filteredRiders = [];
          this.applyFilter();
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading riders', err);
        this.riders = [];
        this.filteredRiders = [];
        this.applyFilter();
        this.isLoading = false;
      }
    });
  }

  setupRealtimeListeners() {
    this.subscriptions.add(
      this.realtimeService.onRiderCreated().subscribe((newRider: Rider) => {
        this.riders.push(newRider);
        this.applyFilter();
      })
    );

    this.subscriptions.add(
      this.realtimeService.onRiderUpdated().subscribe((updatedRider: Rider) => {
        const index = this.riders.findIndex(r => r.id === updatedRider.id);
        if (index !== -1) {
          this.riders[index] = updatedRider;
          this.applyFilter();
        }
      })
    );

    this.subscriptions.add(
      this.realtimeService.onRiderStatusChanged().subscribe((data: {id: number, isActive: boolean}) => {
        const index = this.riders.findIndex(r => r.id === Number(data.id));
        if (index !== -1) {
          this.riders[index].isActive = data.isActive;
          this.applyFilter();
        }
      })
    );
  }

  onSearch() {
    if (this.searchTerm.trim() === '') {
      this.applyFilter();
      return;
    }
    this.isLoading = true;
    this.riderService.searchRiders(this.searchTerm).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.filteredRiders = res.data;
        } else {
          this.filteredRiders = [];
        }
        this.calculateStats();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  applyFilter() {
    if (!this.searchTerm) {
      this.filteredRiders = [...this.riders];
    }
    this.calculateStats();
  }

  calculateStats() {
    const total = this.filteredRiders.length;
    const active = this.filteredRiders.filter(r => r.isActive).length;
    const inactive = total - active;
    const withVehicle = this.filteredRiders.filter(r => !!r.vehiclePlate).length;

    this.stats = {
      total,
      active,
      activePercent: total > 0 ? Math.round((active / total) * 100) : 0,
      inactive,
      inactivePercent: total > 0 ? Math.round((inactive / total) * 100) : 0,
      withVehicle,
      withVehiclePercent: total > 0 ? Math.round((withVehicle / total) * 100) : 0
    };
  }

  openNewRiderForm() {
    this.selectedRider = null;
    this.isViewMode = false;
    this.showForm = true;
  }

  openEditRiderForm(rider: Rider) {
    this.selectedRider = rider;
    this.isViewMode = false;
    this.showForm = true;
  }

  openViewRiderForm(rider: Rider) {
    this.selectedRider = rider;
    this.isViewMode = true;
    this.showForm = true;
  }

  toggleDropdown(riderId: number, event: Event) {
    event.stopPropagation();
    if (this.activeDropdownId === riderId) {
      this.activeDropdownId = null;
    } else {
      this.activeDropdownId = riderId;
    }
  }

  toggleStatus(rider: Rider) {
    this.activeDropdownId = null;
    const newStatus = !rider.isActive;
    this.riderService.updateStatus(rider.id!, newStatus).subscribe({
      next: (res) => {
        if (res.success) {
          rider.isActive = newStatus;
          this.calculateStats();
        }
      }
    });
  }

  closeForm() {
    this.showForm = false;
    this.selectedRider = null;
  }

  onFormSaved() {
    this.closeForm();
    // No need to manually reload if realtime events are working, 
    // but we can trigger a reload just in case, or let websockets handle it.
    // We'll trust the websockets!
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
