import 'knex/types/tables';

export type TicketRepository = {
  id: number;
  client_id: number;
  technician_id: number;
  description: string;
  status: 'open' | 'in_progress' | 'closed';
  created_at: string;
  updated_at: string;
};

declare module 'knex/types/tables' {
  export interface Tables {
    tickets: TicketRepository;
  }
}
