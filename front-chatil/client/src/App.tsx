import "./App.css";
import { ChatProvider, useChat } from "./chatContext";
import { ChatMessages } from "./components/ChatMessages";
import { ChatStatus } from "./components/ChatStatus";
import { NicknameForm } from "./components/NicknameForm";
import { ThemeControls } from "./components/ThemeControls";
import { UserList } from "./components/UserList";

function AppShell() {
  const { settings } = useChat();

  return (
    <main
      className={`app-shell theme-${settings.theme}`}
      style={settings.backgroundImage ? { backgroundImage: `url(${settings.backgroundImage})` } : undefined}
    >
      <header className="app-header">
        <div>
          <h1>Chatil, o chat do covil</h1>
        </div>
      </header>

      <section className="layout-grid">
        <div className="column column-main">
          <NicknameForm />
          <ChatStatus />
          <ChatMessages />
        </div>

        <div className="column column-side">
          <ThemeControls />
          <UserList />
        </div>
      </section>

      <footer className="app-footer">Versão 1.0.0</footer>
    </main>
  );
}

function App() {
  return (
    <ChatProvider>
      <AppShell />
    </ChatProvider>
  );
}

export default App;