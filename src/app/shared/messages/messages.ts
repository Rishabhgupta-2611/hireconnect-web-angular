import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../core/services/message';
import { MessageResponse } from '../../core/models/message.model';
import { TokenStorage } from '../../core/services/token-storage';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.html',
  styleUrl: './messages.scss'
})
export class Messages implements OnInit {
  private messageService = inject(MessageService);
  private route = inject(ActivatedRoute);
  private tokenStorage = inject(TokenStorage);

  currentUser: { userId: string; role: string } | null = null;
  allMessages: MessageResponse[] = [];
  conversations: {
    contactId: string;
    contactName: string;
    contactRole?: string;
    contactCompanyName?: string;
    messages: MessageResponse[];
    unreadCount: number;
    latestDate: string;
    latestMessage: string;
  }[] = [];

  selectedContactId: string | null = null;
  selectedContactName: string = '';
  activeConversation: MessageResponse[] = [];

  newMessageContent = '';

  isLoading = true;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    const userId = this.tokenStorage.getUserId();
    const role = this.tokenStorage.getRole();
    if (userId && role) {
      this.currentUser = { userId, role } as any;
    }
    this.loadMessages();
    this.route.queryParams.subscribe(params => {
      if (params['contactId']) {
        this.selectedContactId = params['contactId'];
      }
    });
  }

  loadMessages(): void {
    this.isLoading = true;
    this.messageService.getMyMessages().subscribe({
      next: (data: MessageResponse[]) => {
        this.allMessages = data;
        this.processConversations();
        this.isLoading = false;

        if (this.selectedContactId) {
          this.selectConversation(this.selectedContactId);
        }
      },
      error: () => {
        this.errorMessage = 'Failed to load messages.';
        this.isLoading = false;
      }
    });
  }

  processConversations(): void {
    const map = new Map<string, MessageResponse[]>();

    this.allMessages.forEach(msg => {
      // contactId = the OTHER person's userId
      const contactId = msg.senderId === this.currentUser?.userId ? msg.receiverId : msg.senderId;
      if (!map.has(contactId)) {
        map.set(contactId, []);
      }
      map.get(contactId)?.push(msg);
    });

    this.conversations = Array.from(map.entries()).map(([contactId, msgs]) => {
      // Sort messages in ascending order for chat view
      msgs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      const unreadCount = msgs.filter(m => m.receiverId === this.currentUser?.userId && !m.isRead).length;
      const latestMsg = msgs[msgs.length - 1];
      const latestDate = latestMsg ? latestMsg.createdAt : '';
      const latestMessage = latestMsg ? latestMsg.content : '';

      // Resolve contact name from the backend-enriched fields
      const contactName = this.resolveContactName(contactId, msgs);
      const contactRole = this.resolveContactRole(msgs);
      const contactCompanyName = this.resolveContactCompanyName(msgs);

      return { contactId, contactName, contactRole, contactCompanyName, messages: msgs, unreadCount, latestDate, latestMessage };
    });

    // Sort conversations by latest message descending
    this.conversations.sort((a, b) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime());
  }

  /**
   * Resolve the contact display name from message data.
   * The backend enriches each message with contactName, senderName, receiverName.
   */
  private resolveContactName(contactId: string, msgs: MessageResponse[]): string {
    // First try: use contactName from any message (backend sets this per-message)
    for (const msg of msgs) {
      if (msg.contactName && !this.looksLikeUUID(msg.contactName)) {
        return msg.contactName;
      }
    }

    // Second try: look at senderName/receiverName
    for (const msg of msgs) {
      if (msg.senderId === contactId && msg.senderName && !this.looksLikeUUID(msg.senderName)) {
        return msg.senderName;
      }
      if (msg.receiverId === contactId && msg.receiverName && !this.looksLikeUUID(msg.receiverName)) {
        return msg.receiverName;
      }
    }

    // Fallback based on current user role
    return this.getFallbackContactLabel();
  }

  private resolveContactRole(msgs: MessageResponse[]): string | undefined {
    for (const msg of msgs) {
      if (msg.contactRole) return msg.contactRole;
    }
    return undefined;
  }

  private resolveContactCompanyName(msgs: MessageResponse[]): string | undefined {
    for (const msg of msgs) {
      if (msg.contactCompanyName) return msg.contactCompanyName;
    }
    return undefined;
  }

  /**
   * Check if a string looks like a UUID to prevent showing it as a name.
   */
  private looksLikeUUID(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  selectConversation(contactId: string): void {
    this.selectedContactId = contactId;
    const conv = this.conversations.find(c => c.contactId === contactId);
    this.activeConversation = conv ? conv.messages : [];
    this.selectedContactName = conv?.contactName || this.getFallbackContactLabel();

    // Mark unread as read
    const unreadMsgs = this.activeConversation.filter(m => m.receiverId === this.currentUser?.userId && !m.isRead);
    unreadMsgs.forEach(m => {
      this.messageService.markAsRead(m.id).subscribe(() => {
        m.isRead = true;
      });
    });

    if (conv) {
      conv.unreadCount = 0;
    }
  }

  sendMessage(): void {
    if (!this.selectedContactId || !this.newMessageContent.trim()) return;

    this.messageService.sendMessage({
      receiverId: this.selectedContactId,
      content: this.newMessageContent.trim()
    }).subscribe({
      next: (msg: MessageResponse) => {
        this.newMessageContent = '';
        this.loadMessages(); // reload to get updated conversation
      },
      error: () => {
        this.errorMessage = 'Failed to send message.';
      }
    });
  }

  /**
   * Get display name for a message sender.
   * Shows "You" for current user's own messages.
   */
  getSenderDisplayName(msg: MessageResponse): string {
    if (msg.senderId === this.currentUser?.userId) {
      return 'You';
    }
    if (msg.senderName && !this.looksLikeUUID(msg.senderName)) {
      return msg.senderName;
    }
    return this.selectedContactName || this.getFallbackContactLabel();
  }

  /**
   * Provide a human-readable fallback label when backend name is unavailable.
   */
  getFallbackContactLabel(): string {
    if (!this.currentUser?.role) {
      return 'User';
    }
    // If current user is a recruiter, the contact is a candidate and vice versa
    return this.currentUser.role === 'RECRUITER' ? 'Candidate' : 'Recruiter';
  }

  /**
   * Get the initials for the avatar display.
   */
  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.split(' ').filter(p => p.length > 0);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  }
}
