import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MessageService } from '../../core/services/message';
import { TokenStorage } from '../../core/services/token-storage';
import { Messages } from './messages';

describe('Messages', () => {
  let messageService: {
    getMyMessages: ReturnType<typeof vi.fn>;
    markAsRead: ReturnType<typeof vi.fn>;
    sendMessage: ReturnType<typeof vi.fn>;
  };
  let tokenStorage: {
    getUserId: ReturnType<typeof vi.fn>;
    getRole: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    messageService = {
      getMyMessages: vi.fn(),
      markAsRead: vi.fn(),
      sendMessage: vi.fn()
    };

    tokenStorage = {
      getUserId: vi.fn(() => 'me'),
      getRole: vi.fn(() => 'CANDIDATE')
    };

    await TestBed.configureTestingModule({
      imports: [Messages],
      providers: [
        { provide: MessageService, useValue: messageService },
        { provide: TokenStorage, useValue: tokenStorage },
        { provide: ActivatedRoute, useValue: { queryParams: of({}) } }
      ]
    }).compileComponents();
  });

  it('loads and groups conversations by contact', () => {
    messageService.getMyMessages.mockReturnValue(
      of([
        {
          id: 1,
          senderId: 'me',
          receiverId: 'user-2',
          content: 'Hi',
          isRead: true,
          createdAt: '2026-05-01T10:00:00Z'
        },
        {
          id: 2,
          senderId: 'user-2',
          receiverId: 'me',
          content: 'Hello',
          isRead: false,
          createdAt: '2026-05-01T11:00:00Z'
        },
        {
          id: 3,
          senderId: 'user-3',
          receiverId: 'me',
          content: 'Another thread',
          isRead: false,
          createdAt: '2026-05-01T12:00:00Z'
        }
      ])
    );
    messageService.markAsRead.mockReturnValue(of(void 0));

    const fixture = TestBed.createComponent(Messages);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.currentUser).toEqual({ userId: 'me', role: 'CANDIDATE' });
    expect(component.conversations).toHaveLength(2);
    expect(component.conversations[0].contactId).toBe('user-3');
    expect(component.isLoading).toBe(false);

    component.selectConversation('user-2');

    expect(component.activeConversation).toHaveLength(2);
    expect(messageService.markAsRead).toHaveBeenCalledWith(2);
    expect(component.conversations.find((conversation) => conversation.contactId === 'user-2')?.unreadCount).toBe(0);
  });

  it('sends a trimmed message and reloads conversations on success', () => {
    messageService.getMyMessages.mockReturnValue(of([]));
    messageService.sendMessage.mockReturnValue(
      of({
        id: 9,
        senderId: 'me',
        receiverId: 'user-2',
        content: 'Hello there',
        isRead: false,
        createdAt: '2026-05-01T13:00:00Z'
      })
    );

    const fixture = TestBed.createComponent(Messages);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    const loadMessagesSpy = vi.spyOn(component, 'loadMessages');
    component.selectedContactId = 'user-2';
    component.newMessageContent = '  Hello there  ';

    component.sendMessage();

    expect(messageService.sendMessage).toHaveBeenCalledWith({
      receiverId: 'user-2',
      content: 'Hello there'
    });
    expect(component.newMessageContent).toBe('');
    expect(loadMessagesSpy).toHaveBeenCalled();
  });

  it('does not send empty messages and shows an error when sending fails', () => {
    messageService.getMyMessages.mockReturnValue(of([]));
    messageService.sendMessage.mockReturnValue(throwError(() => new Error('boom')));

    const fixture = TestBed.createComponent(Messages);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.sendMessage();
    expect(messageService.sendMessage).not.toHaveBeenCalled();

    component.selectedContactId = 'user-2';
    component.newMessageContent = 'Hello';
    component.sendMessage();

    expect(component.errorMessage).toBe('Failed to send message.');
  });
});
