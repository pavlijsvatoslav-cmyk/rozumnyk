import {json} from '../../server/tutor.js';
import {testCallback} from '../../server/professor-test.js';
export async function onRequest({request,env}){
  if(request.method!=='POST')return json({error:'Method unavailable'},405,{Allow:'POST'});
  try{return await testCallback(request,env);}catch{return json({error:'Callback processing failed'},503);}
}
