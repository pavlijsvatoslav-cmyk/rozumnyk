import {community} from '../../server/community.js';
import {json} from '../../server/tutor.js';
export async function onRequest({request,env}){
 try{return await community(request,env);}catch{return json({error:'Майстерня тимчасово недоступна. Спробуй ще раз трохи пізніше.'},503);}
}
