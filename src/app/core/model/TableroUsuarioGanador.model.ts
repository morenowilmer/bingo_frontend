import { TableroBingo } from "./TableroBingo.model";

export interface TableroUsuarioGanador {
    tablero: TableroBingo;
    estadoJuego: string;
    mensaje: string;
    juegoFinalizo: boolean;
}