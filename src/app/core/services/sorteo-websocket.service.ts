import { Injectable } from '@angular/core';
import { ItemTabla } from '../model/TableroBingo.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

@Injectable({
  providedIn: 'root',
})
export class SorteoWebsocketService {
  private itemSubject: BehaviorSubject<ItemTabla> = new BehaviorSubject<ItemTabla>({ letra: '', valor: 0, marcado: false });
  private connectionSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private client: Client | null = null;

  constructor() {
    this.createClient();
  }

  private createClient(): void {
    const url = 'http://localhost:8091/ws-connect';

    this.client = new Client({
      reconnectDelay: 5000,
      debug: (msg: string) => console.debug('[STOMP]', msg),
      webSocketFactory: () => new SockJS(url) as any,
    });

    this.client.onConnect = (frame) => {
      console.log('STOMP connected:', frame.headers);
      this.connectionSubject.next(true);
      if (!this.client) {
        return;
      }
      const destinations = ['/topic/bingo/numero-sorteo'];

      destinations.forEach((dest) => {
        try {
          this.client?.subscribe(dest, (message: IMessage) => {
            console.log(`Mensaje recibido en ${dest}:`, message.body);
            try {
              const parsed = JSON.parse(message.body);
              this.itemSubject.next(parsed as ItemTabla);
            } catch (err) {
              console.warn('Error convirtiendo mensaje recibido', dest);
            }
          });
        } catch (err) {
          console.warn('Error conectando al destino', dest, err);
        }
      });
    };

    this.client.onStompError = (frame) => {
      this.connectionSubject.next(false);
    };
    this.client.onWebSocketClose = (evt) => {
      this.connectionSubject.next(false);
    };
  }

  joinItemRoom(): void {
    if (!this.client) {
      this.createClient();
    }
    try {
      this.client?.activate();
    } catch (err) {
      console.error('Error activando STOMP', err);
    }
  }

  isActive(): boolean {
    return !!this.client?.active;
  }

  subscribeTo(destination: string): void {
    if (!this.client || !this.client.active) {
      return;
    }
    this.client.subscribe(destination, (message: IMessage) => {
      console.log(`Mensaje recibido en ${destination}:`, message.body);
    });
  }

  disconnect(): void {
    try {
      this.client?.deactivate();
      console.log('STOMP client deactivated');
      this.connectionSubject.next(false);
    } catch (err) {
      console.error('Error deactivating STOMP client', err);
    }
  }

  getItemSorteado(): Observable<ItemTabla> {
    return this.itemSubject.asObservable();
  }

  getConnectionStatus(): Observable<boolean> {
    return this.connectionSubject.asObservable();
  }
}
