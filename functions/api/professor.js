import {json} from '../../server/tutor.js';
import {professorStatus,createTestCheckout} from '../../server/professor-test.js';
export async function onRequest({request,env}){
  try{
    if(request.method==='GET')return await professorStatus(request,env);
    if(request.method==='POST')return await createTestCheckout(request,env);
    return json({error:'Метод недоступний.'},405,{Allow:'GET, POST'});
  }catch{return json({error:'Тест оплати тимчасово недоступний. Спробуй пізніше.'},503);}
}
