import lessons from "../data/tutor-lessons.json";
import {configured,json,readBody,session,allowance,login,logout,cleanup,ask} from "../../server/tutor.js";
import {emailReady,requestEmailCode,verifyEmailCode} from "../../server/tutor-email.js";
import {lessonContext} from "../../server/tutor-context.js";

export async function onRequest({request,env}) {
  if(!["GET","POST"].includes(request.method))return json({error:"Метод недоступний."},405,{Allow:"GET, POST"});
  let body;
  if(request.method==="POST"){
    const parsed=await readBody(request);
    if(parsed.error)return parsed.error;
    body=parsed.body;
  }
  if(!configured(env))return json({available:false,error:"Пробний ШІ-помічник ще готується до запуску. Пояснення й тести в темі вже доступні."},request.method==="GET"?200:503);
  const db=env.TUTOR_DB.withSession?env.TUTOR_DB.withSession("first-primary"):env.TUTOR_DB;
  const now=Date.now();
  try{
    await cleanup(db,now);
    const user=await session(request,db,now);
    if(request.method==="GET")return json({available:true,emailAvailable:emailReady(env),authenticated:Boolean(user),...(user?await allowance(db,user.id,now):{})});
    if(body.action==="request-email-code")return await requestEmailCode(request,body,db,env,now);
    if(body.action==="verify-email-code")return await verifyEmailCode(request,body,db,env,now);
    if(body.action==="login")return await login(request,body,db,now);
    if(body.action==="logout")return await logout(user,db);
    if(body.action!=="ask")return json({error:"Невідома дія."},400);
    if(!user)return json({error:"Спершу увійди за особистим кодом учня."},401);
    const configuredLimit=Number(env.TUTOR_DAILY_BUDGET||20);
    return await ask({body,user,db,ai:env.AI,lessons,resolveLesson:body=>lessonContext(env,new URL(request.url).origin,body),now,globalLimit:Number.isInteger(configuredLimit)?configuredLimit:20});
  }catch{
    return json({error:"Помічник тимчасово недоступний. Якщо вже надсилав запитання, перевір його відповідь ще раз."},503);
  }
}
