export interface MessageInterface {
  id: string;
  author: string;
  content: string;
  date: Date;
  isSent: boolean;
  idFromClient: string;
  views: string[];
}
