// A separate BenServer pairing keeps phone ↔ desktop Sync available.
function createWatchLink(server, onState, onData, onForget) {
  let socket, retry, timeout, saved;
  const connect = params => new WebSocket(server.replace(/^http/, 'ws') + '/v1/pair/socket?' + new URLSearchParams(params));

  function parseFrame(data) {
    try { return JSON.parse(data); }
    catch { return null; }
  }

  function stop() {
    clearTimeout(retry);
    clearTimeout(timeout);
    const old = socket;
    socket = null;
    old?.close();
  }

  function join(params, paired) {
    stop();
    onState('connecting');
    const ws = socket = connect(params);
    timeout = setTimeout(() => { stop(); onState('expired'); }, 600000);
    ws.onmessage = event => {
      if (socket !== ws) return;
      const m = parseFrame(event.data);
      if (!m) return;
      if (m.type === 'waiting') onState('waiting');
      else if (m.type === 'paired') {
        if (typeof m.pair !== 'string' || !m.pair || !m.key || m.me == null || !m.peer) return;
        stop();
        paired({ pair: m.pair, key: m.key, me: m.me, peer: m.peer });
      } else if (m.type === 'error') {
        stop();
        onState('expired');
      }
    };
    ws.onclose = () => {
      if (socket === ws) { stop(); onState('failed'); }
    };
  }

  function resume(link) {
    stop();
    saved = link;
    if (!link) { onState('idle'); return; }
    onState('connecting');
    const ws = socket = connect({ pair: link.pair, key: link.key, me: link.me });
    ws.onmessage = event => {
      if (socket !== ws) return;
      const m = parseFrame(event.data);
      if (!m) return;
      if (m.type === 'hello' || m.type === 'presence') onState(m.online ? 'online' : 'offline');
      else if (m.type === 'offline') onState('offline');
      else if (m.type === 'msg' && m.data?.watch === 1) onData(m.data);
      else if (m.type === 'unpaired' || ['gone','bad-key'].includes(m.error)) forget();
    };
    ws.onclose = e => {
      if (socket !== ws) return;
      onState('offline');
      if (e.code !== 4000) retry = setTimeout(() => resume(link), 5000);
    };
  }

  function send(data) {
    if (socket?.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify({ type: 'msg', data: { ...data, watch: 1 } }));
    return true;
  }

  function forget() {
    if (saved && socket?.readyState === WebSocket.OPEN) socket.send('{"type":"unpair"}');
    saved = null;
    stop();
    onForget();
    onState('idle');
  }
  return { join, resume, send, stop, forget };
}

// Keep the wearable send surface limited to the choices offered by the paired device.
const watchQuickReplies = ['Yes', 'No', 'Thanks!', 'On my way', 'Sounds good', 'Call you later', 'One moment', 'See you soon'];
const watchEmoji = ['👍','❤️','😂','😊','👏','🙌','🎉','😮','😢','🙏','🔥','✅'];
