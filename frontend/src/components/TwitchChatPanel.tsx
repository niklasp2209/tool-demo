export function TwitchChatPanel() {
  const parent = typeof window !== 'undefined' ? window.location.hostname : 'localhost'
  const embedSrc = `https://www.twitch.tv/embed/pietsmiet/chat?parent=${encodeURIComponent(parent)}&darkpopout`
  return (
    <div className="twitch-chat-only">
      <iframe title="Twitch-Chat PietSmiet" src={embedSrc} className="twitch-chat-iframe" />
    </div>
  )
}
