import { Injectable } from '@angular/core';
import { SesionUsuario } from '../model/SesionUsuario.model';


@Injectable({
  providedIn: 'root'
})
export class UserSessionService {
  private sessionKey = 'usuario_sesion_bingo';

  constructor() {}

  inicializarSesion(nombreUsuario: string): SesionUsuario {
    const session: SesionUsuario = {
      uuid: this.generateUuid(),
      nombre: nombreUsuario.trim(),
      createdAt: new Date().toISOString()
    };
    sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
    return session;
  }

  obtenerSesion(): SesionUsuario | null {
    const data = sessionStorage.getItem(this.sessionKey);
    return data ? JSON.parse(data) : null;
  }

  tieneSesionActiva(): boolean {
    return this.obtenerSesion() !== null;
  }

  getUsuarioUuid(): string | null {
    return this.obtenerSesion()?.uuid ?? null;
  }

  getNombreUsuario(): string | null {
    return this.obtenerSesion()?.nombre ?? null;
  }

  limpiarSesion(): void {
    sessionStorage.removeItem(this.sessionKey);
  }

  private generateUuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
