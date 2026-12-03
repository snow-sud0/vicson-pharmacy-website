declare module "bcryptjs" {
  export function compare(password: string, hash: string): Promise<boolean>;
  export function hash(password: string, rounds: number): Promise<string>;
  export function hashSync(password: string, rounds: number): string;
}
