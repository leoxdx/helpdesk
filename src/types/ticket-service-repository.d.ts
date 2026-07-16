import 'knex/types/tables';

export type TicketServiceRepository = {
  id: number;
  ticket_id: number;
  service_id: number;
  price: number;
  created_at: string;
};

declare module 'knex/types/tables' {
  export interface Tables {
    ticket_services: TicketServiceRepository;
  }
}
