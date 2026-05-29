import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RiderService } from './core/services/rider.service';
import { FormsModule } from '@angular/forms';
import { RiderListComponent } from './features/riders/rider-list/rider-list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RiderListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  title = 'Administración de Motorizados';
  
  tenantCodes = [
    { code: 'LOCAL1', name: 'Local Principal' },
    { code: 'LOCAL2', name: 'Local Norte' },
    { code: 'LOCAL3', name: 'Local Sur' },
    { code: 'LOCAL4', name: 'Local Este' },
    { code: 'LOCAL5', name: 'Local Oeste' },
    { code: 'LOCAL6', name: 'Local Centro' },
    { code: 'LENIADOR', name: 'QA (LENIADOR)' }
  ];

  selectedTenant = 'LENIADOR';
  isTenantDropdownOpen = false;
  
  // API Info Modal state
  isApiInfoModalOpen = false;
  apiBffUrl = 'http://localhost:3000/api';
  apiExternalUrl = 'https://api-motorizado-qa.sbccperu.com/api/v1';

  constructor(private riderService: RiderService) {}

  openApiInfoModal() {
    this.isApiInfoModalOpen = true;
  }

  closeApiInfoModal() {
    this.isApiInfoModalOpen = false;
  }

  ngOnInit() {
    this.riderService.setTenant(this.selectedTenant);
  }

  toggleTenantDropdown() {
    this.isTenantDropdownOpen = !this.isTenantDropdownOpen;
  }

  selectTenant(code: string) {
    this.selectedTenant = code;
    this.isTenantDropdownOpen = false;
    this.onTenantChange();
  }

  get selectedTenantName() {
    return this.tenantCodes.find(t => t.code === this.selectedTenant)?.name || 'Seleccionar...';
  }

  onTenantChange() {
    this.riderService.setTenant(this.selectedTenant);
    window.dispatchEvent(new CustomEvent('tenantChanged'));
  }
}
