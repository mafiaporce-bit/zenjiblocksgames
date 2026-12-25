// Everything is local. A single audio sprite avoids 101 individual downloads.
window.gameAudio = settings => {
  let ctx, buffer, ready, serial=0, volume;
  const speech=new Set();
  const clips=window.ZenjiClips;
  function begin() {
    if(!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx=new (window.AudioContext || window.webkitAudioContext)();
      volume=ctx.createGain();
      volume.connect(ctx.destination);
      adjust();
      if (clips) ready=fetch(clips.src).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>buffer=b).catch(()=>null);
    }
    if(ctx?.state==='suspended') ctx.resume().catch(()=>{});
  }
  function adjust() {
    if(volume) volume.gain.value=settings.muted?0:settings.volume/100*(settings.calm?.52:1);
  }
  function stop() {
    serial++;
    for (const player of speech) player.stop();
    speech.clear();
    if(window.speechSynthesis?.speaking || window.speechSynthesis?.pending) window.speechSynthesis.cancel();
  }
  function nativeSpeak(value) {
    if(!window.speechSynthesis) return;
    const u=new SpeechSynthesisUtterance(String(value));
    u.volume=settings.volume/100*(settings.calm?.5:1);
    u.lang='en-US';
    const local=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));
    if(!local) return;
    u.voice=local;
    u.rate=.87;
    window.speechSynthesis.speak(u);
  }
  async function say(value) {
    stop();
    if(!settings.voice||settings.muted||!settings.volume) return;
    begin();
    const id=serial;
    const words=String(value).split(' ');
    if(!clips||words.some(word=>!clips.offsets[word])) return nativeSpeak(value);
    await ready;
    if (id!==serial) return;
    if (!buffer) return nativeSpeak(value);
    let when=ctx.currentTime;
    for(const word of words){
      const [from,length]=clips.offsets[word];
      const player=ctx.createBufferSource();
      player.buffer=buffer;
      player.connect(volume);
      player.start(when,from,length);
      when+=length+.035;
      speech.add(player);
      player.onended=()=>speech.delete(player);
    }
  }
  // Quiet, short bubble pops. No background track or looping sound.
  function sfx(kind='tap') {
    if (!settings.effects||settings.muted||settings.calm||!settings.volume) return;
    begin();
    if(!ctx) return;
    const t=ctx.currentTime, len=kind==='success'?.23:.095;
    const oscillator=ctx.createOscillator(), gain=ctx.createGain();
    oscillator.frequency.setValueAtTime(kind==='soft'?280:390,t);
    oscillator.frequency.exponentialRampToValueAtTime(kind==='success'?850:kind==='soft'?240:580,t+len);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.085,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    oscillator.connect(gain);gain.connect(volume);oscillator.start(t);oscillator.stop(t+len);
  }
  document.addEventListener('pointerdown',begin,{once:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()});
  return {adjust,say,sfx,stop};
};
