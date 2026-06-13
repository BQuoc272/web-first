const express = require('express');
const multer  = require('multer');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ── Paths ──
const DATA_FILE     = path.join(__dirname, 'data', 'products.json');
const SETTINGS_FILE = path.join(__dirname, 'data', 'settings.json');
const PW_FILE       = path.join(__dirname, 'data', 'auth.json');
const IMAGES_DIR    = path.join(__dirname, 'assets', 'images');

// ── Middleware ──
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.static(__dirname));

// ── Multer ──
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, IMAGES_DIR),
  filename:    (req, file, cb) => {
    const ext  = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.random().toString(36).slice(2) + ext);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ── Helpers ──
const readJSON  = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f,'utf8')) : null;
const writeJSON = (f,d) => fs.writeFileSync(f, JSON.stringify(d,null,2), 'utf8');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const getPassword = () => (readJSON(PW_FILE) || {}).password || 'tramgear2026';

// ════════════════════════════════
//  PRODUCTS
// ════════════════════════════════
app.get('/api/products',        (req,res) => res.json(readJSON(DATA_FILE) || []));
app.get('/api/products/:cat',   (req,res) => res.json((readJSON(DATA_FILE)||[]).filter(p=>p.cat===req.params.cat)));

app.post('/api/products', (req,res) => {
  const list = readJSON(DATA_FILE) || [];
  const p = { id: uid(), ...req.body };
  list.push(p); writeJSON(DATA_FILE, list);
  res.json({ ok:true, product:p });
});

app.put('/api/products/:id', (req,res) => {
  const list = readJSON(DATA_FILE) || [];
  const i = list.findIndex(p=>p.id===req.params.id);
  if(i===-1) return res.status(404).json({ok:false});
  list[i] = {...list[i],...req.body}; writeJSON(DATA_FILE,list);
  res.json({ok:true,product:list[i]});
});

app.delete('/api/products/:id', (req,res) => {
  writeJSON(DATA_FILE,(readJSON(DATA_FILE)||[]).filter(p=>p.id!==req.params.id));
  res.json({ok:true});
});

// ════════════════════════════════
//  UPLOAD
// ════════════════════════════════
app.post('/api/upload', upload.single('image'), (req,res) => {
  if(!req.file) return res.status(400).json({ok:false});
  res.json({ok:true, url:'/assets/images/'+req.file.filename});
});

// ════════════════════════════════
//  SETTINGS
// ════════════════════════════════
app.get('/api/settings',    (req,res) => res.json(readJSON(SETTINGS_FILE)||{}));
app.put('/api/settings',    (req,res) => { writeJSON(SETTINGS_FILE,req.body); res.json({ok:true}); });

// ════════════════════════════════
//  AUTH
// ════════════════════════════════
app.post('/api/login', (req,res) => {
  req.body.password===getPassword()
    ? res.json({ok:true})
    : res.status(401).json({ok:false,error:'Sai mật khẩu'});
});

app.post('/api/change-password', (req,res) => {
  if(req.body.oldPassword!==getPassword()) return res.status(401).json({ok:false,error:'Mật khẩu hiện tại sai'});
  writeJSON(PW_FILE,{password:req.body.newPassword});
  res.json({ok:true});
});

// ════════════════════════════════
//  START
// ════════════════════════════════
app.listen(PORT, ()=>{
  console.log('');
  console.log('  ✅  Trạm Gear Server đang chạy!');
  console.log(`  🌐  Trang chủ : http://localhost:${PORT}`);
  console.log(`  🔐  Admin     : http://localhost:${PORT}/admin`);
  console.log('');
});
