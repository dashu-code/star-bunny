// Shared by duel and party lobbies. A reminder never changes a player's readiness.
function bindReadyReminder(launchId, captain, inRoom, guestSeats, nameOf=i=>`${i+1}P`) {
  const launch = $(launchId), remind = $('remindReady');
  let nextAllowed = 0, countdown, highlight;
  const guests = () => online && inRoom() ? guestSeats() : [];
  const waiting = i => !s.ready[i];

  function update() {
    const members = guests(), pending = members.some(waiting);
    launch.classList.toggle('team-ready', captain && members.length>0 && !pending && !launch.disabled);
    if (!members.includes(me) || !waiting(me)) launch.classList.remove('ready-prompt');
    clearTimeout(countdown);
    remind.hidden = !captain || !pending;
    if (remind.hidden) return;
    const left = nextAllowed - performance.now();
    remind.disabled = left>0;
    remind.textContent = left>0 ? `已催促 ${Math.ceil(left/1000)}s` : '催促准备';
    if (left>0) countdown = setTimeout(update, Math.min(left,1000));
  }
  remind.onclick = () => {
    if (!captain || performance.now()<nextAllowed) return;
    const targets = guests().filter(waiting);
    if (!targets.length) return;
    if (!sendSnapshot(true)) return note('连接繁忙，请稍后再试');
    nextAllowed = performance.now()+5000;
    update();
    note('已提醒 '+targets.map(i=>nameOf(i)).join('、')+' 准备');
  };
  function receive() {
    if (captain || !guests().includes(me) || !waiting(me)) return;
    note('房主在等你，准备好就点准备按钮吧！');
    tone(680,.22,.045,1050);
    launch.classList.add('ready-prompt');
    clearTimeout(highlight);
    highlight = setTimeout(() => launch.classList.remove('ready-prompt'),5000);
  }
  return {update,receive};
}
