import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RealtimeService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:3000');
  }

  onRiderCreated(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('rider_created', (data) => observer.next(data));
    });
  }

  onRiderUpdated(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('rider_updated', (data) => observer.next(data));
    });
  }

  onRiderStatusChanged(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('rider_status_changed', (data) => observer.next(data));
    });
  }
}
