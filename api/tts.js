/* Turing Viva TTS — one multilingual voice (Brian/Ava), plain utterance.
   z589: 16kHz/32kbps tried in z588, read-aloud endpoint closed the stream
   (502 verified live) — back to 24kHz/48kbps, same voice as before.
   Long CDN cache: same text+voice always same audio. */
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

async function synth(text, voice){
  var tts=new MsEdgeTTS({connectionTimeoutMs:8000,synthesisTimeoutMs:20000});
  try{
    await tts.setMetadata(voice,OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    var out=tts.toStream(esc(text));
    var chunks=[];
    await new Promise(function(resolve,reject){
      var to=setTimeout(function(){reject(new Error('tts timeout'))},25000);
      out.audioStream.on('data',function(d){chunks.push(d)});
      out.audioStream.on('end',function(){clearTimeout(to);resolve()});
      out.audioStream.on('error',function(e){clearTimeout(to);reject(e)});
    });
    var buf=Buffer.concat(chunks);
    if(buf.length<1000)throw new Error('empty audio');
    return buf;
  }finally{
    try{tts.close()}catch(e){}
  }
}

export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,OPTIONS');
  if(req.method==='OPTIONS')return res.status(204).end();
  var text=String((req.query&&req.query.text)||'').replace(/\s+/g,' ').trim().slice(0,600);
  if(!text)return res.status(400).json({error:'text is required'});
  var female=String((req.query&&req.query.female)||'')==='1';
  var voice=female?'en-US-AvaMultilingualNeural':'en-US-BrianMultilingualNeural';
  var lastErr=null;
  for(var attempt=0;attempt<2;attempt++){
    try{
      var buf=await synth(text,voice);
      res.setHeader('Content-Type','audio/mpeg');
      res.setHeader('Cache-Control','public, max-age=604800, s-maxage=604800, immutable');
      return res.status(200).send(buf);
    }catch(e){lastErr=e}
  }
  return res.status(502).json({error:'tts failed: '+String(lastErr&&lastErr.message||lastErr).slice(0,200)});
}
