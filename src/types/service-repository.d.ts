import 'knex/types/tables';

export type ServiceRepository = {
  id: number;
  title: string;
  price: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

declare module 'knex/types/tables' {
  export interface Tables {
    services: ServiceRepository;
  }
}
