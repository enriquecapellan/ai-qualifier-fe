export interface Company {
  id: string;
  ownerId: string;
  domain: string;
  name: string | null;
  summary: string | null;
  createdAt: Date;
  updatedAt: Date;
}
