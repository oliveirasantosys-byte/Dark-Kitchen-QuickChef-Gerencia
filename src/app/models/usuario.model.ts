export interface UsuarioLogado {
  id: number;
  nome: string;
  usuario: string;
  cargo: 'COZINHA' | 'MOTOBOY' | 'GERENTE';
  token: string;
}