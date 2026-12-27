export type Workspace = {
  id: string;
  title: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  userId: string;
  noteCount: number;
};

export type Note = {
  id: string;
  title: string;
  content: string;
  workspaceId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  workspaceTitle: string;
};
