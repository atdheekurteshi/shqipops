import {appendFileSync} from 'node:fs';
const record=()=>{if(process.env.AI_STUB_CALL_FILE)appendFileSync(process.env.AI_STUB_CALL_FILE,'attempt\n');if(process.env.AI_STUB_MODE==='fail')throw Error('local provider fixture failure');};
export class GoogleGenAI {
 constructor(){}
 models={generateContent:async opts=>{
  if(opts.config?.maxOutputTokens!==2048)throw Error('Missing output bound');record();
  const text=String(opts.contents);
  if(text.includes('Review this student'))return{text:JSON.stringify({score:0,feedback:'Fixture feedback',verdict:'needs_revision'})};
  if(text.includes('Generate 3 interactive'))return{text:JSON.stringify(Array.from({length:3},()=>({question:'Fixture question',options:['A','B','C','D'],correctAnswer:0,explanation:'Fixture explanation'})))};
  return{text:'Local AI fixture output'};
 }};
 chats={create:opts=>{if(opts.config?.maxOutputTokens!==2048)throw Error('Missing chat output bound');return{sendMessage:async()=>{record();return{text:'Local tutor fixture answer'};}};}};
}
