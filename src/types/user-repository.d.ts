import 'knex/types/tables';

export type UserRepository = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'technician' | 'client';
  created_at: string;
  updated_at: string;
};

declare module 'knex/types/tables' {
  export interface Tables {
    users: UserRepository;
  }
}
