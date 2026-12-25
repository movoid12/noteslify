export type Topic = {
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
  topicId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  topicTitle: string;
};
