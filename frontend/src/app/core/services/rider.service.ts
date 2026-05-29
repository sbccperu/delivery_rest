import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rider } from '../models/rider.model';

@Injectable({
  providedIn: 'root'
})
export class RiderService {
  private apiUrl = 'http://localhost:3000/api/riders';
  private currentTenant = '';

  constructor(private http: HttpClient) {}

  setTenant(tenantCode: string) {
    this.currentTenant = tenantCode;
  }

  getTenant(): string {
    return this.currentTenant;
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'X-Tenant-Code': this.currentTenant
    });
  }

  getAllRiders(onlyActive: boolean = true): Observable<any> {
    const params = new HttpParams().set('onlyActive', onlyActive.toString());
    return this.http.get<any>(this.apiUrl, { headers: this.getHeaders(), params });
  }

  createRider(rider: Rider): Observable<any> {
    return this.http.post<any>(this.apiUrl, rider, { headers: this.getHeaders() });
  }

  updateRider(id: number, rider: Rider): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, rider, { headers: this.getHeaders() });
  }

  getRiderById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  searchRiders(term: string): Observable<any> {
    const params = new HttpParams().set('term', term);
    return this.http.get<any>(`${this.apiUrl}/search`, { headers: this.getHeaders(), params });
  }

  updateStatus(id: number, isActive: boolean): Observable<any> {
    const params = new HttpParams().set('isActive', isActive.toString());
    return this.http.patch<any>(`${this.apiUrl}/${id}/status`, null, { headers: this.getHeaders(), params });
  }
}
