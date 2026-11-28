require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5000;
const BUCKET = 'course-files';
const TTL = Number(process.env.SESSION_TTL_DAYS || 30) * 86400000;
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diatur.'); process.exit(1);
}
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
app.set('trust proxy', 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });
const now = () => new Date().toISOString();
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const id = prefix => `${prefix}_${crypto.randomUUID()}`;
const cookieOptions = req => `HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(TTL/1000)}${req.secure || req.headers['x-forwarded-proto']==='https' ? '; Secure' : ''}`;
function cookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').map(x=>x.trim().split(/=(.*)/s)).filter(x=>x.length>=2).map(x=>[x[0],x[1]])); }
async function auth(req,res,next) {
  try {
    const token = cookies(req).sid;
    if (!token) return res.status(401).json({error:'Silakan login terlebih dahulu'});
    const {data,error} = await supabase.from('app_sessions').select('user_id,expires_at').eq('token_hash',hash(decodeURIComponent(token))).maybeSingle(); if (error) throw error; if (!data || new Date(data.expires_at) < new Date()) { if(data) await supabase.from('app_sessions').delete().eq('token_hash',hash(decodeURIComponent(token))); return res.status(401).json({error:'Sesi berakhir, silakan login kembali'}); } const {data:uData,error:uErr} = await supabase.from('app_users').select('id,username').eq('id',data.user_id).maybeSingle(); if (uErr || !uData) return res.status(401).json({error:'User tidak ditemukan'}); req.user = uData; next();
  } catch(e) { console.error(e); res.status(500).json({error:'Gagal memeriksa sesi'}); }
}
app.get('/api/health', (_req,res)=>res.json({status:'ok',database:'supabase',time:now()}));
app.get('/api/auth/status', async (req,res)=>{
  try {
    const {count,error}=await supabase.from('app_users').select('*',{count:'exact',head:true});
    if(error) throw error;
    const token=cookies(req).sid; let user=null;
    if(token){const {data}=await supabase.from('app_sessions').select('user_id,expires_at').eq('token_hash',hash(decodeURIComponent(token))).maybeSingle();if(data&&new Date(data.expires_at)>new Date()){const {data:u}=await supabase.from('app_users').select('id,username').eq('id',data.user_id).maybeSingle();user=u;}}
    res.json({hasUsers:(count||0)>0,authenticated:Boolean(user),username:user?.username||null});
  } catch(e){res.status(500).json({error:'Database belum siap: '+e.message});}
});
app.post('/api/auth/register', async (req,res)=>{
  try {
    const {username,password} = req.body || {}; const name=String(username||'').trim();
    if(!/^[a-zA-Z0-9_.-]{3,30}$/.test(name)) return res.status(400).json({error:'Username 3-30 karakter (huruf, angka, titik, strip, atau garis bawah)'});
    if(String(password||'').length<8) return res.status(400).json({error:'Password minimal 8 karakter'});
    const {count,error:countErr}=await supabase.from('app_users').select('*',{count:'exact',head:true}); if(countErr) throw countErr;
    if(count>0) return res.status(403).json({error:'Pendaftaran akun pertama sudah dilakukan. Silakan login.'});
    const salt=crypto.randomBytes(16).toString('hex'); const password_hash=salt+':'+crypto.scryptSync(password,salt,64).toString('hex');
    const {data,error}=await supabase.from('app_users').insert({username:name,password_hash}).select('id,username').single(); if(error) throw error;
    await createSession(req,res,data); res.status(201).json({username:data.username});
  } catch(e){ console.error(e); res.status(500).json({error:e.code==='23505'?'Username sudah digunakan':'Gagal membuat akun: '+e.message}); }
});
function verifyPassword(password,stored){try{const [salt,hex]=stored.split(':');const expected=Buffer.from(hex,'hex');return crypto.timingSafeEqual(expected,crypto.scryptSync(password,salt,expected.length));}catch{return false;}}
async function createSession(req,res,user){const token=crypto.randomBytes(32).toString('hex');const {error}=await supabase.from('app_sessions').insert({token_hash:hash(token),user_id:user.id,expires_at:new Date(Date.now()+TTL).toISOString()});if(error)throw error;res.setHeader('Set-Cookie',`sid=${encodeURIComponent(token)}; ${cookieOptions(req)}`);}
app.post('/api/auth/login',async(req,res)=>{try{const username=String(req.body?.username||'').trim();const {data,error}=await supabase.from('app_users').select('id,username,password_hash').ilike('username',username).maybeSingle();if(error)throw error;if(!data||!verifyPassword(String(req.body?.password||''),data.password_hash))return res.status(401).json({error:'Username atau password salah'});await createSession(req,res,data);res.json({username:data.username});}catch(e){console.error(e);res.status(500).json({error:'Gagal login: '+e.message});}});
app.post('/api/auth/logout',async(req,res)=>{const token=cookies(req).sid;if(token)await supabase.from('app_sessions').delete().eq('token_hash',hash(decodeURIComponent(token)));res.setHeader('Set-Cookie','sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');res.json({message:'Berhasil logout'});});
app.use('/api', (req,res,next)=> req.path.startsWith('/auth/')||req.path==='/health'?next():auth(req,res,next));

async function all(table,userId){const {data,error}=await supabase.from(table).select('data').eq('user_id',userId);if(error)throw error;return (data||[]).map(r=>r.data);}
async function one(table,userId,recordId){const {data,error}=await supabase.from(table).select('data').eq('user_id',userId).eq('id',recordId).maybeSingle();if(error)throw error;return data?.data||null;}
async function put(table,userId,record){const {data,error}=await supabase.from(table).upsert({id:record.id,user_id:userId,data:record,updated_at:now()}).select('data').single();if(error)throw error;return data.data;}
async function remove(table,userId,recordId){const {data,error}=await supabase.from(table).delete().eq('user_id',userId).eq('id',recordId).select('id');if(error)throw error;return data.length>0;}
const wrap=fn=>(req,res)=>Promise.resolve(fn(req,res)).catch(e=>{console.error(e);res.status(500).json({error:'Operasi database gagal: '+e.message});});

app.get('/api/courses',wrap(async(req,res)=>{const [courses,tasks,materials]=await Promise.all([all('courses',req.user.id),all('tasks',req.user.id),all('materials',req.user.id)]);res.json(courses.map(c=>{const ts=tasks.filter(t=>t.courseId===c.id),done=ts.filter(t=>t.status==='completed').length;return {...c,totalTasks:ts.length,mandiriCount:ts.filter(t=>t.type==='mandiri').length,kelompokCount:ts.filter(t=>t.type==='kelompok').length,completedCount:done,progressPercent:ts.length?Math.round(done/ts.length*100):0,materialCount:materials.filter(m=>m.courseId===c.id).length};}));}));
app.get('/api/courses/:id',wrap(async(req,res)=>{const c=await one('courses',req.user.id,req.params.id);if(!c)return res.status(404).json({error:'Mata kuliah tidak ditemukan'});const [tasks,materials]=await Promise.all([all('tasks',req.user.id),all('materials',req.user.id)]);res.json({...c,tasks:tasks.filter(x=>x.courseId===c.id),materials:materials.filter(x=>x.courseId===c.id)});}));
app.post('/api/courses',wrap(async(req,res)=>{const b=req.body;if(!b.name?.trim())return res.status(400).json({error:'Nama mata kuliah wajib diisi'});const c={...b,id:id('c'),code:b.code?.trim().toUpperCase()||'MK'+Math.floor(1000+Math.random()*9000),name:b.name.trim(),lecturer:b.lecturer||'',lecturerContact:b.lecturerContact||'',credits:Number(b.credits)||2,semester:Number(b.semester)||1,day:b.day||'Senin',time:b.time||'08:00 - 10:00',room:b.room||'R. Kelas',color:b.color||'indigo',description:b.description||'',createdAt:now()};await put('courses',req.user.id,c);res.status(201).json(c);}));
app.put('/api/courses/:id',wrap(async(req,res)=>{const old=await one('courses',req.user.id,req.params.id);if(!old)return res.status(404).json({error:'Mata kuliah tidak ditemukan'});const c={...old,...req.body,id:old.id,updatedAt:now()};await put('courses',req.user.id,c);res.json(c);}));
app.delete('/api/courses/:id',wrap(async(req,res)=>{if(!await remove('courses',req.user.id,req.params.id))return res.status(404).json({error:'Mata kuliah tidak ditemukan'});const [ts,ms]=await Promise.all([all('tasks',req.user.id),all('materials',req.user.id)]);await Promise.all([...ts.filter(x=>x.courseId===req.params.id).map(x=>remove('tasks',req.user.id,x.id)),...ms.filter(x=>x.courseId===req.params.id).map(x=>remove('materials',req.user.id,x.id))]);res.json({message:'Mata kuliah beserta tugas dan materi terkait berhasil dihapus'});}));
app.get('/api/tasks',wrap(async(req,res)=>{let ts=await all('tasks',req.user.id);const {courseId,type,status,search}=req.query;if(courseId)ts=ts.filter(x=>x.courseId===courseId);if(type)ts=ts.filter(x=>x.type===type);if(status)ts=ts.filter(x=>x.status===status);if(search){const q=search.toLowerCase();ts=ts.filter(x=>[x.title,x.description,x.groupName].some(v=>String(v||'').toLowerCase().includes(q)));}const cs=await all('courses',req.user.id),map=new Map(cs.map(c=>[c.id,c]));res.json(ts.map(t=>({...t,course:map.get(t.courseId)||null})));}));
app.post('/api/tasks',wrap(async(req,res)=>{const b=req.body;if(!b.courseId)return res.status(400).json({error:'Mata kuliah wajib dipilih'});if(!b.title?.trim())return res.status(400).json({error:'Judul tugas wajib diisi'});const t={...b,id:id('t'),title:b.title.trim(),type:b.type==='kelompok'?'kelompok':'mandiri',description:b.description||'',deadline:b.deadline||new Date(Date.now()+604800000).toISOString().slice(0,16),priority:b.priority||'sedang',status:b.status||'todo',submissionLink:b.submissionLink||'',groupName:b.groupName||'',groupMembers:Array.isArray(b.groupMembers)?b.groupMembers:[],attachments:Array.isArray(b.attachments)?b.attachments:[],createdAt:now()};await put('tasks',req.user.id,t);res.status(201).json({...t,course:await one('courses',req.user.id,t.courseId)});}));
app.put('/api/tasks/:id',wrap(async(req,res)=>{const old=await one('tasks',req.user.id,req.params.id);if(!old)return res.status(404).json({error:'Tugas tidak ditemukan'});const t={...old,...req.body,id:old.id,updatedAt:now()};await put('tasks',req.user.id,t);res.json({...t,course:await one('courses',req.user.id,t.courseId)});}));
app.patch('/api/tasks/:id/status',wrap(async(req,res)=>{const t=await one('tasks',req.user.id,req.params.id);if(!t)return res.status(404).json({error:'Tugas tidak ditemukan'});if(!['todo','in_progress','completed'].includes(req.body.status))return res.status(400).json({error:'Status tidak valid'});t.status=req.body.status;t.updatedAt=now();await put('tasks',req.user.id,t);res.json({...t,course:await one('courses',req.user.id,t.courseId)});}));
app.patch('/api/tasks/:id/checklist/:memberId',wrap(async(req,res)=>{const t=await one('tasks',req.user.id,req.params.id);if(!t)return res.status(404).json({error:'Tugas tidak ditemukan'});const m=(t.groupMembers||[]).find(x=>x.id===req.params.memberId);if(!m)return res.status(404).json({error:'Anggota kelompok tidak ditemukan'});m.done=!m.done;t.updatedAt=now();await put('tasks',req.user.id,t);res.json({...t,course:await one('courses',req.user.id,t.courseId)});}));
app.delete('/api/tasks/:id',wrap(async(req,res)=>{if(!await remove('tasks',req.user.id,req.params.id))return res.status(404).json({error:'Tugas tidak ditemukan'});res.json({message:'Tugas berhasil dihapus'});}));
app.get('/api/materials',wrap(async(req,res)=>{let ms=await all('materials',req.user.id);const {courseId,category,search}=req.query;if(courseId)ms=ms.filter(x=>x.courseId===courseId);if(category)ms=ms.filter(x=>x.category===category);if(search){const q=search.toLowerCase();ms=ms.filter(x=>[x.title,x.description].some(v=>String(v||'').toLowerCase().includes(q)));}ms.sort((a,b)=>(Number(a.meeting)||0)-(Number(b.meeting)||0));const cs=await all('courses',req.user.id),map=new Map(cs.map(c=>[c.id,c]));res.json(ms.map(m=>({...m,course:map.get(m.courseId)||null})));}));
app.post('/api/materials',wrap(async(req,res)=>{const b=req.body;if(!b.courseId||!b.title?.trim())return res.status(400).json({error:'Mata kuliah dan judul materi wajib diisi'});const m={...b,id:id('mat'),meeting:Number(b.meeting)||1,title:b.title.trim(),category:b.category||'slide',description:b.description||'',fileUrl:b.fileUrl||'',fileName:b.fileName||'',externalLink:b.externalLink||'',createdAt:now()};await put('materials',req.user.id,m);res.status(201).json({...m,course:await one('courses',req.user.id,m.courseId)});}));
app.put('/api/materials/:id',wrap(async(req,res)=>{const old=await one('materials',req.user.id,req.params.id);if(!old)return res.status(404).json({error:'Materi tidak ditemukan'});const m={...old,...req.body,id:old.id,updatedAt:now()};await put('materials',req.user.id,m);res.json({...m,course:await one('courses',req.user.id,m.courseId)});}));
app.delete('/api/materials/:id',wrap(async(req,res)=>{if(!await remove('materials',req.user.id,req.params.id))return res.status(404).json({error:'Materi tidak ditemukan'});res.json({message:'Materi berhasil dihapus'});}));
app.post('/api/upload',upload.single('file'),wrap(async(req,res)=>{if(!req.file)return res.status(400).json({error:'Tidak ada file yang diunggah'});const clean=path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g,'_');const objectPath=`${req.user.id}/${Date.now()}-${crypto.randomUUID()}-${clean}`;const {error}=await supabase.storage.from(BUCKET).upload(objectPath,req.file.buffer,{contentType:req.file.mimetype,upsert:false});if(error)throw error;res.json({fileName:req.file.originalname,storedName:objectPath,fileUrl:`/api/files/${encodeURIComponent(objectPath)}`,size:req.file.size,mimeType:req.file.mimetype,uploadedAt:now()});}));
app.get('/api/files/*',wrap(async(req,res)=>{const objectPath=decodeURIComponent(req.params[0]);if(!objectPath.startsWith(`${req.user.id}/`))return res.status(403).json({error:'Akses file ditolak'});const {data,error}=await supabase.storage.from(BUCKET).createSignedUrl(objectPath,60);if(error)throw error;res.redirect(data.signedUrl);}));
app.get('/api/dashboard',wrap(async(req,res)=>{const [courses,tasks,materials]=await Promise.all([all('courses',req.user.id),all('tasks',req.user.id),all('materials',req.user.id)]);const map=new Map(courses.map(c=>[c.id,c]));const enriched=tasks.map(t=>({...t,course:map.get(t.courseId)||null}));const upcoming=enriched.filter(t=>t.status!=='completed'&&new Date(t.deadline)>=new Date()).sort((a,b)=>new Date(a.deadline)-new Date(b.deadline));const overdue=enriched.filter(t=>t.status!=='completed'&&new Date(t.deadline)<new Date()).sort((a,b)=>new Date(a.deadline)-new Date(b.deadline));const mandiri=tasks.filter(t=>t.type==='mandiri'),kelompok=tasks.filter(t=>t.type==='kelompok');res.json({stats:{totalCourses:courses.length,totalTasks:tasks.length,mandiriTotal:mandiri.length,mandiriCompleted:mandiri.filter(t=>t.status==='completed').length,mandiriPending:mandiri.filter(t=>t.status!=='completed').length,kelompokTotal:kelompok.length,kelompokCompleted:kelompok.filter(t=>t.status==='completed').length,kelompokPending:kelompok.filter(t=>t.status!=='completed').length,totalCompleted:tasks.filter(t=>t.status==='completed').length,totalMaterials:materials.length,upcomingCount:upcoming.length,overdueCount:overdue.length},upcomingTasks:upcoming.slice(0,6),overdueTasks:overdue,recentMaterials:materials.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,5).map(m=>({...m,course:map.get(m.courseId)||null}))});}));
app.get('/api/backup/export',wrap(async(req,res)=>{const [courses,tasks,materials]=await Promise.all([all('courses',req.user.id),all('tasks',req.user.id),all('materials',req.user.id)]);res.setHeader('Content-Disposition','attachment; filename="backup-tugas-kuliah.json"');res.json({courses,tasks,materials,exportedAt:now()});}));
app.post('/api/backup/import',wrap(async(req,res)=>{const d=req.body;if(!d||!Array.isArray(d.courses)||!Array.isArray(d.tasks))return res.status(400).json({error:'Format file JSON backup tidak valid'});for(const table of ['courses','tasks','materials']){const rows=Array.isArray(d[table])?d[table]:[];for(const row of rows){if(!row.id)row.id=id(table==='courses'?'c':table==='tasks'?'t':'mat');await put(table,req.user.id,row);}}res.json({message:'Data berhasil dipulihkan. Data lama yang tidak ada di backup tidak otomatis dihapus.'});}));
const dist=path.join(__dirname,'../client/dist');if(require('fs').existsSync(dist)){app.use(express.static(dist));app.get('*',(req,res)=>res.sendFile(path.join(dist,'index.html')));}
if (!process.env.VERCEL) app.listen(PORT,()=>console.log(`Server Tugas Kuliah + Supabase berjalan pada port ${PORT}`));

module.exports = app;