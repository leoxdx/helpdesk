import 'knex/types/tables';

export type TechnicianHourRepository = {
  id: number;
  technician_id: number;
  hour: string;
};

declare module 'knex/types/tables' {
  export interface Tables {
    technician_hours: TechnicianHourRepository;
  }
}
