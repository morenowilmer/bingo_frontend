import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BingoService } from '../core/services/bingo.service';
import { UserSessionService } from '../core/services/user-session.service';
import { ItemTabla, TableroBingo } from '../core/model/TableroBingo.model';
import { SorteoWebsocketService } from '../core/services/sorteo-websocket.service';
import { TableroWebsocketService } from '../core/services/tablero-websocket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-bingo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bingo.component.html',
  styleUrls: ['./bingo.component.scss'],
})
export class BingoComponent implements OnInit, OnDestroy {
  title = 'Bingo';
  tablero: TableroBingo | null = null;
  loading = false;
  error?: string;
  rows = [0, 1, 2, 3, 4];
  estadoJuego = 'Inicial';

  usuarioInicioSesion = false;
  nombreUsuario = '';
  errorNombreUsuario = '';

  itemSorteado: ItemTabla | null = null;
  tableroCompleto: TableroBingo | null = null;
  private subsItem: Subscription[] = [];
  private subsTablero: Subscription[] = [];

  constructor(
    private bingoService: BingoService,
    private userSessionService: UserSessionService,
    private sorteoWebsocketService: SorteoWebsocketService,
    private tableroWebsocketService: TableroWebsocketService
  ) {}

  ngOnInit(): void {
    if (this.userSessionService.tieneSesionActiva()) {
      this.usuarioInicioSesion = true;
      this.cargarTablero();

      this.sorteoWebsocketService.joinItemRoom();
      this.tableroWebsocketService.joinTableroCompletoRoom();
      this.getItemSorteado();
      const s1 = this.sorteoWebsocketService.getConnectionStatus().subscribe((connected) => {});
      this.subsItem.push(s1);
      this.getTableroCompleto();
      const s2 = this.tableroWebsocketService.getConnectionStatus().subscribe((connected) => {});
      this.subsTablero.push(s2);
    }
  }

  guardarNombreUsuario(): void {
    this.errorNombreUsuario = '';

    if (!this.nombreUsuario || this.nombreUsuario.trim().length === 0) {
      this.errorNombreUsuario = 'El nombre es obligatorio';
      return;
    }

    if (this.nombreUsuario.trim().length < 2) {
      this.errorNombreUsuario = 'El nombre debe tener al menos 2 caracteres';
      return;
    }

    this.userSessionService.inicializarSesion(this.nombreUsuario);
    this.usuarioInicioSesion = true;
    this.errorNombreUsuario = '';

    this.cargarTablero();
  }

  cargarTablero(): void {
    this.loading = true;
    this.error = undefined;
    const nombreUsuario = this.getNombreUsuario();
    const uuid = this.getUsuarioUuid();
    this.bingoService
      .generarTabla({ idUsuario: uuid!, nombre: nombreUsuario! })
      .subscribe({
        next: (res) => {
          this.tablero = res.respuesta;
        },
        error: (err) => {
          console.error(
            'No se pudo obtener el tablero. Intente de nuevo.',
            err
          );
          this.error = 'No se pudo obtener el tablero. Intente de nuevo.';
        },
        complete: () => {
          this.loading = false;
        },
      });
  }

  getUsuarioUuid(): string | null {
    return this.userSessionService.getUsuarioUuid();
  }

  getNombreUsuario(): string | null {
    return this.userSessionService.getNombreUsuario();
  }

  getItemSorteado() {
    const s = this.sorteoWebsocketService
      .getItemSorteado()
      .subscribe((item) => {
        console.log('Item sorteado recibido en admin:', item);
        this.itemSorteado = item;
        this.getTableroUsuario();
      });
    this.subsItem.push(s);
  }

  getTableroCompleto() {
    const s = this.tableroWebsocketService
      .getTableroCompleto()
      .subscribe((tablero) => {
        this.tableroCompleto = tablero;
      });
    this.subsTablero.push(s);
  }

  getTableroUsuario() {
    const nombreUsuario = this.getNombreUsuario();
    const uuid = this.getUsuarioUuid();
    this.bingoService
      .consultarTabla({ idUsuario: uuid!, nombre: nombreUsuario! })
      .subscribe({
        next: (res) => {
          this.tablero = res.respuesta.tablero;
          this.estadoJuego = res.respuesta.estadoJuego;
          if (res.respuesta.juegoFinalizo) {
            alert(res.respuesta.mensaje);
          }
        },
        error: (err) => {
          console.error(
            'No se pudo obtener el tablero. Intente de nuevo.',
            err
          );
          this.error = 'No se pudo obtener el tablero. Intente de nuevo.';
        },
        complete: () => {
          this.loading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.subsItem.forEach((s) => s.unsubscribe());
    this.subsTablero.forEach((s) => s.unsubscribe());
    this.sorteoWebsocketService.disconnect();
    this.tableroWebsocketService.disconnect();
  }
}
