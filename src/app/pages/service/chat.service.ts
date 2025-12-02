import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, retry } from 'rxjs/operators';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  sessionId?: string;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  category?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language: 'fr' | 'en';
  soundEnabled: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiServerUrl = 'http://localhost:8081';
  private token = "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";
  
  private chatHistorySubject = new BehaviorSubject<ChatSession[]>(this.loadChatHistory());
  public chatHistory$ = this.chatHistorySubject.asObservable();
  
  private currentSessionSubject = new BehaviorSubject<ChatSession | null>(null);
  public currentSession$ = this.currentSessionSubject.asObservable();

  private preferencesSubject = new BehaviorSubject<UserPreferences>(this.loadPreferences());
  public preferences$ = this.preferencesSubject.asObservable();

  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeSession();
  }

  private loadChatHistory(): ChatSession[] {
    const history = localStorage.getItem('chatHistory');
    if (history) {
      try {
        const parsed = JSON.parse(history);
        return parsed.map((session: any) => ({
          ...session,
          createdAt: new Date(session.createdAt),
          updatedAt: new Date(session.updatedAt),
          messages: session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
      } catch (error) {
        console.error('Error loading chat history:', error);
        return [];
      }
    }
    return [];
  }

  private saveChatHistory(history: ChatSession[]): void {
    try {
      localStorage.setItem('chatHistory', JSON.stringify(history));
      this.chatHistorySubject.next(history);
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  }

  private loadPreferences(): UserPreferences {
    const prefs = localStorage.getItem('userPreferences');
    if (prefs) {
      return JSON.parse(prefs);
    }
    return {
      theme: 'light',
      language: 'fr',
      soundEnabled: true
    };
  }

  public savePreferences(preferences: UserPreferences): void {
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
    this.preferencesSubject.next(preferences);
  }

  private initializeSession(): void {
    const history = this.chatHistorySubject.value;
    if (history.length > 0) {
      // Load the most recent session
      this.currentSessionSubject.next(history[0]);
    } else {
      // Create new session
      const newSession = this.createNewSession();
      this.currentSessionSubject.next(newSession);
    }
  }

  public createNewSession(category?: string): ChatSession {
    const session: ChatSession = {
      id: this.generateId(),
      title: 'Nouvelle conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      category: category || 'general'
    };
    return session;
  }

  public startNewSession(category?: string): void {
    const currentSession = this.currentSessionSubject.value;
    if (currentSession && currentSession.messages.length > 0) {
      this.saveCurrentSession();
    }
    const newSession = this.createNewSession(category);
    this.currentSessionSubject.next(newSession);
  }

  public loadSession(sessionId: string): void {
    const history = this.chatHistorySubject.value;
    const session = history.find(s => s.id === sessionId);
    if (session) {
      this.currentSessionSubject.next({ ...session });
    }
  }

  public deleteSession(sessionId: string): void {
    const history = this.chatHistorySubject.value.filter(s => s.id !== sessionId);
    this.saveChatHistory(history);
    
    if (this.currentSessionSubject.value?.id === sessionId) {
      this.startNewSession();
    }
  }

  public clearAllHistory(): void {
    localStorage.removeItem('chatHistory');
    this.chatHistorySubject.next([]);
    this.startNewSession();
  }

  public updateSessionTitle(sessionId: string, newTitle: string): void {
    const history = this.chatHistorySubject.value;
    const sessionIndex = history.findIndex(s => s.id === sessionId);
    
    if (sessionIndex !== -1) {
      history[sessionIndex].title = newTitle;
      history[sessionIndex].updatedAt = new Date();
      this.saveChatHistory(history);
      
      if (this.currentSessionSubject.value?.id === sessionId) {
        const updatedSession = { ...this.currentSessionSubject.value, title: newTitle };
        this.currentSessionSubject.next(updatedSession);
      }
    }
  }

  private saveCurrentSession(): void {
    const currentSession = this.currentSessionSubject.value;
    if (!currentSession || currentSession.messages.length === 0) return;

    const history = this.chatHistorySubject.value;
    const existingIndex = history.findIndex(s => s.id === currentSession.id);
    
    currentSession.updatedAt = new Date();
    
    // Auto-generate title from first user message
    if (currentSession.title === 'Nouvelle conversation' && currentSession.messages.length > 0) {
      const firstUserMessage = currentSession.messages.find(m => m.sender === 'user');
      if (firstUserMessage) {
        currentSession.title = this.generateTitleFromMessage(firstUserMessage.text);
      }
    }

    if (existingIndex !== -1) {
      history[existingIndex] = currentSession;
    } else {
      history.unshift(currentSession);
    }

    // Keep only last 50 sessions
    if (history.length > 50) {
      history.splice(50);
    }

    this.saveChatHistory(history);
  }

  private generateTitleFromMessage(message: string): string {
    const maxLength = 40;
    const cleaned = message.trim();
    
    if (cleaned.length <= maxLength) {
      return cleaned;
    }
    
    return cleaned.substring(0, maxLength).trim() + '...';
  }

  public addMessage(message: Omit<Message, 'id' | 'timestamp'>): Message {
    const currentSession = this.currentSessionSubject.value;
    if (!currentSession) {
      const newSession = this.createNewSession();
      this.currentSessionSubject.next(newSession);
      return this.addMessage(message);
    }

    const newMessage: Message = {
      ...message,
      id: this.generateId(),
      timestamp: new Date(),
      sessionId: currentSession.id
    };

    currentSession.messages.push(newMessage);
    this.currentSessionSubject.next({ ...currentSession });
    this.saveCurrentSession();

    return newMessage;
  }

  public getResponse(prompt: string): Observable<string> {
    this.isLoadingSubject.next(true);
    
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json'
    });

    return this.http.get<string>(`${this.apiServerUrl}/bot/chat`, {
      headers: headers,
      params: new HttpParams().set('prompt', prompt),
      responseType: 'text' as 'json'
    }).pipe(
      retry(1),
      tap(() => this.isLoadingSubject.next(false)),
      catchError((error) => {
        this.isLoadingSubject.next(false);
        console.error('API Error:', error);
        return throwError(() => error);
      })
    );
  }

  public searchMessages(query: string): Message[] {
    const currentSession = this.currentSessionSubject.value;
    if (!currentSession || !query.trim()) return [];

    const searchTerm = query.toLowerCase();
    return currentSession.messages.filter(msg => 
      msg.text.toLowerCase().includes(searchTerm)
    );
  }

  public searchSessions(query: string): ChatSession[] {
    if (!query.trim()) return this.chatHistorySubject.value;

    const searchTerm = query.toLowerCase();
    return this.chatHistorySubject.value.filter(session =>
      session.title.toLowerCase().includes(searchTerm) ||
      session.messages.some(msg => msg.text.toLowerCase().includes(searchTerm))
    );
  }

  public getSessionsByCategory(category: string): ChatSession[] {
    return this.chatHistorySubject.value.filter(s => s.category === category);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  public exportChatHistory(): void {
    const history = this.chatHistorySubject.value;
    const dataStr = JSON.stringify(history, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `builderz-chat-history-${new Date().toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  public importChatHistory(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        try {
          const imported = JSON.parse(e.target.result);
          const history = this.chatHistorySubject.value;
          const merged = [...imported, ...history];
          this.saveChatHistory(merged);
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  public getStatistics() {
    const history = this.chatHistorySubject.value;
    const totalMessages = history.reduce((acc, session) => acc + session.messages.length, 0);
    const totalSessions = history.length;
    const userMessages = history.reduce((acc, session) => 
      acc + session.messages.filter(m => m.sender === 'user').length, 0
    );

    return {
      totalSessions,
      totalMessages,
      userMessages,
      botMessages: totalMessages - userMessages,
      averageMessagesPerSession: totalSessions > 0 ? (totalMessages / totalSessions) : 0
    };
  }
}
