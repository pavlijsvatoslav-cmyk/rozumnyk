import {progress} from '../../server/progress.js';
import keys from '../data/answers.json';
import {json} from '../../server/tutor.js';
export async function onRequest({request,env}){
 try {return await progress(request,env,keys);}
 catch {return json({error:'Не вдалося з’єднатися зі сховищем. Поступ на цьому пристрої збережено.'},503);}
}
