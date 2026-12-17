// Fixed destination. Personal credentials are scoped to one preview request.
const endpoint='https://ai.api.cloud.yandex.net/v1/chat/completions';
const folder=process.env.YANDEX_FOLDER_ID?.trim() || 'b1g9hkpi5e7iteo7efr4';
const model=process.env.YANDEX_MODEL?.trim() || 'yandexgpt-5.1';
const modelUri='gpt://'+folder+'/'+model;
function configured() {
  return Boolean(process.env.YANDEX_API_KEY?.trim());
}
// No credentials, ingredients, or model. The API should reject the empty body.
async function probe() {
  const res=await fetch(endpoint,{method:'POST',signal:AbortSignal.timeout(12000),
    redirect:'error',headers:{'Content-Type':'application/json'},body:'{}'});
  await res.body?.cancel();
  return res.status;
}
function connectionError(err) {
  if (err.name==='TimeoutError' || err.name==='AbortError') return 'timeout';
  const codes=[err.cause?.code,...(err.cause?.errors||[]).map(e=>e.code)];
  if (codes.some(code=>['EPERM','EACCES'].includes(code))) return 'blocked';
  if (codes.some(code=>['ENOTFOUND','EAI_AGAIN'].includes(code))) return 'dns';
  if (codes.some(code=>['ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT'].includes(code))) return 'timeout';
  if (codes.some(code=>/CERT|TLS|SSL|VERIFY_LEAF/.test(code))) return 'tls';
  return 'network';
}
function provider(generator,personal) {
  return async (instructions,input,format,signal,onUsage)=>{
    const key=personal?.key || process.env.YANDEX_API_KEY?.trim();
    if (!key) throw Error('key');
    const project=personal?.folder || folder;
    const uri=personal?'gpt://'+project+'/yandexgpt-5.1':modelUri;
    const picture=personal && input.picture;
    async function send(body) {
      const response=await fetch(picture?'https://ai.api.cloud.yandex.net/v1/images/generations':endpoint,{
        method:'POST',signal,redirect:'error',
        headers:{
          'Content-Type':'application/json',Authorization:'Api-Key '+key,
          'OpenAI-Project':project,'x-data-logging-enabled':'false'
        },body
      }).catch(err=>{throw Error(connectionError(err));});
      if(!response.ok) {
        await response.body?.cancel().catch(()=>{});
        return {status:response.status};
      }
      return {status:response.status,data:await response.json().catch(()=>{throw Error('incomplete');})};
    }
    if (!picture) return generator.complete(uri,instructions,input,format,signal,send,onUsage);
    const {status,data}=await send(JSON.stringify({model:'art://'+project+'/aliceai-image-art-3.0',prompt:picture,size:'1024x1024'}));
    if(status!==200) generator.readResponse(status,null,null);
    const image=data?.data?.[0]?.b64_json;
    if(typeof image!=='string' || image.length>12000000) throw Error('incomplete');
    return {image};
  };
}
module.exports={provider,configured,modelUri,probe,connectionError};
