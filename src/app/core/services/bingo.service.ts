import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../model/ApiResponse.model';
import { TableroBingo } from '../model/TableroBingo.model';
import { UsuarioConectado } from '../model/UsuarioConectado.model';
import { TableroUsuarioGanador } from '../model/TableroUsuarioGanador.model';

@Injectable({
  providedIn: 'root'
})
export class BingoService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  generarTabla(usuarioConectado: UsuarioConectado): Observable<ApiResponse<TableroBingo>> {
    return this.http.post<ApiResponse<TableroBingo>>(`${this.apiUrl}/bingo/generar-tabla`, usuarioConectado);
  }

  iniciarJuego(): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(`${this.apiUrl}/bingo/iniciar-bingo`, {});
  }

  detenerJuego(): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(`${this.apiUrl}/bingo/detener-bingo`, {});
  }

  continuarJuego(): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(`${this.apiUrl}/bingo/continuar-bingo`, {});
  }

  consultarTabla(datos: any): Observable<ApiResponse<TableroUsuarioGanador>> {
    return this.http.post<ApiResponse<TableroUsuarioGanador>>(`${this.apiUrl}/bingo/consultar-tabla`, datos);
  }
}
