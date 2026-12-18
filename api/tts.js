/* Turing Viva TTS — একই লোক, একই pitch, English+Bengali একটানা।
   পুরো লেখা ONE utterance হিসেবে SSML <lang> tag সহ পাঠানো হয়:
   English শব্দ en-US, বাংলা bn-BD — কিন্তু কণ্ঠ একজনই
   (স্যার Brian / ম্যাডাম Ava multilingual), মাঝে segment ভাগ বা
   pitch-shift নেই, তাই মাঝপথে কণ্ঠ বদলায় না, gap-ও থাকে না। */
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function ssml(text, voice){
  var runs=[],cur=null;
  for(var i=0;i<text.length;i++){
    var ch=text[i],lang;
    if(/[A-Za-z0-9]/.test(ch))lang='en-US';
    else if(/[\u0980-\u09FF]/.test(ch))lang='bn-BD';
    else lang=cur?cur.lang:'bn-BD';
    if(!cur||cur.lang!==lang){cur={lang:lang,text:''};runs.push(cur)}
    cur.text+=ch;
  }
  var inner=runs.map(function(r){
    return '<lang xml:lang="'+r.lang+'">'+esc(r.text)+'</lang>';
  }).join('');
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '+
    'xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="bn-BD">'+
    '<voice name="'+voice+'"><prosody rate="+0%" pitch="+0Hz" volume="+0%">'+
    inner+'</prosody></voice></speak>';
}
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,OPTIONS');
  if(req.method==='OPTIONS')return res.status(204).end();
  var text=String((req.query&&req.query.text)||'').replace(/\s+/g,' ').trim().slice(0,600);
  if(!text)return res.status(400).json({error:'text is required'});
  var female=String((req.query&&req.query.female)||'')==='1';
  var voice=female?'en-US-AvaMultilingualNeural':'en-US-BrianMultilingualNeural';
  try{
    var tts=new MsEdgeTTS();
    await tts.setMetadata(voice,OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    var out=tts.rawToStream(ssml(text,voice));
    var chunks=[];
    await new Promise(function(resolve,reject){
      var to=setTimeout(function(){reject(new Error('tts timeout'))},25000);
      out.audioStream.on('data',function(d){chunks.push(d)});
      out.audioStream.on('end',function(){clearTimeout(to);resolve()});
      out.audioStream.on('error',function(e){clearTimeout(to);reject(e)});
    });
    var buf=Buffer.concat(chunks);
    if(buf.length<1000)throw new Error('empty audio');
    res.setHeader('Content-Type','audio/mpeg');
    res.setHeader('Cache-Control','public, max-age=86400');
    return res.status(200).send(buf);
  }catch(e){
    return res.status(502).json({error:'tts failed: '+String(e&&e.message||e).slice(0,200)});
  }
}
