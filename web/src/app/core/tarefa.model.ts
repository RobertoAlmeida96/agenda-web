export interface Tarefa {
  id: string;
  titulo: string;
  anotacao?: string | null;
  data?: string | null;  // "2026-11-24"
  hora?: string | null;  // "14:30:00"
  concluida: boolean;
  importante: boolean;
  urgente: boolean;
}
