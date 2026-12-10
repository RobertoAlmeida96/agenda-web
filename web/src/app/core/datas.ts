export interface DiaSemana {
  wd: string;
  dia: number;
  hoje: boolean;
}

export interface DiaISO {
  iso: string; // "2026-12-10"
  wd: string; // inicial do dia: D, S, T...
  hoje: boolean;
}

/** Data de hoje no formato ISO curto "2026-12-10" (horário local). */
export function hojeISO(): string {
  return new Date().toLocaleDateString('en-CA');
}

/** Semana atual (domingo a sábado) em ISO, com inicial do dia e marca de hoje. */
export function semanaISO(): DiaISO[] {
  const hoje = new Date();
  const inicio = new Date(hoje);
  inicio.setDate(hoje.getDate() - hoje.getDay());
  const iniciais = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return {
      iso: d.toLocaleDateString('en-CA'),
      wd: iniciais[i],
      hoje: d.toDateString() === hoje.toDateString(),
    };
  });
}

/** Data de hoje por extenso em pt-BR, ex.: "Quarta-feira, 9 de dezembro". */
export function dataDeHoje(): string {
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Semana atual (domingo a sábado) com o dia de hoje marcado. */
export function gerarSemana(): DiaSemana[] {
  const hoje = new Date();
  const inicio = new Date(hoje);
  inicio.setDate(hoje.getDate() - hoje.getDay()); // volta pro domingo
  const fmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return {
      wd: fmt.format(d).replace('.', ''),
      dia: d.getDate(),
      hoje: d.toDateString() === hoje.toDateString(),
    };
  });
}
