import {league} from '../../server/league.js';
import {json} from '../../server/tutor.js';
export async function onRequest({request,env}){
 try{return await league(request,env)}
 catch{return json({error:'Ліга тимчасово недоступна. Спробуй ще раз.'},503)}
}
