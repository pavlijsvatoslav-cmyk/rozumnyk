import {randomBytes,randomUUID,createHash} from "node:crypto";
import {mkdirSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {spawnSync} from "node:child_process";

// Run only after TUTOR_DB is configured. No secret is printed or committed.
const mode=process.argv[2];
if(!["--local","--remote"].includes(mode)){
  console.error("Usage: node scripts/tutor-invite.mjs --local|--remote");
  process.exit(1);
}
const code=randomBytes(24).toString("hex"),id=randomUUID();
const hash=createHash("sha256").update(code).digest("hex");
const directory=resolve("..","tutor-private");mkdirSync(directory,{recursive:true});
const filename=join(directory,"invite-"+id+".private.txt");
const sqlfile=join(directory,"invite-"+id+".private.sql");
writeFileSync(sqlfile,"INSERT INTO tutor_users(id,code_hash,enabled,created_at) VALUES('"+id+"','"+hash+"',1,"+Date.now()+");\n",{flag:"wx"});
const result=spawnSync(process.execPath,["node_modules/wrangler/bin/wrangler.js","d1","execute","rozumnyk-tutor",mode,"--file",sqlfile],{stdio:"inherit",cwd:process.cwd()});
if(result.error||result.status!==0){console.error("Invitation was not confirmed; no access code was issued.");process.exit(1);}
writeFileSync(filename,"Особистий код пробного доступу до ШІ-помічника Розумника\n\n"+code+"\n\nСторінка: https://rozumnyk.pages.dev/tutor\nНе публікуй цей код і не надсилай його в чат.\nID для адміністратора: "+id+"\n",{flag:"wx",mode:0o600});
console.log("Access code saved locally: "+filename);
