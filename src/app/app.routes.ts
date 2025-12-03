import { Routes } from '@angular/router';
import { BingoComponent } from './bingo/bingo.component';
import { AdminComponent } from './administrador/admin.component';

export const routes: Routes = [
	{ path: '', component: BingoComponent },
	{ path: 'admin', component: AdminComponent },
];
