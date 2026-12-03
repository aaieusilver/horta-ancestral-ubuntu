/** Horta Ancestral Ubuntu | v1.0.0 | Google Apps Script V8.
 * Configure as propriedades de script descritas no README antes de liberar.
 * Funções terminadas em _ são privadas para google.script.run.
 */
const UBUNTU = Object.freeze({version:'1.0.0',maxPlants:100,maxPayload:90000,
  donations:['Sim, temos disponibilidade','Talvez, precisamos conversar','Não neste momento'],
  activities:['Participar de encontros de cultivo','Compartilhar conhecimentos autorizados sobre plantas','Indicar parceiros ou possíveis doadores','Receber informações sobre as atividades'],
  schemas:{Casas:['id_resposta','data_envio','casa','representante','tradicao','bairro','email','telefone','autoriza_contato','consentimento','versao_aviso'],Plantas:['id_resposta','ordem','nome_informado','utilizada','demanda','escassez'],Doacoes:['id_resposta','disponibilidade','detalhes'],Participacao:['id_resposta','encontros','saberes_autorizados','parceiros','informacoes','observacao']}});

function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('Horta Ancestral Ubuntu').addMetaTag('viewport','width=device-width, initial-scale=1');}
function config_(){const p=PropertiesService.getScriptProperties().getProperties();return {id:p.SPREADSHEET_ID||'',controller:p.PRIVACY_CONTROLLER||'',contact:p.PRIVACY_CONTACT||'',retention:p.PRIVACY_RETENTION||'',version:p.PRIVACY_VERSION||'',enabled:p.FORM_ENABLED==='true'};}
function configured_(c){return !!(c.id&&c.controller&&c.contact&&c.retention&&c.version);}
function getPublicConfig(){const c=config_();return {ready:configured_(c)&&c.enabled,controller:c.controller,contact:c.contact,retention:c.retention,version:c.version};}

/** Execute uma vez pelo editor Apps Script. Não é acessível ao navegador. */
function prepararBase_(){const c=config_();if(!c.id)throw new Error('Defina SPREADSHEET_ID nas propriedades do script.');const ss=SpreadsheetApp.openById(c.id);const lock=LockService.getScriptLock();lock.waitLock(20000);try{for(const [name,headers] of Object.entries(UBUNTU.schemas)){let sheet=ss.getSheetByName(name);if(!sheet)sheet=ss.insertSheet(name);if(sheet.getLastRow()===0){sheet.getRange(1,1,1,headers.length).setValues([headers]).setBackground('#203e32').setFontColor('#ffffff').setFontWeight('bold');sheet.setFrozenRows(1);sheet.setColumnWidths(1,headers.length,155);sheet.getRange('A:A').setNumberFormat('@');}else assertSchema_(sheet,headers);}SpreadsheetApp.flush();}finally{lock.releaseLock();}}
function assertSchema_(sheet,headers){if(!sheet||sheet.getLastColumn()!==headers.length||sheet.getRange(1,1,1,headers.length).getValues()[0].some((v,i)=>v!==headers[i]))throw new Error('Estrutura da base incompatível.');}
function invalid_(message){const e=new Error(message);e.userSafe=true;throw e;}
function text_(value,max,label){if(typeof value!=='string'||value.length>max)invalid_('Confira o campo '+label+'.');return value.trim();}
function flag_(v){if(typeof v!=='boolean')invalid_('Resposta inválida. Revise as opções selecionadas.');return v;}
function validate_(raw,c){if(!raw||typeof raw!=='object'||Array.isArray(raw)||JSON.stringify(raw).length>UBUNTU.maxPayload)invalid_('Resposta inválida ou muito extensa.');if(typeof raw.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.id))invalid_('Protocolo inválido.');if(raw.website!=='')invalid_('Não foi possível validar o envio.');if(raw.versaoAviso!==c.version)invalid_('O aviso de privacidade foi atualizado. Reabra o formulário para ler a nova versão.');
 const d={id:raw.id.toLowerCase()};for(const [key,max] of Object.entries({casa:250,representante:250,tradicao:250,bairro:250,email:254,telefone:35,doacao:100,detalhesDoacao:1500,observacao:1500}))d[key]=text_(raw[key],max,key);
 if(!d.casa)invalid_('Informe o nome da casa ou comunidade.');if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))invalid_('Confira o endereço de e-mail.');if(d.telefone&&(!/^\+?[\d\s().-]+$/.test(d.telefone)||d.telefone.replace(/\D/g,'').length<10||d.telefone.replace(/\D/g,'').length>15))invalid_('Confira o telefone com DDD.');
 d.consentimento=flag_(raw.consentimento);d.autorizaContato=flag_(raw.autorizaContato);if(!d.consentimento)invalid_('Confirme o aviso de privacidade.');if(d.autorizaContato&&!d.email&&!d.telefone)invalid_('Informe um canal de contato ou desmarque a autorização.');
 if(d.doacao&&!UBUNTU.donations.includes(d.doacao))invalid_('Confira a disponibilidade de doação.');if(!UBUNTU.donations.slice(0,2).includes(d.doacao))d.detalhesDoacao='';
 if(!Array.isArray(raw.participacao)||raw.participacao.length>4||raw.participacao.some(v=>!UBUNTU.activities.includes(v)))invalid_('Confira as opções de participação.');d.participacao=[...new Set(raw.participacao)];
 if(!Array.isArray(raw.plantas)||raw.plantas.length>UBUNTU.maxPlants)invalid_('Confira a lista de plantas.');d.plantas=raw.plantas.map(p=>{if(!p||typeof p!=='object')invalid_('Confira a lista de plantas.');const nome=text_(p.nome,180,'nome da planta');if(!nome)invalid_('Informe o nome da planta.');return {nome,uso:flag_(p.uso),demanda:flag_(p.demanda),escassez:flag_(p.escassez)};});return d;}
/** Evita interpretar texto do participante como fórmula. Também protege exportações usuais. */
function cell_(v){if(typeof v!=='string')return v;return /^[\s\uFEFF]*[=+\-@]/.test(v)||/^[\t\r\n]/.test(v)?"'"+v:v;}
function append_(sheet,rows){if(!rows.length)return;const start=sheet.getLastRow()+1,end=start+rows.length-1;if(end>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),end-sheet.getMaxRows());sheet.getRange(start,1,rows.length,rows[0].length).setValues(rows.map(row=>row.map(cell_)));}
function rowsFor_(sheet,id){if(sheet.getLastRow()<2)return [];return sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findAll().map(r=>r.getRow());}
function cleanup_(sheet,id){rowsFor_(sheet,id).sort((a,b)=>b-a).forEach(r=>sheet.deleteRow(r));}
/** Único endpoint público de escrita. Casas funciona como marcador de commit.
 * A trava serializa envios; reenvios com o mesmo UUID não duplicam respostas.
 * Não expõe conteúdo de respostas, IDs da planilha ou detalhes internos de erros.
 */
function submitResponse(raw){let lock;try{const c=config_();if(!configured_(c)||!c.enabled)return {ok:false,message:'O formulário ainda não está disponível.'};const d=validate_(raw,c);lock=LockService.getScriptLock();if(!lock.tryLock(20000))return {ok:false,message:'Há outros envios em andamento. Tente novamente.'};const ss=SpreadsheetApp.openById(c.id),s={};for(const [name,headers] of Object.entries(UBUNTU.schemas)){s[name]=ss.getSheetByName(name);assertSchema_(s[name],headers);}
 if(rowsFor_(s.Casas,d.id).length)return {ok:true,id:d.id};
 // Remove linhas órfãs de uma tentativa interrompida antes do commit.
 for(const name of ['Plantas','Doacoes','Participacao'])cleanup_(s[name],d.id);
 append_(s.Plantas,d.plantas.map((p,i)=>[d.id,i+1,p.nome,p.uso,p.demanda,p.escassez]));
 append_(s.Doacoes,[[d.id,d.doacao,d.detalhesDoacao]]);
 append_(s.Participacao,[[d.id,...UBUNTU.activities.map(v=>d.participacao.includes(v)),d.observacao]]);
 SpreadsheetApp.flush();
 append_(s.Casas,[[d.id,new Date(),d.casa,d.representante,d.tradicao,d.bairro,d.email,d.telefone,d.autorizaContato,d.consentimento,c.version]]);SpreadsheetApp.flush();return {ok:true,id:d.id};
 }catch(e){return {ok:false,message:e.userSafe?e.message:'Não foi possível confirmar o registro. Tente novamente. Se persistir, procure a equipe do projeto.'};}finally{if(lock&&lock.hasLock())lock.releaseLock();}}
