let listening=null;
let recognition=null;

function voiceResult(text,final,error) {
  if (!listening) return;
  const {input,button}=listening;
  if (text && input.isConnected) {
    input.value=text;
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  if (!final) return;
  listening=null;
  recognition=null;
  button.classList.remove('listening');
  button.setAttribute('aria-label','Голосовой ввод');
  if (error || !text) notify(error || 'Не удалось расслышать. Попробуйте ещё раз.');
  else if (input.isConnected && input.id==='raw') applyProducts();
}

function dictate(button) {
  const native=window.webkit?.messageHandlers?.dictation;
  if (listening) {
    if (native) native.postMessage('stop');
    else recognition?.stop();
    return;
  }
  const input=button.parentElement.querySelector('input');
  listening={button,input};
  button.classList.add('listening');
  button.setAttribute('aria-label','Остановить запись');
  if (native) return native.postMessage('start');
  const Speech=window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
    input.focus();
    return voiceResult('',true,'Голосовой ввод недоступен в этом браузере. В Windows можно нажать Win + H.');
  }
  try {
    const session=new Speech();
    recognition=session;
    session.lang='ru-RU';
    session.interimResults=true;
    let transcript='';
    session.onresult=event=>{
      if (recognition!==session) return;
      transcript=event.results[0][0].transcript;
      voiceResult(transcript,event.results[0].isFinal,'');
    };
    session.onerror=event=>{
      if (recognition!==session) return;
      voiceResult('',true,event.error==='not-allowed'?'Разрешите браузеру доступ к микрофону':'Речь не распознана. Проверьте микрофон и подключение.');
    };
    session.onend=()=>{if (recognition===session) voiceResult(transcript,true,'');};
    session.start();
  } catch {
    voiceResult('',true,'Не удалось запустить микрофон.');
  }
}

function cancelDictation() {
  if (!listening) return;
  listening=null;
  recognition?.abort();
  recognition=null;
  window.webkit?.messageHandlers?.dictation?.postMessage('stop');
}
window.addEventListener('pagehide',cancelDictation);
