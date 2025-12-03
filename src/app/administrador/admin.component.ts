import { TableroWebsocketService } from './../core/services/tablero-websocket.service';
import { SorteoWebsocketService } from './../core/services/sorteo-websocket.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioConectado } from '../core/model/UsuarioConectado.model';
import { AdminWebSocketService } from '../core/services/Admin-websockect.service';
import { Subscription } from 'rxjs';
import { BingoService } from '../core/services/bingo.service';
import { ItemTabla, TableroBingo } from '../core/model/TableroBingo.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit, OnDestroy {
  estadoJuego = 'stopped';

  usuarios: UsuarioConectado[] = [];
  itemSorteado: ItemTabla | null = null;
  tableroCompleto: TableroBingo | null = null;
  private subsUsuario: Subscription[] = [];
  private subsItem: Subscription[] = [];
  private subsTablero: Subscription[] = [];

  constructor(
    private adminWebSocketService: AdminWebSocketService,
    private sorteoWebsocketService: SorteoWebsocketService,
    private tableroWebsocketService: TableroWebsocketService,
    private bingoService: BingoService
  ) {
  }

  ngOnInit(): void {
    this.adminWebSocketService.joinAdminRoom();
    this.sorteoWebsocketService.joinItemRoom();
    this.tableroWebsocketService.joinTableroCompletoRoom();
    this.getUsuarios();
    const s = this.adminWebSocketService.getConnectionStatus().subscribe(connected => {
    });
    this.subsUsuario.push(s);
    this.getItemSorteado();
    const s2 = this.sorteoWebsocketService.getConnectionStatus().subscribe(connected => {
    });
    this.subsItem.push(s2);
    this.getTableroCompleto();
    const s3 = this.tableroWebsocketService.getConnectionStatus().subscribe(connected => {
    });
    this.subsTablero.push(s3);
  }

  getUsuarios() {
    const s = this.adminWebSocketService.getUsuarios().subscribe(usuarios => {
      this.usuarios = usuarios;
    });
    this.subsUsuario.push(s);
  }

  getItemSorteado() {
    const s = this.sorteoWebsocketService.getItemSorteado().subscribe(item => {
      console.log('Item sorteado recibido en admin:', item);
      this.itemSorteado = item;
    });
    this.subsItem.push(s);
  }

  getTableroCompleto() {
    const s = this.tableroWebsocketService.getTableroCompleto().subscribe(tablero => {
      this.tableroCompleto = tablero;
    });
    this.subsTablero.push(s);
  }

  ngOnDestroy(): void {
    this.subsUsuario.forEach(s => s.unsubscribe());
    this.subsItem.forEach(s => s.unsubscribe());
    this.subsTablero.forEach(s => s.unsubscribe());
    this.adminWebSocketService.disconnect();
    this.sorteoWebsocketService.disconnect();
    this.tableroWebsocketService.disconnect();
  }

  iniciarJuego(): void {
    this.estadoJuego = 'running';
    this.bingoService.iniciarJuego().subscribe({
      next: (response) => {
        console.log('Juego iniciado exitosamente:', response);
      },
      error: (error) => {
        console.error('Error al iniciar el juego:', error);
      }
    });
  }

  detenerJuego(): void {
    this.estadoJuego = 'stopped';
    this.bingoService.detenerJuego().subscribe({
      next: (response) => {
        console.log('Juego detenido exitosamente:', response);
      },
      error: (error) => {
        console.error('Error al detener el juego:', error);
      }
    });
  }

  continuarJuego(): void {
    this.estadoJuego = 'running';
    this.bingoService.continuarJuego().subscribe({
      next: (response) => {
        console.log('Juego continuado exitosamente:', response);
      },
      error: (error) => {
        console.error('Error al continuar el juego:', error);
      }
    });
  }
}
