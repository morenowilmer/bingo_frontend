export interface TableroBingo {
    columnaB : ItemTabla[];
    columnaI: ItemTabla[];
    columnaN: ItemTabla[];
    columnaG: ItemTabla[];
    columnaO: ItemTabla[];
}

export interface ItemTabla {
    letra: string;
    valor: number;
    marcado: boolean;
}