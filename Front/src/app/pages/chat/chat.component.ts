import { Component, ElementRef, ViewChild, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { BadgeModule } from 'primeng/badge';
import { MenuModule } from 'primeng/menu';
import { SplitPipe } from './split.pipe';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { ChatService, ChatSession, Message, UserPreferences } from '../service/chat.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ToastModule, 
    ButtonModule, 
    DialogModule,
    ScrollPanelModule,
    InputTextModule,
    TooltipModule,
    BadgeModule,
    MenuModule,
    SplitPipe
  ],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
  providers: [MessageService]
})
export class ChatComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  // Chat state
  sessions: ChatSession[] = [];
  currentSession: ChatSession | null = null;
  messages: Message[] = [];
  userMessage: string = '';
  userInput: string = ''; // Add this
  isTyping: boolean = false;
  isBotTyping: boolean = false; // Add this
  isSidebarCollapsed: boolean = false;
  showHistorySidebar: boolean = true; // Add this

  // Search
  searchQuery: string = '';
  historySearchQuery: string = ''; // Add this
  filteredSessions: ChatSession[] = [];
  filteredHistory: ChatSession[] = []; // Add this
  private searchSubject = new Subject<string>();

  // Dialogs
  showSettings: boolean = false;
  showSettingsDialog: boolean = false; // Add this
  showStats: boolean = false;
  showStatsDialog: boolean = false; // Add this

  // User preferences
  userPreferences: UserPreferences = {
    theme: 'light',
    language: 'fr',
    soundEnabled: false
  };
  preferences: UserPreferences = { // Add this (alias)
    theme: 'light',
    language: 'fr',
    soundEnabled: false
  };

  // Quick replies
  quickReplies = [ // Add this
    { icon: '🏗️', label: 'Nouveau projet', prompt: 'Je veux créer un nouveau projet de construction' },
    { icon: '💰', label: 'Budget', prompt: 'Aide-moi à estimer le budget de mon projet' },
    { icon: '📋', label: 'Planning', prompt: 'Comment créer un planning de projet ?' },
    { icon: '👥', label: 'Équipe', prompt: 'Comment gérer mon équipe efficacement ?' }
  ];

  // Stats
  stats = {
    totalSessions: 0,
    totalMessages: 0,
    userMessages: 0,
    botMessages: 0,
    averageMessagesPerSession: 0
  };

  private destroy$ = new Subject<void>();

  constructor(
    private chatService: ChatService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadSessions();
    this.loadUserPreferences();
    this.setupSearch();
    this.subscribeToCurrentSession();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============================================
  // Subscriptions
  // ============================================
  subscribeToCurrentSession() {
    this.chatService.currentSession$
      .pipe(takeUntil(this.destroy$))
      .subscribe(session => {
        this.currentSession = session;
        this.messages = session?.messages || [];
        this.scrollToBottom();
      });
  }

  // ============================================
  // Search Functionality
  // ============================================
  setupSearch() {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(query => {
        this.filterSessions(query);
      });
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  filterSessions(query: string) {
    if (!query || query.trim() === '') {
      this.filteredSessions = [...this.sessions];
      return;
    }

    this.filteredSessions = this.chatService.searchSessions(query);
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredSessions = [...this.sessions];
  }

  getSearchResultCount(): number {
    return this.filteredSessions.length;
  }

  // ============================================
  // Session Management
  // ============================================
  loadSessions() {
    this.chatService.chatHistory$
      .pipe(takeUntil(this.destroy$))
      .subscribe(sessions => {
        this.sessions = sessions;
        this.filteredSessions = [...sessions];
        this.filteredHistory = [...sessions]; // Add this
        this.calculateStats();
        
        // Auto-create session if none exists
        if (sessions.length === 0) {
          this.createNewSession();
        }
      });
  }

  createNewSession() {
    this.chatService.startNewSession();
    
    // Add welcome message
    setTimeout(() => {
      this.chatService.addMessage({
        text: `👋 Bienvenue sur Builderz AI Assistant !

Je suis votre assistant intelligent spécialisé dans la gestion de projets de construction. Je peux vous aider avec :

🏗️ **Gestion de projets** - Création, suivi et organisation
💰 **Gestion budgétaire** - Estimation et contrôle des coûts
📋 **Planification** - Création de planning et suivi d'avancement
👥 **Gestion d'équipe** - Coordination et communication
📊 **Reporting** - Génération de rapports détaillés
🔨 **Gestion des matériaux** - Inventaire et approvisionnement

Comment puis-je vous aider aujourd'hui ?`,
        sender: 'bot'
      });
      
      this.showSuccess('Nouvelle conversation créée');
    }, 100);
  }

  selectSession(session: ChatSession) {
    this.chatService.loadSession(session.id);
  }

  deleteSession(session: ChatSession, event: Event) {
    event.stopPropagation();
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer "${session.title}" ?`)) {
      this.chatService.deleteSession(session.id);
      this.showSuccess('Conversation supprimée');
    }
  }

  renameSession(session: ChatSession, event: Event) {
    event.stopPropagation();
    
    const newTitle = prompt('Nouveau titre:', session.title);
    if (newTitle && newTitle.trim() !== '') {
      this.chatService.updateSessionTitle(session.id, newTitle.trim());
      this.showSuccess('Titre modifié');
    }
  }

  clearCurrentSession() {
    if (!this.currentSession) return;
    
    if (confirm('Êtes-vous sûr de vouloir effacer tous les messages ?')) {
      this.chatService.deleteSession(this.currentSession.id);
      this.createNewSession();
      this.showSuccess('Conversation effacée');
    }
  }

  // ============================================
  // Message Handling
  // ============================================
  sendMessage() {
    if (!this.userMessage.trim() || !this.currentSession) return;

    const messageText = this.userMessage.trim();
    this.userMessage = '';
    this.userInput = ''; // Clear input
    
    // Add user message
    this.chatService.addMessage({
      text: messageText,
      sender: 'user'
    });

    this.isTyping = true;
    this.isBotTyping = true; // Set both flags
    this.scrollToBottom();

    // Get bot response
    this.chatService.getResponse(messageText)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: string) => {
          this.isTyping = false;
          this.isBotTyping = false; // Clear both flags
          
          // Add bot message
          this.chatService.addMessage({
            text: response,
            sender: 'bot'
          });
          
          this.scrollToBottom();
        },
        error: (error: any) => {
          this.isTyping = false;
          this.isBotTyping = false; // Clear both flags
          
          // Add error message
          this.chatService.addMessage({
            text: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
            sender: 'bot',
            isError: true
          });
          
          this.showError('Erreur lors de l\'envoi du message');
          console.error('Send message error:', error);
        }
      });
  }

  @HostListener('document:keydown.enter', ['$event'])
  handleEnterKey(event: KeyboardEvent) {
    if (!event.shiftKey && this.messageInput?.nativeElement === document.activeElement) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  copyMessage(message: Message) {
    navigator.clipboard.writeText(message.text).then(() => {
      this.showSuccess('Message copié');
    }).catch(() => {
      this.showError('Erreur lors de la copie');
    });
  }

  deleteMessage(message: Message) {
    if (!this.currentSession) return;
    
    if (confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) {
      const currentSession = this.currentSession;
      currentSession.messages = currentSession.messages.filter(m => m.id !== message.id);
      this.messages = [...currentSession.messages];
      this.showSuccess('Message supprimé');
    }
  }

  regenerateResponse(message: Message) {
    if (!this.currentSession || message.sender !== 'bot') return;
    
    const index = this.messages.indexOf(message);
    if (index > 0) {
      const previousUserMessage = this.messages[index - 1];
      if (previousUserMessage.sender === 'user') {
        // Remove bot message
        this.deleteMessage(message);
        
        // Resend user message
        this.userMessage = previousUserMessage.text;
        this.sendMessage();
      }
    }
  }

  // ============================================
  // UI Helpers
  // ============================================
  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.messagesContainer) {
        const element = this.messagesContainer.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    }, 100);
  }

  formatDate(date: Date): string {
    const now = new Date();
    const messageDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - messageDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Aujourd\'hui';
    } else if (diffDays === 1) {
      return 'Hier';
    } else if (diffDays < 7) {
      return `Il y a ${diffDays} jours`;
    } else {
      return messageDate.toLocaleDateString('fr-FR');
    }
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  getGroupedSessions() {
    const today: ChatSession[] = [];
    const yesterday: ChatSession[] = [];
    const lastWeek: ChatSession[] = [];
    const older: ChatSession[] = [];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 86400000);
    const lastWeekStart = new Date(todayStart.getTime() - 7 * 86400000);

    this.filteredSessions.forEach(session => {
      const sessionDate = new Date(session.updatedAt);
      
      if (sessionDate >= todayStart) {
        today.push(session);
      } else if (sessionDate >= yesterdayStart) {
        yesterday.push(session);
      } else if (sessionDate >= lastWeekStart) {
        lastWeek.push(session);
      } else {
        older.push(session);
      }
    });

    return { today, yesterday, lastWeek, older };
  }

  // ============================================
  // Settings & Preferences
  // ============================================
  loadUserPreferences() {
    this.chatService.preferences$
      .pipe(takeUntil(this.destroy$))
      .subscribe(prefs => {
        this.userPreferences = prefs;
        this.preferences = prefs; // Sync both properties
        this.applyTheme(prefs.theme);
      });
  }

  saveSettings() {
    this.chatService.savePreferences(this.userPreferences);
    this.chatService.savePreferences(this.preferences); // Save both
    this.applyTheme(this.userPreferences.theme);
    this.showSuccess('Paramètres enregistrés');
    this.showSettings = false;
    this.showSettingsDialog = false; // Close both dialogs
  }

  applyTheme(theme: string) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  setTheme(theme: 'light' | 'dark') {
    this.userPreferences.theme = theme;
  }

  // ============================================
  // Statistics
  // ============================================
  calculateStats() {
    const statistics = this.chatService.getStatistics();
    this.stats = {
      totalSessions: statistics.totalSessions,
      totalMessages: statistics.totalMessages,
      userMessages: statistics.userMessages,
      botMessages: statistics.botMessages,
      averageMessagesPerSession: statistics.averageMessagesPerSession
    };
  }

  exportHistory() {
    this.chatService.exportChatHistory();
    this.showSuccess('Historique exporté');
  }

  importHistory(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.chatService.importChatHistory(file)
      .then(() => {
        this.showSuccess('Historique importé avec succès');
        this.calculateStats();
      })
      .catch((error) => {
        this.showError('Erreur lors de l\'importation');
        console.error('Import error:', error);
      });
  }

  clearAllHistory() {
    if (confirm('Êtes-vous sûr de vouloir supprimer tout l\'historique ? Cette action est irréversible.')) {
      this.chatService.clearAllHistory();
      this.showSuccess('Historique effacé');
      this.calculateStats();
    }
  }

  // ============================================
  // Additional Methods
  // ============================================
  
  startNewChat() {
    this.createNewSession();
  }

  toggleHistorySidebar() {
    this.showHistorySidebar = !this.showHistorySidebar;
  }

  filterHistory() {
    if (!this.historySearchQuery || this.historySearchQuery.trim() === '') {
      this.filteredHistory = [...this.sessions];
      return;
    }
    this.filteredHistory = this.sessions.filter(session =>
      session.title.toLowerCase().includes(this.historySearchQuery.toLowerCase())
    );
  }

  loadChatSession(session: ChatSession) {
    this.selectSession(session);
  }

  getCategoryIcon(category?: string): string {
    const icons: { [key: string]: string } = {
      'project': '🏗️',
      'budget': '💰',
      'planning': '📋',
      'team': '👥',
      'reporting': '📊',
      'materials': '🔨'
    };
    return icons[category || 'project'] || '💬';
  }

  getMessageCount(session: ChatSession): number {
    return session.messages?.length || 0;
  }

  editSessionTitle(session: ChatSession, event: Event) {
    this.renameSession(session, event);
  }

  openSettings() {
    this.showSettingsDialog = true;
    this.showSettings = true;
  }

  openstats() {
    this.showStatsDialog = true;
    this.showStats = true;
  }

  savePreferences() {
    this.saveSettings();
  }

  handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessageFromInput();
    }
  }

  sendMessageFromInput() {
    if (!this.userInput.trim() || !this.currentSession) return;
    
    this.userMessage = this.userInput;
    this.userInput = '';
    this.sendMessage();
  }

  sendQuickReply(prompt: string) {
    this.userMessage = prompt;
    this.userInput = prompt;
    this.sendMessage();
  }

  // ============================================
  // Notifications
  // ============================================
  showSuccess(message: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Succès',
      detail: message,
      life: 3000
    });
  }

  showError(message: string) {
    this.messageService.add({
      severity: 'error',
      summary: 'Erreur',
      detail: message,
      life: 3000
    });
  }

  showInfo(message: string) {
    this.messageService.add({
      severity: 'info',
      summary: 'Information',
      detail: message,
      life: 3000
    });
  }

  // ============================================
  // Utilities
  // ============================================
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}