// Simple Node/Express backend for intake + OTP using Fast2SMS GET API
// IMPORTANT: fill FAST2SMS_API_KEY and SENDER_ID in .env on deployment
const express = require('express');
const fetch = require('node-fetch');
const crypto = require('crypto');
const app = express();
app.use(express.json());
app.use(express.static('public')); // we'll serve the frontend from public/

const PORT = process.env.PORT || 3000;
const FAST2SMS_KEY = process.env.FAST2SMS_API_KEY || 'REPLACE_ME';
const SENDER_ID = process.env.SENDER_ID || 'FSTSMS'; // optional
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'mailtoishaansharma@gmail.com';

// In-memory store for demo. For production, use a database or Google Sheet integration.
const store = {}; // token -> {otp, phone, intake, expiresAt, verified}

function genOTP(len=6){
  const min = Math.pow(10,len-1), max = Math.pow(10,len)-1;
  return String(Math.floor(Math.random()*(max-min+1)+min));
}

function genToken(){ return crypto.randomUUID(); }

async function sendSMSFast2SMS(phone, message){
  // Using GET endpoint as per Fast2SMS dev docs for OTP route
  // Example: GET https://www.fast2sms.com/dev/bulkV2?authorization=API_KEY&route=otp&message=Your%20OTP%20is%20123456&numbers=919999999999
  const url = new URL('https://www.fast2sms.com/dev/bulkV2');
  url.searchParams.set('authorization', FAST2SMS_KEY);
  url.searchParams.set('route', 'otp');
  url.searchParams.set('message', message);
  url.searchParams.set('numbers', phone.replace('+','')); // strip plus
  // Note: delivery depends on DLT and sender config
  const resp = await fetch(url.toString(), { method: 'GET' });
  const text = await resp.text();
  return { status: resp.status, body: text };
}

app.post('/api/send-intake', async (req,res)=>{
  try{
    const intake = req.body;
    const phone = intake.phone;
    if(!phone) return res.json({ok:false, error:'phone required'});
    const otp = genOTP(6);
    const token = genToken();
    const expiresAt = Date.now() + 10*60*1000; // 10 minutes
    store[token] = { otp, phone, intake, expiresAt, verified:false };
    const message = `Your verification code for Ishaan Sharma: ${otp}. Expires in 10 minutes.`;
    const sent = await sendSMSFast2SMS(phone, message);
    if(sent.status === 200){
      // Optionally: log to Google Sheet by calling Apps Script or save to DB
      return res.json({ok:true, token});
    } else {
      return res.json({ok:false, error:'SMS provider error', detail: sent.body});
    }
  }catch(err){
    console.error(err);
    return res.json({ok:false, error:'internal error'});
  }
});

app.post('/api/verify-otp', (req,res)=>{
  try{
    const { token, otp } = req.body;
    if(!token || !otp) return res.json({ok:false, error:'token & otp required'});
    const rec = store[token];
    if(!rec) return res.json({ok:false, error:'token not found'});
    if(rec.verified) return res.json({ok:false, error:'already verified'});
    if(Date.now() > rec.expiresAt){
      return res.json({ok:false, error:'expired'});
    }
    if(rec.otp !== String(otp).trim()){
      return res.json({ok:false, error:'invalid otp'});
    }
    rec.verified = true;
    // OPTIONAL: persist to Google Sheet via Apps Script HTTP endpoint here
    return res.json({ok:true});
  }catch(err){
    console.error(err);
    return res.json({ok:false, error:'internal error'});
  }
});

app.listen(PORT, ()=> console.log('Server listening on', PORT));
