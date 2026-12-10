import { Component } from '@angular/core';
import { gerarSemana } from '../../core/datas';

/** Prévia ilustrativa da agenda ("Hoje" + semana) usada nas telas de login e cadastro. */
@Component({
  selector: 'app-agenda-preview',
  host: { class: 'contents' },
  templateUrl: './agenda-preview.html',
})
export class AgendaPreview {
  semana = gerarSemana();
}
