import { useChat } from "../chatContext";

export function ThemeControls() {
  const { settings, setTheme, setBackgroundImage, setNotificationsEnabled } = useChat();

  return (
    <section className="panel">
      <p className="eyebrow">Personalização futura</p>
      <h2>Base para tema e fundo</h2>

      <div className="theme-grid">
        {(["classic", "midnight", "forest"] as const).map((theme) => (
          <button
            key={theme}
            type="button"
            className={settings.theme === theme ? "theme-chip active" : "theme-chip"}
            onClick={() => setTheme(theme)}
          >
            {theme}
          </button>
        ))}
      </div>

      <label className="field-label" htmlFor="background-image">Imagem de fundo</label>
      <input
        id="background-image"
        type="text"
        value={settings.backgroundImage}
        onChange={(event) => setBackgroundImage(event.target.value)}
        placeholder="https://exemplo.com/fundo.jpg"
      />

      <label className="field-toggle">
        <input
          type="checkbox"
          checked={settings.notificationsEnabled}
          onChange={(event) => setNotificationsEnabled(event.target.checked)}
        />
        Ativar notificações futuras
      </label>
    </section>
  );
}
