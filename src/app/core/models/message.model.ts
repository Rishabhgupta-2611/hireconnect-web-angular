export interface MessageResponse {
  id: number;
  senderId: string;
  receiverId: string;
  applicationId?: number;
  content: string;
  isRead: boolean;
  createdAt: string;
  senderName?: string;
  receiverName?: string;
  contactName?: string;
  contactRole?: string;
  contactCompanyName?: string;
  currentUserSide?: string;
}

export interface MessageRequest {
  receiverId: string;
  applicationId?: number;
  content: string;
}
