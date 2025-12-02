# Builderz AI Assistant - Frontend

Enterprise-grade Angular frontend for an intelligent construction project management chatbot. Provides a comprehensive chat interface with session management, real-time messaging, analytics, and user preferences.

## 🏗️ Project Overview

Builderz AI Assistant is a specialized conversational interface designed for construction project management. It offers intelligent assistance for project planning, budget management, team coordination, and reporting.

## ✨ Key Features

### Chat Interface
- **Real-time Messaging**: Instant bot responses with typing indicators
- **Rich Message Display**: Formatted text, markdown support, and message actions
- **Message Management**: Copy, delete, and regenerate bot responses
- **Quick Replies**: Pre-defined prompts for common construction tasks
- **Empty State**: Welcoming interface with suggested actions

### Session Management
- **Multiple Conversations**: Create and manage unlimited chat sessions
- **Session History**: Organized by date (Today, Yesterday, Last Week, Older)
- **Search & Filter**: Quick search across all conversations
- **Session Actions**: Rename, delete, and switch between sessions
- **Auto-save**: Automatic persistence of all conversations
- **Message Count Tracking**: Visual indicators for session activity

### User Interface
- **Collapsible Sidebar**: Maximize chat area when needed
- **Responsive Design**: Optimized for desktop and tablet
- **Theme Support**: Light and dark mode
- **Category Icons**: Visual identification for different project types
- **Smooth Animations**: Professional transitions and interactions
- **Accessibility**: Keyboard shortcuts and tooltips

### Analytics & Reporting
- **Usage Statistics**: Track conversations, messages, and engagement
- **Session Analytics**: Average messages per conversation
- **User/Bot Metrics**: Separate tracking for user and bot messages
- **Export Functionality**: Download chat history as JSON
- **Import Capability**: Restore chat history from backup

### Settings & Preferences
- **Theme Selection**: Light/Dark mode toggle
- **Language Options**: Multi-language support (French, English)
- **Sound Notifications**: Optional audio alerts
- **Persistent Preferences**: Settings saved across sessions

## 🛠️ Tech Stack

### Core Framework
- **Angular 18+**: Latest Angular framework with standalone components
- **TypeScript 5+**: Type-safe development
- **RxJS**: Reactive programming for state management

### UI Components
- **PrimeNG**: Enterprise UI component library
  - Toast notifications
  - Dialogs (modals)
  - Buttons and inputs
  - Tooltips
  - Scroll panels
  - Menu components
  - Badges

### State Management
- **RxJS Observables**: Reactive state management
- **BehaviorSubject**: Session and preference state
- **Local Storage**: Persistent data storage

### Styling
- **SCSS**: Advanced CSS preprocessing
- **CSS Variables**: Dynamic theming support
- **Flexbox/Grid**: Modern responsive layouts
- **Custom Animations**: Smooth transitions and effects

## 📋 Requirements

- Node.js 18+ or 20+
- npm 9+ or yarn 1.22+
- Angular CLI 18+
- Modern browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

## 🚀 Quickstart

### 1. Clone Repository
```bash
git clone <repository-url>
cd Chatbot_front
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```


## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Code Style Guidelines
- Use TypeScript strict mode
- Follow Angular style guide
- Write unit tests for new features
- Document complex logic with comments
- Use meaningful variable/function names
- Keep components focused and small
