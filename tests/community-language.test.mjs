import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hasForbiddenLanguage,materialLanguageIssue} from '../shared/community-language.js';
test('screens Ukrainian, English, transliteration, mixed scripts, leetspeak and separated letters',()=>{
 const blocked=['хуй','хyй','ХУЙ','блять','блядь','піздець','пизда','їбать','єбаний','йобаний','сука','мудак','довбойоб','хуйня','blyat','bliat','blyad','huy','huj','hui','khuy','pizdets','pizdec','yebat','jebat','suka','pidar','fuck','FUCK','motherfucker','bullshit','bitch','asshole','f.u.c.k','f u c k','fu ck','b l y a t','h-u-y','p i z d e t s','f\u200bu\u200cc\u2060k','fúck','ｆｕｃｋ','𝐟𝐮𝐜𝐤','bіtсh','sh1t','sh!t','sh|t','$hit','fuuuuuck','b1tch','&#102;&#117;&#99;&#107;','х\u202eуй'];
 for(const value of blocked)assert.equal(hasForbiddenLanguage(value),true,JSON.stringify(value));
});
test('does not ban substrings inside ordinary educational words and names',()=>{
 const allowed=['сукня','сухий','підрахуй','страхуй','художник','похибка','аналіз','асистент','педагог','фуксія','Коктейль','Бляха — металевий лист.','Вода та молекули','Пояснення українською мовою','Обчисли добуток і суму.','class','assignment','assistant','Scunthorpe','Dickens','shiitake','cocktail','classic','assess','passion','A ship in the ocean','Функція f(x) = x + 1','5 + 1 = 6','Для x і y побудуй графік.'];
 for(const value of allowed)assert.equal(hasForbiddenLanguage(value),false,JSON.stringify(value));
});
test('finds every editable material field without reflecting the matched word',()=>{
 const clean={kind:'quiz',title:'Тест про воду',summary:'Зрозуміле пояснення',subject:'Хімія',author:'Дослідник',items:[{question:'Що таке вода?',options:['Рідина','Газ'],correct:0,explanation:'Вода є речовиною.'}]};
 assert.equal(materialLanguageIssue(clean),null);
 for(const field of ['title','summary','subject','author'])assert(materialLanguageIssue({...clean,[field]:'f u c k'}));
 for(const field of ['question','explanation','title','body'])assert(materialLanguageIssue({...clean,items:[{...clean.items[0],[field]:'b l y a t'}]}));
 assert.equal(materialLanguageIssue({...clean,items:[{...clean.items[0],options:['H U Y','Газ']}]}),'Запитання 1, варіант 1');
});
