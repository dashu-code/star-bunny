// A reminder belongs to one host snapshot, never the saved or periodically resent state.
function sendSnapshot(remind=false) {
  const state = remind ? {...s, readyPing:true} : s;
  return send('S'+JSON.stringify(state, (key,value) =>
    typeof value==='number' && !Number.isInteger(value) ? Math.round(value*1000)/1000 : value));
}
