import {communityImage} from '../../server/community-images.js';
import {json} from '../../server/tutor.js';
export async function onRequest({request,env}){
 try{return await communityImage(request,env);}catch{return json({error:'Не вдалося завантажити фото. Спробуй пізніше.'},503);}
}
